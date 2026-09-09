"""
ComplyGeM Python Service Bridge (FastAPI)
Port: 8001
Provides REST API endpoints connecting Express Backend with OCR Engine and LangGraph AI Engine.
"""

from __future__ import annotations

import argparse
from datetime import date, datetime, timezone
import json
import os
from pathlib import Path
import re
import shutil
import sys
import time
from typing import Any, Dict, List, Optional
try:
    import fitz
except ImportError:
    fitz = None

# Setup import paths
AI_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = AI_DIR.parent
OCR_DIR = PROJECT_ROOT / "ocr-engine"

if str(AI_DIR) not in sys.path:
    sys.path.insert(0, str(AI_DIR))
if str(OCR_DIR) not in sys.path:
    sys.path.insert(0, str(OCR_DIR))

from dotenv import load_dotenv
load_dotenv(PROJECT_ROOT / ".env")

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Import AI Engine Orchestrator
from orchestrator import run_pipeline
from models.schemas import EvaluationReport

# Import OCR Engine Pipeline
import pytesseract
try:
    import pipeline as ocr_pipeline
except ImportError:
    ocr_pipeline = None

# Configure Tesseract path
tess_cmd = shutil.which("tesseract")
if not tess_cmd:
    for candidate in [
        "/opt/homebrew/bin/tesseract",
        "/usr/local/bin/tesseract",
        "/usr/bin/tesseract",
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
    ]:
        if os.path.isfile(candidate):
            tess_cmd = candidate
            break
if tess_cmd:
    pytesseract.pytesseract.tesseract_cmd = tess_cmd

START_TIME = time.time()

app = FastAPI(
    title="ComplyGeM Python Service Bridge",
    version="1.0.0",
    description="Bridge API connecting ComplyGeM Node.js Backend with OCR extraction & LangGraph AI verification.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Request / Response Schemas
# ---------------------------------------------------------------------------

class OcrExtractRequest(BaseModel):
    folder_path: str = Field(..., description="Path to folder containing bidder PDF certificates (relative to project or absolute)")
    tender_id: Optional[str] = Field("TENDER-MOWR-2025-089", description="Tender ID")
    bidder_id: Optional[str] = Field(None, description="Optional bidder ID override")
    submission_date: Optional[str] = Field(str(date.today()), description="Submission date (YYYY-MM-DD)")
    mock_mode: Optional[str] = Field("altered", description="Mock government registry mode: altered, match, discrepancy")
    tender_file: Optional[str] = Field(None, description="Path to tender file (.json, .pdf, or .docx)")


class AiEvaluateRequest(BaseModel):
    tender_id: str
    bidder_id: str
    bidder_name: str
    tender_text: str
    selected_legal_preset_ids: List[str]
    bidder_documents: List[Dict[str, Any]]
    raw_api_responses: List[Dict[str, Any]]


class ProcessBidRequest(BaseModel):
    folder_path: str
    tender_id: str
    bidder_id: Optional[str] = None
    bidder_name: Optional[str] = None
    tender_text: Optional[str] = None
    selected_legal_preset_ids: Optional[List[str]] = None
    mock_mode: Optional[str] = "altered"


class TenderParseRequest(BaseModel):
    file_path: str = Field(..., description="Path to tender document (.pdf, .docx, or .json)")



# ---------------------------------------------------------------------------
# Helper to resolve folder path
# ---------------------------------------------------------------------------

def resolve_folder_path(folder_path: str) -> Path:
    p = Path(folder_path)
    if p.is_absolute() and p.exists():
        return p
    candidates = [
        PROJECT_ROOT / folder_path,
        OCR_DIR / folder_path,
        PROJECT_ROOT / "backend" / folder_path,
        PROJECT_ROOT / "backend" / "uploads" / folder_path,
    ]
    for c in candidates:
        if c.exists():
            return c
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"Bidder folder not found: {folder_path}. Tried: {[str(c) for c in candidates]}",
    )


# ---------------------------------------------------------------------------
# API Endpoints
# ---------------------------------------------------------------------------

@app.get("/")
def get_root():
    return {
        "service": "ComplyGeM Python Service Bridge",
        "status": "running",
        "port": 8001,
        "docs_url": "/docs",
    }


@app.get("/health")
def get_health():
    uptime = time.time() - START_TIME
    tess_path = getattr(pytesseract.pytesseract, "tesseract_cmd", "not configured")
    tess_installed = bool(tess_path and os.path.exists(tess_path))
    groq_configured = bool(os.getenv("GROQ_API_KEY") or os.getenv("GROQ_API_KEYS"))
    from agents.key_rotator import get_key_health_status
    key_health = get_key_health_status()

    return {
        "status": "ok",
        "service": "complygem-python-bridge",
        "port": 8001,
        "uptime_seconds": round(uptime, 2),
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "ocr_engine": {
            "ready": tess_installed,
            "tesseract_binary": tess_path,
        },
        "ai_engine": {
            "ready": groq_configured,
            "groq_model": os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
            "groq_api_key_set": groq_configured,
            "key_health": key_health,
        },
    }


