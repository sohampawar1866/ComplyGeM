"""
agents/investigator_agent.py

Discrepancy Investigator Agent.
Triggered ONLY when the deterministic pipeline finds a CONTRADICTION or ambiguity.
Uses ReAct-style reasoning to investigate discrepancies.

LLM role: reason over ambiguity. Cannot override deterministic verification outcomes.
"""

from __future__ import annotations

import os
import re
import uuid
from concurrent.futures import ThreadPoolExecutor
from typing import Any, Dict, List, Optional

from langchain_groq import ChatGroq
from pydantic import BaseModel, Field

from agents.key_rotator import get_next_groq_api_key, get_total_keys_count
from models.schemas import (
    ComplianceResult,
    ComplianceStatus,
    Evidence,
    InvestigationReport,
    InvestigationOutput,
    RawAPIResponse,
)


def _normalize_company_name(name: str) -> str:
    """Normalize common corporate suffix variations for instant abbreviation matching."""
    s = str(name).upper().strip()
    s = re.sub(r'[^\w\s]', ' ', s)
    s = re.sub(r'\bPVT\b', 'PRIVATE', s)
    s = re.sub(r'\bLTD\b', 'LIMITED', s)
    s = re.sub(r'\bCORP\b', 'CORPORATION', s)
    s = re.sub(r'\bCO\b', 'COMPANY', s)
    return re.sub(r'\s+', ' ', s).strip()


def _is_standard_abbreviation_match(val1: str, val2: str) -> bool:
    if not val1 or not val2:
        return False
    return _normalize_company_name(val1) == _normalize_company_name(val2)


# ─────────────────────────────────────────────────────────
#  System prompt
# ─────────────────────────────────────────────────────────

_SYSTEM_PROMPT = """Respond in JSON format.

You are a Procurement Discrepancy Investigator.

A deterministic compliance engine has flagged a CONTRADICTION or MISMATCH.
Your job is to investigate by reasoning over all available evidence and
explain whether the discrepancy can be resolved or requires human review.

STRICT RULES:
1. You CANNOT override or change official verification results (GST API, Udyam API, etc.).
2. You CANNOT mark something as VERIFIED if the API returned MISMATCH.
3. You CAN explain WHY a discrepancy might exist (abbreviation, typo, name change).
4. You CAN recommend actions for the human evaluator.
5. Status must be:
   - RESOLVED: if evidence conclusively explains the discrepancy (e.g., same PAN, official name change document)
   - UNRESOLVED: if the discrepancy remains but does not conclusively prove fraud
   - ESCALATE: if the discrepancy suggests serious concern (different entity, forged document, etc.)
6. Always set escalate_to_human = true for UNRESOLVED and ESCALATE.
7. Be specific — cite which documents/chunks you examined.

You MUST return JSON in EXACTLY this structure:
{
  "requirement_id": "R04",
  "discrepancy_type": "NAME_MISMATCH",
  "detected_in_bid": "ABC Infrastructure Private Limited",
  "detected_in_gov_api": "ABC Infra Pvt Ltd",
  "field_in_question": "Enterprise Name",
  "investigation_steps": [
    "Compared Udyam portal enterprise name 'ABC Infra Pvt Ltd' with bidder legal name 'ABC Infrastructure Private Limited'.",
    "Determined 'Infra' is likely an abbreviation for 'Infrastructure'."
  ],
  "findings": "The mismatch is likely due to an abbreviation used in the Udyam registration.",
  "status": "ESCALATE",
  "escalate_to_human": true,
  "human_recommendation": "Request an affidavit or official document confirming 'ABC Infra Pvt Ltd' is the same entity as 'ABC Infrastructure Private Limited'."
}
"""



# ─────────────────────────────────────────────────────────
#  Agent
# ─────────────────────────────────────────────────────────


