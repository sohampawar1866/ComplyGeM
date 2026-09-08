"""
ComplyGeM Bridge CLI (Subprocess Fallback)
Allows Node.js Express backend to invoke OCR and AI engines directly via CLI subprocess.
Outputs JSON to stdout on success, or JSON error envelope on failure.
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import sys
import time

AI_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = AI_DIR.parent
OCR_DIR = PROJECT_ROOT / "ocr-engine"

if str(AI_DIR) not in sys.path:
    sys.path.insert(0, str(AI_DIR))
if str(OCR_DIR) not in sys.path:
    sys.path.insert(0, str(OCR_DIR))

from dotenv import load_dotenv
load_dotenv(PROJECT_ROOT / ".env")
load_dotenv(AI_DIR / ".env")


def run_ocr_cmd(folder_path: str, tender_id: str = "TENDER-MOWR-2025-089", mock_mode: str = "altered") -> dict:
    import pipeline as ocr_pipeline
    import pytesseract
    import shutil

    p = Path(folder_path)
    if not p.is_absolute():
        for candidate in [PROJECT_ROOT / folder_path, OCR_DIR / folder_path, PROJECT_ROOT / "backend" / folder_path]:
            if candidate.exists():
                p = candidate
                break

    if not p.exists():
        raise FileNotFoundError(f"Folder not found: {folder_path}")

    tess = shutil.which("tesseract")
    if not tess:
        for candidate in ["/opt/homebrew/bin/tesseract", "/usr/local/bin/tesseract", "/usr/bin/tesseract"]:
            if os.path.isfile(candidate):
                tess = candidate
                break
    if tess:
        pytesseract.pytesseract.tesseract_cmd = tess

    ocr_args = argparse.Namespace(
        folder=str(p),
        tender_file=None,
        bidder_file=None,
        bidder_id=None,
        tender_id=tender_id,
        submission_date=time.strftime("%Y-%m-%d"),
        mock_mode=mock_mode,
        tesseract=tess,
    )

    import contextlib

    t0 = time.time()
    with contextlib.redirect_stdout(sys.stderr):
        bidder_output = ocr_pipeline.process_folder(str(p), ocr_args)

        # Convert tender if found
        for cand in [p / "tender.json", p / "tender.docx", OCR_DIR / "tender.json", OCR_DIR / "tender.docx"]:
            if cand.exists():
                ocr_pipeline.convert_tender(str(cand), str(p / "tender.json"))
                break

    clean_out = p / "output"
    def load_json(name):
        f = clean_out / name
        if f.exists():
            with open(f, "r", encoding="utf-8") as fp:
                return json.load(fp)
        return None

    return {
        "status": "success",
        "latency_seconds": round(time.time() - t0, 3),
        "folder": str(p),
        "bidder_documents": load_json("bidder_documents.json") or bidder_output,
        "verification": load_json("verification.json"),
        "selected_presets": load_json("selected_presets.json"),
        "tender": load_json("tender.json"),
    }


def run_ai_cmd(input_data: dict) -> dict:
    from orchestrator import run_pipeline
    from models.schemas import EvaluationReport
    import contextlib

    t0 = time.time()
    with contextlib.redirect_stdout(sys.stderr):
        report: EvaluationReport = run_pipeline(
            tender_id=input_data["tender_id"],
            bidder_id=input_data["bidder_id"],
            bidder_name=input_data.get("bidder_name", "Vendor Submissions"),
            tender_text=input_data.get("tender_text", "Standard GeM Tender Procurement Specifications"),
            selected_legal_preset_ids=input_data.get("selected_legal_preset_ids", []),
            bidder_documents=input_data.get("bidder_documents", []),
            raw_api_responses=input_data.get("raw_api_responses", []),
        )
    sc = report.score_report
    rec = report.recommendation

    return {
        "status": "success",
        "latency_seconds": round(time.time() - t0, 3),
        "report": report.to_ui_payload(),
        "summary": {
            "overall_score": getattr(sc, "total_score", 0.0) if sc else 0.0,
            "score_percentage": getattr(sc, "score_percentage", 0.0) if sc else 0.0,
            "risk_level": report.final_status,
            "recommendation": getattr(rec, "overall_assessment", "") if rec else "",
            "mandatory_requirements_met": getattr(sc, "mandatory_requirements_met", False) if sc else False,
        },
    }


def main():
    parser = argparse.ArgumentParser(description="ComplyGeM CLI Bridge for Subprocess Execution")
    subparsers = parser.add_subparsers(dest="command", required=True)

    # OCR subcommand
    ocr_p = subparsers.add_parser("ocr", help="Run OCR document extraction")
    ocr_p.add_argument("--folder", required=True, help="Folder containing bidder certificates")
    ocr_p.add_argument("--tender-id", default="TENDER-MOWR-2025-089")
    ocr_p.add_argument("--mock-mode", default="altered", choices=["altered", "match", "discrepancy"])

    # AI subcommand
    ai_p = subparsers.add_parser("ai", help="Run AI compliance evaluation")
    ai_p.add_argument("--input-file", help="Path to input JSON file")
    ai_p.add_argument("--input-json", help="Direct JSON string")

    # End-to-end subcommand
    proc_p = subparsers.add_parser("process-bid", help="Run end-to-end OCR and AI pipeline")
    proc_p.add_argument("--folder", required=True)
    proc_p.add_argument("--tender-id", default="TENDER-MOWR-2025-089")
    proc_p.add_argument("--bidder-name", default=None)
    proc_p.add_argument("--mock-mode", default="altered")

    args = parser.parse_args()

    def emit_result(res: dict):
        json_str = json.dumps(res, indent=2, default=str)
        # Always output delimiters for robust parsing
        sys.stderr.flush()
        print("\n###COMPLYGEM_JSON_START###")
        print(json_str)
        print("###COMPLYGEM_JSON_END###")
        sys.stdout.flush()

    try:
        if args.command == "ocr":
            res = run_ocr_cmd(args.folder, args.tender_id, args.mock_mode)
            emit_result(res)
        elif args.command == "ai":
            raw = None
            if args.input_file:
                with open(args.input_file, "r", encoding="utf-8") as fp:
                    raw = json.load(fp)
            elif args.input_json:
                raw = json.loads(args.input_json)
            else:
                raw = json.load(sys.stdin)
            res = run_ai_cmd(raw)
            emit_result(res)
        elif args.command == "process-bid":
            ocr_res = run_ocr_cmd(args.folder, args.tender_id, args.mock_mode)
            b_docs = ocr_res.get("bidder_documents", {})
            v_data = ocr_res.get("verification", {})
            p_data = ocr_res.get("selected_presets", [])
            t_data = ocr_res.get("tender", {})

            b_id = b_docs.get("bidder_id", "BIDDER-AUTO")
            b_name = args.bidder_name or b_docs.get("bidder_name", "Vendor Submissions")
            t_text = t_data.get("tender_text") if t_data else "Standard GeM Tender Specifications"

            raw_ver = v_data.get("verifications", []) if isinstance(v_data, dict) else []
            docs = b_docs.get("documents", []) if isinstance(b_docs, dict) else []

            ai_res = run_ai_cmd({
                "tender_id": args.tender_id,
                "bidder_id": b_id,
                "bidder_name": b_name,
                "tender_text": t_text,
                "selected_legal_preset_ids": p_data,
                "bidder_documents": docs,
                "raw_api_responses": raw_ver,
            })
            composite = {
                "status": "success",
                "ocr_latency_seconds": ocr_res.get("latency_seconds"),
                "ai_latency_seconds": ai_res.get("latency_seconds"),
                "report": ai_res.get("report"),
                "summary": ai_res.get("summary"),
            }
            emit_result(composite)
    except Exception as e:
        err = {"status": "error", "error": str(e)}
        emit_result(err)
        sys.exit(1)


if __name__ == "__main__":
    main()