@app.post("/api/v1/ocr/extract")
def extract_ocr(req: OcrExtractRequest):
    """Executes PyMuPDF + Tesseract extraction on bidder dossier PDFs and outputs standardized JSONs."""
    target_folder = resolve_folder_path(req.folder_path)

    if not ocr_pipeline:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="OCR pipeline module could not be imported from ocr-engine/pipeline.py",
        )

    # Prepare OCR args namespace
    ocr_args = argparse.Namespace(
        folder=str(target_folder),
        tender_file=req.tender_file,
        bidder_file=None,
        bidder_id=req.bidder_id,
        tender_id=req.tender_id,
        submission_date=req.submission_date,
        mock_mode=req.mock_mode,
        tesseract=getattr(pytesseract.pytesseract, "tesseract_cmd", None),
    )

    try:
        t0 = time.time()
        # Execute folder processing
        bidder_output = ocr_pipeline.process_folder(str(target_folder), ocr_args)

        # Handle tender file conversion if available
        tender_source = req.tender_file
        if not tender_source:
            for candidate in [
                target_folder / "tender.json",
                target_folder / "tender.docx",
                OCR_DIR / "tender.docx",
                OCR_DIR / "tender.json",
                OCR_DIR / "actual_data" / "tender.json",
            ]:
                if candidate.exists():
                    tender_source = str(candidate)
                    break

        if tender_source:
            out_tender_path = str(target_folder / "tender.json")
            ocr_pipeline.convert_tender(tender_source, out_tender_path)

        # Load output files
        clean_out = target_folder / "output"
        clean_out.mkdir(parents=True, exist_ok=True)

        def read_json_if_exists(p: Path) -> Any:
            if p.exists():
                with open(p, "r", encoding="utf-8") as f:
                    return json.load(f)
            return None

        bidder_docs = read_json_if_exists(clean_out / "bidder_documents.json") or bidder_output
        verification = read_json_if_exists(clean_out / "verification.json")
        presets = read_json_if_exists(clean_out / "selected_presets.json")
        tender = read_json_if_exists(target_folder / "tender.json")

        latency = round(time.time() - t0, 3)

        return {
            "status": "success",
            "latency_seconds": latency,
            "folder": str(target_folder),
            "bidder_documents": bidder_docs,
            "verification": verification,
            "selected_presets": presets,
            "tender": tender,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"OCR extraction failed: {str(e)}",
        )


