"""
run_profile.py

CLI tool to execute the compliance pipeline against standard test profiles.

Profiles available:
  1. profile_1_perfect_match  -- 100% compliant data & verifications (> 5 presets)
  2. profile_2_incorrect_data -- Discrepancies, GSTIN mismatch & failed criteria (> 5 presets)
  3. profile_3_missing_fields -- Missing documents & unsubmitted fields (> 5 presets)

Usage:
  python run_profile.py --profile profile_1_perfect_match
  python run_profile.py --all
"""

import argparse
import json
import time
import sys
from pathlib import Path
from orchestrator import run_pipeline, PERFORMANCE_METRICS

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace", line_buffering=True)
    except Exception:
        pass

PROFILES_DIR = Path(__file__).parent / "data" / "profiles"


def run_single_profile(profile_name: str):
    profile_path = PROFILES_DIR / profile_name
    if not profile_path.exists():
        print(f"[ERR] Profile directory not found: {profile_path}")
        return

    print("=" * 70)
    print(f"RUNNING PROFILE: {profile_name}")
    print("=" * 70)

    # Load profile data
    with open(profile_path / "tender.json", encoding="utf-8") as f:
        tender = json.load(f)

    with open(profile_path / "verification.json", encoding="utf-8") as f:
        verification = json.load(f)

    with open(profile_path / "bidder_documents.json", encoding="utf-8") as f:
        bidder_data = json.load(f)

    with open(profile_path / "selected_presets.json", encoding="utf-8") as f:
        selected_presets = json.load(f)

    print(f"Tender ID        : {tender['tender_id']}")
    print(f"Bidder Name      : {bidder_data['bidder_name']}")
    print(f"Selected Presets : {len(selected_presets)} legal presets ({', '.join(selected_presets)})")
    print(f"Bidder Documents : {len(bidder_data['documents'])} files submitted")
    print()

    # Reset metrics
    PERFORMANCE_METRICS.clear()
    start_wall = time.time()

    report = run_pipeline(
        tender_id=tender["tender_id"],
        bidder_id=bidder_data["bidder_id"],
        bidder_name=bidder_data["bidder_name"],
        tender_text=tender["tender_text"],
        selected_legal_preset_ids=selected_presets,
        bidder_documents=bidder_data["documents"],
        raw_api_responses=verification["verifications"],
    )

    total_latency = time.time() - start_wall

    # Save clean 3-section UI output payload
    out_file = profile_path / "pipeline_output.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(report.to_ui_payload(), f, indent=2, default=str)

    _print_profile_results(profile_name, report, total_latency, out_file)


def _print_profile_results(label: str, report, total_latency: float, out_file):
    sc = report.score_report
    rec = report.recommendation

    print()
    print("-" * 75)
    print(f"REQUIREMENT EVALUATION BREAKDOWN: {label}")
    print("-" * 75)
    for summary_item in report.requirement_summary:
        mand_str = "Mandatory" if summary_item.mandatory else "Optional"
        print(f"[{summary_item.status:<7}] {summary_item.requirement_id:<14} {summary_item.name} ({mand_str})")
        if summary_item.verification_api:
            print(f"           Legal API Checked : {summary_item.verification_api}")
        if summary_item.bidder_declared:
            print(f"           Bidder Declared   : {summary_item.bidder_declared}")
        if summary_item.api_returned:
            print(f"           Gov API Obtained  : {summary_item.api_returned}")
        if summary_item.notes:
            print(f"           Assessment Notes  : {summary_item.notes}")
        print()

    print("-" * 75)
    print(f"RESULTS FOR: {label}")
    print("-" * 75)
    print(f"  Score        : {sc.total_score:.1f} / {sc.max_score:.1f} ({sc.score_percentage:.1f}%)")
    print(f"  Mandatory    : {'[OK] PASS' if sc.mandatory_requirements_met else '[FAIL] FAILED'}")
    print(f"  Final Status : {report.final_status}")
    print(f"  Assessment   : {rec.overall_assessment}")
    print(f"  Total Latency: {total_latency:.2f}s")
    print("  Node Timing Breakdown:")
    for node, t in PERFORMANCE_METRICS.items():
        print(f"    - {node:<25}: {t:.2f}s")
    print(f"  Output saved : {out_file}")
    print("=" * 75)
    print()


