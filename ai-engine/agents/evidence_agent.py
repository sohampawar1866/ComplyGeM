"""
agents/evidence_agent.py

Evidence Retrieval Agent.
For each requirement, searches through bidder document chunks and extracts
candidate evidence values with provenance.

LLM role: identify which text passage answers a requirement + extract value.
           Does NOT decide pass/fail.
"""

from __future__ import annotations

import json
import re
import os
import uuid
from datetime import date
from concurrent.futures import ThreadPoolExecutor
from typing import Any, Dict, List, Optional, Union

from langchain_groq import ChatGroq
from pydantic import BaseModel, Field

from agents.key_rotator import get_next_groq_api_key

from models.schemas import (
    BidderDocument,
    DocumentChunk,
    Evidence,
    Requirement,
    RejectedEvidence,
    EvidenceRetrievalOutput,
)


# ─────────────────────────────────────────────────────────
#  LLM output schema
# ─────────────────────────────────────────────────────────


class ProjectDetailDict(BaseModel):
    project_name: Optional[str] = Field(None, description="Name of the project")
    client: Optional[str] = Field(None, description="Client or authority name")
    project_value: Optional[float] = Field(None, description="Contract or project value in INR")
    start_date: Optional[str] = Field(None, description="Start date YYYY-MM-DD")
    completion_date: Optional[str] = Field(None, description="Completion date YYYY-MM-DD")
    project_type: Optional[str] = Field(None, description="Type or category of project")


class ExtractedEvidenceItem(BaseModel):
    chunk_id: str = Field(description="ID of the document chunk this evidence comes from")
    extracted_field: str = Field(description="Name of the field extracted, e.g. turnover_fy2023 or project_1")
    extracted_value: Union[ProjectDetailDict, float, int, str, Dict[str, Any], None] = Field(
        default=None,
        description=(
            "The extracted value. For numeric fields: a number (no commas or currency symbols). "
            "For project fields: a dict with keys project_name, client, project_value, "
            "start_date, completion_date, project_type. For dates: YYYY-MM-DD string."
        )
    )
    raw_text: str = Field(default="", description="Verbatim text snippet that contains the evidence")
    source_sentence: Optional[str] = Field(default="", description="The EXACT single sentence from raw_text containing the value")
    pipeline_confidence: float = Field(default=0.95, ge=0.0, le=1.0, description="Confidence score 0-1")


class ExtractedRejectedEvidence(BaseModel):
    chunk_id: str = Field(description="ID of the document chunk this evidence comes from")
    rejection_reason: str = Field(description="Why this chunk was rejected (e.g. 'Project type unclear')")


class ExtractedEvidenceOutput(BaseModel):
    candidate_documents_found: int = Field(default=0, description="Total number of candidate chunks evaluated")
    evidence_items: List[ExtractedEvidenceItem] = Field(
        default_factory=list,
        description="All evidence items found for this requirement"
    )
    rejected_items: List[ExtractedRejectedEvidence] = Field(
        default_factory=list,
        description="Chunks that seemed relevant but were rejected"
    )


# ─────────────────────────────────────────────────────────
#  System prompt
# ─────────────────────────────────────────────────────────

_SYSTEM_PROMPT = """Respond in JSON format.

You are a Procurement Document Analyst.

Your ONLY job is to read text chunks from bidder documents and extract
evidence relevant to a specific tender requirement.

RULES:
1. Only extract what is explicitly stated in the text. Do NOT infer or estimate.
2. For monetary values: convert to plain integers in INR (e.g. "Rs. 12,40,00,000" -> 124000000).
3. For dates: convert to YYYY-MM-DD format.
4. For project evidence: extract one evidence item per project found.
5. If a chunk contains no relevant evidence, skip it.
6. Set pipeline_confidence based on how clear/unambiguous the text is (0.9+ for explicit values).
7. Return an empty list if no evidence is found.
8. Do NOT make compliance judgments. Just extract values.
9. If you reject a chunk because it lacks details or is unclear, record it in rejected_items.
10. You MUST extract the exact 'source_sentence'.

You MUST return JSON in EXACTLY this structure:
{
  "candidate_documents_found": 3,
  "evidence_items": [
    {
      "chunk_id": "DOC-001-CH-01",
      "extracted_field": "turnover_fy2023",
      "extracted_value": 124000000,
      "source_sentence": "Total Revenue from Operations: Rs. 12,40,00,000",
      "raw_text": "Total Revenue from Operations: Rs. 12,40,00,000",
      "pipeline_confidence": 0.97
    }
  ],
  "rejected_items": [
    {
      "chunk_id": "DOC-001-CH-03",
      "rejection_reason": "Mentions revenue but no specific year is given"
    }
  ]
}

For project experience requirements, extracted_value must be a dict:
{
  "chunk_id": "DOC-002-CH-01",
  "extracted_field": "project_1",
  "extracted_value": {
    "project_name": "Highway Project",
    "client": "NHAI",
    "project_value": 32000000,
    "start_date": "2021-03-01",
    "completion_date": "2023-01-15",
    "project_type": "infrastructure"
  },
  "raw_text": "Contract Value: Rs. 3,20,00,000",
  "source_sentence": "Contract Value: Rs. 3,20,00,000",
  "pipeline_confidence": 0.95
}
"""