class InvestigatorAgent:
    """
    Investigates discrepancies flagged by the compliance engine.
    Only activated for CONTRADICTION status results.
    Runs concurrently across worker threads with round-robin key rotation.
    """

    def __init__(self, model: str = None):
        if not model:
            model = os.environ.get("GROQ_MODEL", "openai/gpt-oss-20b")
        self.model = model

    def _get_llm(self):
        return ChatGroq(
            model=self.model,
            temperature=0,
            max_tokens=2048,
            max_retries=1,
            timeout=30.0,
            api_key=get_next_groq_api_key(),
        ).with_structured_output(InvestigationOutput, method="json_mode")

    def investigate(
        self,
        discrepant_results: List[ComplianceResult],
        all_evidence: List[Evidence],
        verifications: List[RawAPIResponse],
    ) -> List[InvestigationReport]:
        """
        For each contradictory compliance result, run an investigation.
        Adapts parallelism to the number of configured Groq API keys to avoid free-tier TPM limits.
        """
        if not discrepant_results:
            return []

        def _worker(cr: ComplianceResult) -> InvestigationReport:
            return self._investigate_single(cr, all_evidence, verifications)

        num_keys = get_total_keys_count()
        # Scale concurrency safely: 1 key = 1 worker, 2 keys = 2 workers, etc. (max 5)
        max_workers = max(1, min(num_keys, len(discrepant_results)))
        if max_workers > 1:
            with ThreadPoolExecutor(max_workers=max_workers) as executor:
                reports = list(executor.map(_worker, discrepant_results))
        else:
            reports = [_worker(cr) for cr in discrepant_results]

        return reports

    def _investigate_single(
        self,
        cr: ComplianceResult,
        all_evidence: List[Evidence],
        verifications: List[RawAPIResponse],
    ) -> InvestigationReport:

        # Gather relevant evidence
        relevant_evidence = [e for e in all_evidence if e.requirement_id == cr.requirement_id]
        evidence_ids = [e.evidence_id for e in relevant_evidence]

        # Find the verification that flagged this
        ver = next(
            (v for v in verifications if v.verification_id == cr.verification_id), None
        )

        # Build all supporting verifications for cross-reference
        all_ver_ids = [v.verification_id for v in verifications]
        evidence_ids.extend(all_ver_ids)

        # Deterministic discrepancy fields for reliable fallback
        d_field = cr.discrepancy.field if cr.discrepancy else "UNKNOWN"
        d_bid = str(cr.discrepancy.bidder_declared) if (cr.discrepancy and cr.discrepancy.bidder_declared is not None) else "UNKNOWN"
        d_api = str(cr.discrepancy.api_returned) if (cr.discrepancy and cr.discrepancy.api_returned is not None) else "UNKNOWN"
        d_type = cr.discrepancy.discrepancy_type if cr.discrepancy else "UNKNOWN"

        # Fast-Path: standard abbreviation match (e.g. PVT LTD vs PRIVATE LIMITED)
        if (
            cr.discrepancy
            and cr.discrepancy.discrepancy_type == "NAME_MISMATCH"
            and _is_standard_abbreviation_match(d_bid, d_api)
        ):
            return InvestigationReport(
                investigation_id=f"INV-{uuid.uuid4().hex[:8].upper()}",
                trigger="CONTRADICTION",
                requirement_id=cr.requirement_id,
                discrepancy_type="NAME_MISMATCH",
                detected_in_bid=d_bid,
                detected_in_gov_api=d_api,
                field_in_question=d_field,
                status="RESOLVED",
                agent_reasoning=(
                    f"Compared declared '{d_bid}' with official registry '{d_api}'. "
                    "Verified standard abbreviation equivalence ('PVT LTD' vs 'PRIVATE LIMITED'). "
                    "Records refer to the same legal entity."
                ),
                evidence_examined=list(set(evidence_ids)),
                findings=(
                    f"The mismatch is due to standard abbreviation variation between '{d_bid}' and '{d_api}'. "
                    "No entity change or fraud detected."
                ),
                human_recommendation="",
                escalate_to_human=False,
            )

        # Construct context
        context = self._build_context(cr, relevant_evidence, verifications, ver)

        try:
            llm_inst = self._get_llm()
            output: InvestigationOutput = llm_inst.invoke(
                [("system", _SYSTEM_PROMPT), ("human", context)]
            )
        except Exception as exc:
            # Fallback if LLM fails
            output = InvestigationOutput(
                requirement_id=cr.requirement_id,
                discrepancy_type=d_type,
                detected_in_bid=d_bid,
                detected_in_gov_api=d_api,
                field_in_question=d_field,
                investigation_steps=[f"LLM investigation failed: {exc}"],
                findings=f"Discrepancy detected between declared {d_field} ({d_bid}) and official API ({d_api}).",
                status="ESCALATE",
                escalate_to_human=True,
                human_recommendation="Request verified documentation from bidder or escalate for officer review.",
            )

        # Ensure detected values never default to UNKNOWN if deterministically available
        final_bid = output.detected_in_bid if output.detected_in_bid not in ("UNKNOWN", "", None) else d_bid
        final_api = output.detected_in_gov_api if output.detected_in_gov_api not in ("UNKNOWN", "", None) else d_api
        final_field = output.field_in_question if output.field_in_question not in ("UNKNOWN", "", None) else d_field

        # Validate status
        valid_statuses = {"RESOLVED", "UNRESOLVED", "ESCALATE"}
        final_status = output.status if output.status in valid_statuses else "ESCALATE"

        return InvestigationReport(
            investigation_id=f"INV-{uuid.uuid4().hex[:8].upper()}",
            trigger="CONTRADICTION",
            requirement_id=cr.requirement_id,
            discrepancy_type=d_type,
            detected_in_bid=final_bid,
            detected_in_gov_api=final_api,
            field_in_question=final_field,
            status=final_status,
            agent_reasoning="\n".join(output.investigation_steps),
            evidence_examined=list(set(evidence_ids)),
            findings=output.findings,
            human_recommendation=output.human_recommendation,
            escalate_to_human=output.escalate_to_human,
        )

    def _build_context(
        self,
        cr: ComplianceResult,
        evidence: List[Evidence],
        all_verifications: List[RawAPIResponse],
        primary_ver: Optional[RawAPIResponse],
    ) -> str:
        lines = [
            f"FLAGGED REQUIREMENT: {cr.requirement_id} — {cr.requirement_name}",
            f"COMPLIANCE STATUS: {cr.status.value}",
            f"NOTES: {cr.notes}",
            "",
        ]

        if cr.discrepancy:
            d = cr.discrepancy
            lines += [
                "DISCREPANCY DETAILS:",
                f"  Field: {d.field}",
                f"  Bidder declared: {d.bidder_declared}",
                f"  API returned:    {d.api_returned}",
                f"  Type: {d.discrepancy_type}",
                f"  Severity: {d.severity}",
                "",
            ]

        if primary_ver:
            lines += [
                f"PRIMARY VERIFICATION ({primary_ver.verification_id}):",
                f"  Type: {primary_ver.type}",
                f"  API: {primary_ver.api}",
                f"  Status: {primary_ver.status.value}",
                f"  Response: {primary_ver.api_response}",
                "",
            ]

        lines.append("ALL VERIFICATION RESULTS (cross-reference):")
        for v in all_verifications:
            lines.append(
                f"  [{v.verification_id}] {v.type}: {v.status.value} — {v.notes}"
            )
        lines.append("")

        if evidence:
            lines.append("RELEVANT DOCUMENT EVIDENCE:")
            for ev in evidence:
                lines.append(
                    f"  [{ev.evidence_id}] {ev.document_id} page {ev.page}: "
                    f"{ev.extracted_field} = {ev.extracted_value} (conf={ev.pipeline_confidence})"
                )
                lines.append(f"    Raw text: \"{ev.raw_text}\"")
        else:
            lines.append("No direct document evidence for this requirement.")

        lines += [
            "",
            "TASK: Investigate this discrepancy and determine if it can be resolved.",
        ]

        return "\n".join(lines)