@app.post("/api/v1/tender/parse")
def parse_tender_endpoint(req: TenderParseRequest):
    """Parses tender document (.pdf, .docx, or .json) and extracts full text, page count, and key metadata."""
    try:
        t0 = time.time()
        file_path = req.file_path
        p = Path(file_path)
        if not p.is_absolute() or not p.exists():
            candidates = [
                PROJECT_ROOT / file_path,
                PROJECT_ROOT / "backend" / file_path,
                PROJECT_ROOT / "backend" / "uploads" / file_path,
                PROJECT_ROOT / "backend" / "uploads" / "tenders" / file_path,
                OCR_DIR / file_path,
            ]
            found = False
            for c in candidates:
                if c.exists():
                    p = c
                    found = True
                    break
            if not found:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Tender file not found: {file_path}",
                )

        full_text = ""
        page_count = 1
        suffix = p.suffix.lower()

        if suffix == ".pdf":
            if fitz is None:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="PyMuPDF (fitz) is not installed in the python environment.",
                )
            doc = fitz.open(str(p))
            page_count = len(doc)
            pages_text = []
            for page in doc:
                pages_text.append(page.get_text())
            doc.close()
            full_text = "\n".join(pages_text)
        elif suffix == ".docx":
            if ocr_pipeline and hasattr(ocr_pipeline, "parse_docx_text"):
                full_text = ocr_pipeline.parse_docx_text(str(p))
            else:
                full_text = ""
            page_count = max(1, len(full_text) // 2500)
        elif suffix == ".json":
            with open(str(p), "r", encoding="utf-8-sig") as f:
                data = json.load(f)
            full_text = data.get("tender_text", "")
            page_count = 1

        auto_detected = {
            "tender_number": None,
            "title": None,
            "estimated_value": None,
            "min_turnover": None,
            "min_make_in_india_pct": None,
        }

        m_id = re.search(r'(?:Tender\s*(?:ID|Ref|No|Reference|Number)[:\s]*)([A-Z0-9/\-_]+)', full_text, re.IGNORECASE)
        if m_id:
            auto_detected["tender_number"] = m_id.group(1).strip()
        else:
            m_id2 = re.search(r'(?:CPCL|GEM|TENDER)[/\-_A-Za-z0-9]+', full_text)
            if m_id2:
                auto_detected["tender_number"] = m_id2.group(0).strip()

        m_title = re.search(r'(?:Tender\s*Title|Scope\s*of\s*Work|Subject)[:\s]*([^\n\r]+)', full_text, re.IGNORECASE)
        if m_title:
            auto_detected["title"] = m_title.group(1).strip()

        m_val = re.search(r'(?:Estimated\s*(?:Tender\s*)?Value|Contract\s*Value)[:\s]*(?:Rs\.?|INR|₹)?\s*([\d,.]+)\s*(Crore|Cr|Lakh|Lac)?', full_text, re.IGNORECASE)
        if m_val:
            try:
                num = float(m_val.group(1).replace(",", ""))
                unit = (m_val.group(2) or "").lower()
                if "cr" in unit:
                    num *= 10000000
                elif "la" in unit:
                    num *= 100000
                auto_detected["estimated_value"] = num
            except Exception:
                pass

        m_to = re.search(r'(?:minimum\s*(?:average\s*)?(?:annual\s*)?turnover)[:\s]*(?:of\s*)?(?:Rs\.?|INR|₹)?\s*([\d,.]+)\s*(Crore|Cr|Lakh|Lac)?', full_text, re.IGNORECASE)
        if m_to:
            try:
                num = float(m_to.group(1).replace(",", ""))
                unit = (m_to.group(2) or "").lower()
                if "cr" in unit:
                    num *= 10000000
                elif "la" in unit:
                    num *= 100000
                auto_detected["min_turnover"] = num
            except Exception:
                pass

        m_mii = re.search(r'(?:Make\s*in\s*India|Local\s*Content)[^%\n\r]*?(\d{1,3})\s*%', full_text, re.IGNORECASE)
        if m_mii:
            try:
                auto_detected["min_make_in_india_pct"] = int(m_mii.group(1))
            except Exception:
                pass

        # Parse structured statutory & technical requirements using RequirementUnderstandingAgent
        parsed_requirements = []
        suggested_docs = []
        doc_mapping = {
            "FIN_TURNOVER": "Audited Balance Sheets (Last 3 FY with UDIN)",
            "EXP_SIMILAR_PROJ": "Similar Past Work Orders & Completion Certificates",
            "TEC_ISO": "ISO 9001:2015 Quality Management System Certificate",
            "TEC_ISO9001": "ISO 9001:2015 Quality Management System Certificate",
            "MII_LOCAL_CONTENT": "Make in India Class-I Local Content Declaration",
            "FIN_SOLVENCY": "Bank Solvency Certificate from Scheduled Commercial Bank",
            "FIN_NETWORTH": "Net Worth Certificate certified by Practicing Chartered Accountant"
        }

        try:
            from agents.requirement_agent import RequirementUnderstandingAgent
            req_agent = RequirementUnderstandingAgent()
            extracted_reqs = req_agent.extract(full_text)
            if extracted_reqs:
                for r in extracted_reqs:
                    r_dict = r.model_dump() if hasattr(r, "model_dump") else (r.dict() if hasattr(r, "dict") else dict(r))
                    parsed_requirements.append(r_dict)
                    r_id = r_dict.get("requirement_id", "")
                    mapped_doc = doc_mapping.get(r_id)
                    if mapped_doc and mapped_doc not in suggested_docs:
                        suggested_docs.append(mapped_doc)
                    if r_dict.get("required_documents"):
                        for d in r_dict["required_documents"]:
                            if d and d not in suggested_docs:
                                suggested_docs.append(d)
        except Exception as parse_err:
            logger.warning(f"Requirement parser notice: {parse_err}")

        latency = round(time.time() - t0, 3)
        return {
            "status": "success",
            "latency_seconds": latency,
            "file_path": str(p),
            "page_count": page_count,
            "full_text": full_text.strip(),
            "character_count": len(full_text.strip()),
            "auto_detected": auto_detected,
            "parsed_requirements": parsed_requirements,
            "suggested_required_documents": suggested_docs,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Tender document parsing failed: {str(e)}",
        )


@app.post("/api/v1/ai/evaluate")
def evaluate_compliance(req: AiEvaluateRequest):
    """Executes LangGraph multi-agent compliance evaluation and returns 3-section EvaluationReport."""
    try:
        t0 = time.time()
        report: EvaluationReport = run_pipeline(
            tender_id=req.tender_id,
            bidder_id=req.bidder_id,
            bidder_name=req.bidder_name,
            tender_text=req.tender_text,
            selected_legal_preset_ids=req.selected_legal_preset_ids,
            bidder_documents=req.bidder_documents,
            raw_api_responses=req.raw_api_responses,
        )
        latency = round(time.time() - t0, 3)

        payload = report.to_ui_payload()
        sc = report.score_report
        rec = report.recommendation

        return {
            "status": "success",
            "latency_seconds": latency,
            "report": payload,
            "summary": {
                "overall_score": getattr(sc, "total_score", 0.0) if sc else 0.0,
                "score_percentage": getattr(sc, "score_percentage", 0.0) if sc else 0.0,
                "risk_level": report.final_status,
                "recommendation": getattr(rec, "overall_assessment", "") if rec else "",
                "mandatory_requirements_met": getattr(sc, "mandatory_requirements_met", False) if sc else False,
            },
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI compliance evaluation failed: {str(e)}",
        )


@app.post("/api/v1/pipeline/process-bid")
def process_bid_end_to_end(req: ProcessBidRequest):
    """Composite pipeline: Executes OCR on uploaded folder, then evaluates compliance with LangGraph."""
    # 1. OCR Extraction
    ocr_req = OcrExtractRequest(
        folder_path=req.folder_path,
        tender_id=req.tender_id,
        bidder_id=req.bidder_id,
        mock_mode=req.mock_mode or "altered",
    )
    ocr_res = extract_ocr(ocr_req)

    bidder_docs = ocr_res.get("bidder_documents", {})
    verification = ocr_res.get("verification", {})
    presets = req.selected_legal_preset_ids or ocr_res.get("selected_presets", [])
    tender = ocr_res.get("tender", {})

    # Determine bidder name and ID
    b_id = req.bidder_id or bidder_docs.get("bidder_id", "BIDDER-AUTO")
    b_name = req.bidder_name or bidder_docs.get("bidder_name", "Vendor Submissions")
    t_text = req.tender_text or (tender.get("tender_text") if tender else "Standard GeM Tender Procurement Specifications")

    raw_verifications = verification.get("verifications", []) if isinstance(verification, dict) else []
    all_docs = bidder_docs.get("documents", []) if isinstance(bidder_docs, dict) else []

    # 2. AI Compliance Evaluation
    ai_req = AiEvaluateRequest(
        tender_id=req.tender_id,
        bidder_id=b_id,
        bidder_name=b_name,
        tender_text=t_text,
        selected_legal_preset_ids=presets,
        bidder_documents=all_docs,
        raw_api_responses=raw_verifications,
    )
    ai_res = evaluate_compliance(ai_req)

    return {
        "status": "success",
        "ocr_latency_seconds": ocr_res.get("latency_seconds"),
        "ai_latency_seconds": ai_res.get("latency_seconds"),
        "report": ai_res.get("report"),
        "summary": ai_res.get("summary"),
        "extracted_documents_count": len(all_docs),
        "registry_verifications_count": len(raw_verifications),
    }


# ---------------------------------------------------------------------------
# Profile Testing Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/v1/profiles/list")
def list_test_profiles():
    profiles_dir = AI_DIR / "data" / "profiles"
    if not profiles_dir.exists():
        return {"profiles": []}
    profiles = [p.name for p in profiles_dir.iterdir() if p.is_dir() and not p.name.startswith(".")]
    return {"profiles": sorted(profiles)}


@app.post("/api/v1/profiles/run/{profile_name}")
def run_test_profile(profile_name: str):
    profile_path = AI_DIR / "data" / "profiles" / profile_name
    if not profile_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Test profile '{profile_name}' not found",
        )
    with open(profile_path / "tender.json", encoding="utf-8") as f:
        tender = json.load(f)
    with open(profile_path / "verification.json", encoding="utf-8") as f:
        verification = json.load(f)
    with open(profile_path / "bidder_documents.json", encoding="utf-8") as f:
        bidder_data = json.load(f)
    with open(profile_path / "selected_presets.json", encoding="utf-8") as f:
        selected_presets = json.load(f)

    ai_req = AiEvaluateRequest(
        tender_id=tender.get("tender_id", "TND-DEFAULT"),
        bidder_id=bidder_data.get("bidder_id", "BIDDER-AUTO"),
        bidder_name=bidder_data.get("bidder_name", "Test Bidder"),
        tender_text=tender.get("tender_text", ""),
        selected_legal_preset_ids=selected_presets,
        bidder_documents=bidder_data.get("documents", []),
        raw_api_responses=verification.get("verifications", []),
    )
    return evaluate_compliance(ai_req)



# ---------------------------------------------------------------------------
# Direct runner
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("bridge_service:app", host="0.0.0.0", port=8001, reload=True)