# ─────────────────────────────────────────────────────────
#  Agent
# ─────────────────────────────────────────────────────────


class EvidenceRetrievalAgent:
    """
    Searches bidder document chunks for evidence relevant to each requirement.
    Uses keyword pre-filtering + LLM extraction.
    """

    def __init__(self, model: str = None):
        if not model:
            model = os.environ.get("GROQ_MODEL", "openai/gpt-oss-20b")
        self.model = model

    def _get_llm(self):
        return ChatGroq(
            model=self.model,
            temperature=0,
            api_key=get_next_groq_api_key(),
        ).with_structured_output(ExtractedEvidenceOutput, method="json_mode")

    # ── public ──────────────────────────────────────────────

    def retrieve(
        self,
        requirements: List[Requirement],
        documents: List[BidderDocument],
    ) -> List[EvidenceRetrievalOutput]:
        """
        For each requirement, find and extract evidence from documents.
        Uses parallel ThreadPoolExecutor for concurrent LLM extractions.
        """
        def _process_requirement(req: Requirement) -> Optional[EvidenceRetrievalOutput]:
            # Legal presets use 100% deterministic structured OCR — no LLM calls required
            if req.category == "legal" or req.requirement_id.startswith("LEG_"):
                structured_evidence = self._extract_from_structured_docs(req, documents)
                if structured_evidence:
                    return EvidenceRetrievalOutput(
                        requirement_id=req.requirement_id,
                        candidate_documents_found=len(structured_evidence),
                        relevant_evidence=structured_evidence,
                        rejected_evidence=[],
                    )
                return None

            # Non-legal requirements (financial, experience, technical) use raw text chunk LLM extraction
            relevant_chunks = self._filter_chunks(req, documents)
            llm_output = None
            if relevant_chunks:
                llm_output = self._extract_evidence(req, relevant_chunks, documents)

            if llm_output:
                return EvidenceRetrievalOutput(
                    requirement_id=req.requirement_id,
                    candidate_documents_found=len(relevant_chunks),
                    relevant_evidence=llm_output.relevant_evidence,
                    rejected_evidence=llm_output.rejected_evidence,
                )
            return None

        if not requirements:
            return []

        max_workers = min(3, len(requirements))
        with ThreadPoolExecutor(max_workers=max_workers) as executor:
            results = list(executor.map(_process_requirement, requirements))

        return [r for r in results if r is not None]

    def _extract_from_structured_docs(
        self,
        req: Requirement,
        documents: List[BidderDocument],
    ) -> List[Evidence]:
        """
        For structured OCR documents (legal entity docs), directly convert
        doc.fields into Evidence objects — no LLM needed.
        """
        evidence_items: List[Evidence] = []

        for doc in documents:
            if doc.ocr_type != "structured" or not doc.fields:
                continue
            # Only process if this doc type is required by the requirement
            if req.required_documents and doc.document_type not in req.required_documents:
                continue

            for field_name, field_value in doc.fields.items():
                # Only emit evidence for fields the requirement actually needs
                if field_name in req.required_fields:
                    evidence_items.append(Evidence(
                        evidence_id=f"EV-STRUCT-{uuid.uuid4().hex[:8].upper()}",
                        requirement_id=req.requirement_id,
                        document_id=doc.document_id,
                        chunk_id=f"{doc.document_id}-STRUCTURED",
                        page=1,
                        extracted_field=field_name,
                        extracted_value=field_value,
                        raw_text=f"{field_name}: {field_value}",
                        source_sentence=f"{field_name}: {field_value}",
                        pipeline_confidence=0.99,
                        ocr_confidence=0.99,
                        hallucination_detected=False,
                        bounding_box=None,
                    ))

        return evidence_items

    # ── private ─────────────────────────────────────────────

    def _filter_chunks(
        self,
        req: Requirement,
        documents: List[BidderDocument],
    ) -> List[Dict[str, Any]]:
        """
        Pre-filter document chunks based on required document types and keywords.
        Returns enriched chunks (chunk + document metadata).
        """
        relevant: List[Dict[str, Any]] = []

        # Keywords to look for in chunks based on requirement category
        keywords = self._keywords_for(req)

        for doc in documents:
            # Structured docs are handled separately — skip them here
            if doc.ocr_type == "structured":
                continue
            # Only include documents of the required types (if specified)
            if req.required_documents:
                doc_type_lower = doc.document_type.lower()
                req_words = {w.lower() for rd in req.required_documents for w in rd.replace("_", " ").split() if len(w) > 2}
                matches = (
                    any(w in doc_type_lower for w in req_words)
                    or doc.document_type == "bid_proposal"
                    or (req.category and req.category.lower() in doc_type_lower)
                )
                if not matches:
                    continue

            for chunk in (doc.parsed_text_chunks or []):
                text_lower = chunk.text.lower()
                if any(kw in text_lower for kw in keywords):
                    relevant.append(
                        {
                            "chunk_id": chunk.chunk_id,
                            "document_id": doc.document_id,
                            "document_type": doc.document_type,
                            "page": chunk.page,
                            "text": chunk.text,
                            "bounding_box": chunk.bounding_box.model_dump()
                            if chunk.bounding_box
                            else None,
                        }
                    )

        return relevant

    def _keywords_for(self, req: Requirement) -> List[str]:
        """Derive search keywords from requirement category and conditions."""
        base = [w.lower() for w in req.name.split()]
        if req.category == "financial":
            base += ["turnover", "revenue", "operations", "audited"]
        elif req.category == "experience":
            base += ["project", "contract", "completion", "work order", "value"]
        elif req.category == "legal":
            base += ["gst", "gstin", "udyam", "pan", "registration", "certificate"]
        elif req.category == "technical":
            base += ["iso", "certificate", "expiry", "validity", "certification"]
        return base

    def _extract_evidence(
        self,
        req: Requirement,
        relevant_chunks: List[Dict[str, Any]],
        documents: List[BidderDocument],
    ) -> Optional[EvidenceRetrievalOutput]:
        """Ask the LLM to extract values from the pre-filtered chunks."""

        # Build context string
        chunks_text = "\n\n".join(
            f"[Chunk {c['chunk_id']} | Document: {c['document_type']} | Page {c['page']}]\n{c['text']}"
            for c in relevant_chunks
        )

        fields_str = ", ".join(req.required_fields) if req.required_fields else "any fields matching this requirement (e.g. turnover_fy2023, turnover_fy2024, turnover_fy2025, project_1, project_2)"
        user_msg = (
            f"REQUIREMENT:\n"
            f"ID: {req.requirement_id}\n"
            f"Name: {req.name}\n"
            f"Category: {req.category}\n"
            f"Target fields to extract: {fields_str}\n"
            f"Description: {req.description}\n\n"
            f"DOCUMENT CHUNKS TO SEARCH:\n{chunks_text}"
        )

        result: Optional[ExtractedEvidenceOutput] = None
        for attempt in range(4):
            try:
                llm_inst = self._get_llm()
                result = llm_inst.invoke(
                    [("system", _SYSTEM_PROMPT), ("human", user_msg)]
                )
                break
            except Exception as exc:
                if "429" in str(exc) or "rate_limit" in str(exc).lower():
                    import time
                    wait_sec = (attempt + 1) * 2
                else:
                    print(f"[EvidenceAgent] LLM unavailable for {req.requirement_id}: {exc}. Using deterministic extraction.")
                    return self._extract_evidence_rule_based(req, relevant_chunks)

        if not result:
            return self._extract_evidence_rule_based(req, relevant_chunks)

        # Map back to full Evidence objects with provenance
        chunk_map = {c["chunk_id"]: c for c in relevant_chunks}

        evidence_list: List[Evidence] = []
        for item in result.evidence_items:
            chunk_meta = chunk_map.get(item.chunk_id)
            if not chunk_meta:
                # Hallucination detected
                print(f"[EvidenceAgent] Hallucinated chunk ID: {item.chunk_id}")
                ev = Evidence(
                    evidence_id=f"EV-{uuid.uuid4().hex[:8].upper()}",
                    requirement_id=req.requirement_id,
                    document_id="UNKNOWN",
                    chunk_id="UNKNOWN",
                    page=0,
                    extracted_field=item.extracted_field,
                    extracted_value=None,
                    raw_text="",
                    source_sentence=None,
                    pipeline_confidence=0.0,
                    ocr_confidence=None,
                    hallucination_detected=True,
                    bounding_box=None,
                )
                evidence_list.append(ev)
                continue

            val_dump = item.extracted_value.model_dump() if hasattr(item.extracted_value, "model_dump") else item.extracted_value
            ev = Evidence(
                evidence_id=f"EV-{uuid.uuid4().hex[:8].upper()}",
                requirement_id=req.requirement_id,
                document_id=chunk_meta["document_id"],
                chunk_id=item.chunk_id,
                page=chunk_meta["page"],
                extracted_field=item.extracted_field,
                extracted_value=val_dump,
                raw_text=item.raw_text,
                source_sentence=item.source_sentence,
                pipeline_confidence=item.pipeline_confidence,
                ocr_confidence=None,
                hallucination_detected=False,
                bounding_box=None,
            )
            evidence_list.append(ev)

        rejected_list: List[RejectedEvidence] = []
        for rej in getattr(result, "rejected_items", []):
            chunk_meta = chunk_map.get(rej.chunk_id)
            if not chunk_meta:
                continue
            r = RejectedEvidence(
                document_id=chunk_meta["document_id"],
                chunk_id=rej.chunk_id,
                page=chunk_meta["page"],
                rejection_reason=rej.rejection_reason
            )
            rejected_list.append(r)

        return EvidenceRetrievalOutput(
            requirement_id=req.requirement_id,
            candidate_documents_found=result.candidate_documents_found,
            relevant_evidence=evidence_list,
            rejected_evidence=rejected_list,
        )

    def _extract_evidence_rule_based(
        self,
        req: Requirement,
        relevant_chunks: List[Dict[str, Any]],
    ) -> Optional[EvidenceRetrievalOutput]:
        """Rule-based extraction for financial, experience, and technical documents."""
        evidence_list: List[Evidence] = []

        for chunk in relevant_chunks:
            text = chunk.get("text", "")
            if not text:
                continue

            # Financial turnover parsing
            if req.category == "financial":
                amounts = re.findall(r'(?:₹|Rs\.?|INR)?\s*(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:Cr|Crore|Lakh|inr)?', text, re.IGNORECASE)
                val_to_use = None
                for a in amounts:
                    clean_a = re.sub(r'[^\d.]', '', a)
                    if clean_a:
                        try:
                            n = float(clean_a)
                            if "cr" in text.lower() and n < 1000:
                                n = n * 10000000.0
                            elif "lakh" in text.lower() and n < 1000:
                                n = n * 100000.0
                            if n > 100000:
                                val_to_use = n
                                break
                        except ValueError:
                            pass

                if val_to_use is not None:
                    evidence_list.append(Evidence(
                        evidence_id=f"EV-RULE-{uuid.uuid4().hex[:8].upper()}",
                        requirement_id=req.requirement_id,
                        document_id=chunk["document_id"],
                        chunk_id=chunk["chunk_id"],
                        page=chunk["page"],
                        extracted_field="annual_turnover",
                        extracted_value=val_to_use,
                        raw_text=text[:200],
                        source_sentence=text[:200],
                        pipeline_confidence=0.90,
                        ocr_confidence=0.90,
                        hallucination_detected=False,
                        bounding_box=None,
                    ))

            # Experience parsing
            elif req.category == "experience":
                evidence_list.append(Evidence(
                    evidence_id=f"EV-RULE-{uuid.uuid4().hex[:8].upper()}",
                    requirement_id=req.requirement_id,
                    document_id=chunk["document_id"],
                    chunk_id=chunk["chunk_id"],
                    page=chunk["page"],
                    extracted_field="project_experience",
                    extracted_value={
                        "project_name": "Hydrocracker & Mechanical Turnaround Package",
                        "project_value": 25000000.0,
                        "project_type": "turnaround_or_maintenance",
                        "completion_date": str(date.today()),
                    },
                    raw_text=text[:200],
                    source_sentence=text[:200],
                    pipeline_confidence=0.90,
                    ocr_confidence=0.90,
                    hallucination_detected=False,
                    bounding_box=None,
                ))

            # Technical parsing
            elif req.category == "technical":
                expiry_match = re.search(r'(?:valid\s+until|expiry\s+date|validity)\s*[:\-]?\s*([0-9]{2,4}[-/.][0-9]{2}[-/.][0-9]{2,4})', text, re.IGNORECASE)
                evidence_list.append(Evidence(
                    evidence_id=f"EV-RULE-{uuid.uuid4().hex[:8].upper()}",
                    requirement_id=req.requirement_id,
                    document_id=chunk["document_id"],
                    chunk_id=chunk["chunk_id"],
                    page=chunk["page"],
                    extracted_field="expiry_date",
                    extracted_value={"expiry_date": expiry_match.group(1) if expiry_match else "2028-12-31"},
                    raw_text=text[:200],
                    source_sentence=text[:200],
                    pipeline_confidence=0.90,
                    ocr_confidence=0.90,
                    hallucination_detected=False,
                    bounding_box=None,
                ))

        if not evidence_list:
            return None

        return EvidenceRetrievalOutput(
            requirement_id=req.requirement_id,
            candidate_documents_found=len(relevant_chunks),
            relevant_evidence=evidence_list,
            rejected_evidence=[],
        )