def run_folder(folder_path_str: str):
    folder_path = Path(folder_path_str)
    if not folder_path.exists():
        print(f"[ERR] Folder not found: {folder_path}")
        return

    print("=" * 70)
    print(f"RUNNING DOSSIER: {folder_path.name} ({folder_path})")
    print("=" * 70)

    tender_file = folder_path / "tender.json"
    if not tender_file.exists():
        print(f"[ERR] Missing tender.json in {folder_path}")
        return
    with open(tender_file, encoding="utf-8") as f:
        tender = json.load(f)

    bidder_file = folder_path / "bidder_documents.json"
    if not bidder_file.exists():
        bidder_file = folder_path / "bidder.json"
    if not bidder_file.exists():
        print(f"[ERR] Missing bidder_documents.json or bidder.json in {folder_path}")
        return
    with open(bidder_file, encoding="utf-8") as f:
        bidder_data = json.load(f)

    verif_file = folder_path / "verification.json"
    raw_api_responses = []
    if verif_file.exists():
        with open(verif_file, encoding="utf-8") as f:
            v_data = json.load(f)
            raw_api_responses = v_data.get("verifications", [])

    presets_file = folder_path / "selected_presets.json"
    selected_presets = []
    if presets_file.exists():
        with open(presets_file, encoding="utf-8") as f:
            selected_presets = json.load(f)

    print(f"Tender ID        : {tender.get('tender_id')}")
    print(f"Bidder Name      : {bidder_data.get('bidder_name')}")
    print(f"Selected Presets : {len(selected_presets)} legal presets ({', '.join(selected_presets)})")
    print(f"Bidder Documents : {len(bidder_data.get('documents', []))} files submitted")
    print(f"Government APIs  : {len(raw_api_responses)} verification records")
    print()

    PERFORMANCE_METRICS.clear()
    start_wall = time.time()

    report = run_pipeline(
        tender_id=tender["tender_id"],
        bidder_id=bidder_data["bidder_id"],
        bidder_name=bidder_data["bidder_name"],
        tender_text=tender["tender_text"],
        selected_legal_preset_ids=selected_presets,
        bidder_documents=bidder_data["documents"],
        raw_api_responses=raw_api_responses,
    )

    total_latency = time.time() - start_wall

    out_file = folder_path / "pipeline_output.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(report.to_ui_payload(), f, indent=2, default=str)

    _print_profile_results(folder_path.name, report, total_latency, out_file)


def main():
    parser = argparse.ArgumentParser(description="Run compliance pipeline test profiles.")
    parser.add_argument(
        "--profile",
        type=str,
        choices=["profile_1_perfect_match", "profile_2_incorrect_data", "profile_3_missing_fields", "profile_4_complex_scenario"],
        help="Run a specific test profile",
    )
    parser.add_argument(
        "--ocr-folder",
        "--folder",
        type=str,
        dest="ocr_folder",
        help="Run against an arbitrary OCR output folder (e.g. OCR/company_3)",
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="Run all standard profiles sequentially",
    )

    args = parser.parse_args()

    if args.ocr_folder:
        run_folder(args.ocr_folder)
    elif args.all:
        for p in ["profile_1_perfect_match", "profile_2_incorrect_data", "profile_3_missing_fields", "profile_4_complex_scenario"]:
            run_single_profile(p)
    elif args.profile:
        run_single_profile(args.profile)
    else:
        print("Please specify --profile <profile_name>, --ocr-folder <path>, or --all")
        print("Available profiles:")
        print("  1. profile_1_perfect_match")
        print("  2. profile_2_incorrect_data")
        print("  3. profile_3_missing_fields")
        print("  4. profile_4_complex_scenario")


if __name__ == "__main__":
    main()
