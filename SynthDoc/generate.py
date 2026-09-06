#!/usr/bin/env python3
"""
GeM SynthDoc Studio - Synthetic Document & Test Oracle Pack Generator
======================================================================
Supplementary command-line tool to generate high-fidelity synthetic procurement
documents (vector PDF and 200 DPI scans) alongside structured OCR feeds,
tender cross-checks, and ground-truth benchmark test oracles.

Usage:
  python3 generate.py --all
  python3 generate.py --bidder BID-2026-00101
  python3 generate.py --list
"""

import os
import sys
import json
import zipfile
import argparse
from datetime import datetime

# Add local path to sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from config.personas import BIDDERS, DEFAULT_TENDERS
from templates.udyam_certificate import generate_udyam_certificate
from templates.bis_license import generate_bis_license
from templates.esic_certificate import generate_esic_certificate
from templates.epfo_form import generate_epfo_form
from templates.gst_certificate import generate_gst_certificate
from templates.pan_card import generate_pan_card
from templates.bank_cheque import generate_bank_cheque
from templates.itr_acknowledgement import generate_itr_acknowledgement
from templates.mii_declaration import generate_mii_declaration
from templates.oem_authorization import generate_oem_authorization
from templates.mca_certificate import generate_mca_certificate
from core.rasterizer import pdf_to_images
from core.json_generator import generate_raw_ocr_json, generate_portal_api_responses_json
from core.packager import evaluate_bidder_compliance, zip_directory
from core.fault_injector import build_test_oracle

DOCUMENT_GENERATORS = [
    ("udyam_certificate.pdf", generate_udyam_certificate),
    ("bis_license.pdf", generate_bis_license),
    ("esic_certificate.pdf", generate_esic_certificate),
    ("epfo_form.pdf", generate_epfo_form),
    ("gst_certificate.pdf", generate_gst_certificate),
    ("pan_card.pdf", generate_pan_card),
    ("bank_cheque.pdf", generate_bank_cheque),
    ("itr_acknowledgement.pdf", generate_itr_acknowledgement),
    ("mii_declaration.pdf", generate_mii_declaration),
    ("oem_authorization.pdf", generate_oem_authorization),
    ("mca_certificate.pdf", generate_mca_certificate),
]

def generate_single_bidder(bidder, tender, output_base, create_zip=True, dpi=200, scan_realism=True, progress_callback=None):
    """Generates all documents and datasets for a single bidder persona with optional progress tracking."""
    folder_name = f"{bidder['bidder_id']}_{bidder['name'].replace(' ', '_').replace('.', '')}"
    bidder_dir = os.path.join(output_base, folder_name)
    pdf_dir = os.path.join(bidder_dir, "documents_pdf")
    jpg_dir = os.path.join(bidder_dir, "documents_jpg")
    
    os.makedirs(pdf_dir, exist_ok=True)
    os.makedirs(jpg_dir, exist_ok=True)
    
    print(f"\n[+] Generating Bidder: {bidder['bidder_id']} - {bidder['name']}")
    print(f"    Profile: {bidder.get('profile_summary', '')}")
    
    # 1. Generate PDFs & Rasterize to JPGs
    omitted = bidder.get("omitted_documents", [])
    total_docs = len(DOCUMENT_GENERATORS)
    for idx, (filename, gen_fn) in enumerate(DOCUMENT_GENERATORS, start=1):
        friendly_name = filename.replace(".pdf", "").replace("_", " ").title()
        if filename in omitted:
            print(f"    [OMITTED] {filename} (Deliberately withheld as a test flaw)")
            if progress_callback:
                progress_callback(
                    step="omitted",
                    doc_key=filename,
                    doc_name=friendly_name,
                    current=idx,
                    total=total_docs,
                    message=f"Document Omitted: {friendly_name} (Planted Defect)",
                    percent=int((idx / (total_docs + 3)) * 85)
                )
            continue
            
        if progress_callback:
            progress_callback(
                step="rendering",
                doc_key=filename,
                doc_name=friendly_name,
                current=idx,
                total=total_docs,
                message=f"Rendering {friendly_name} (PDF & 200 DPI scan)...",
                percent=int((idx / (total_docs + 3)) * 85)
            )
            
        pdf_path = os.path.join(pdf_dir, filename)
        gen_fn(pdf_path, bidder)
        # Rasterize to JPG
        pdf_to_images(pdf_path, jpg_dir, dpi=dpi, add_scan_realism=scan_realism, format="jpg")
        print(f"    [OK] Generated {filename} & JPG scan")
        
        if progress_callback:
            progress_callback(
                step="completed_doc",
                doc_key=filename,
                doc_name=friendly_name,
                current=idx,
                total=total_docs,
                message=f"Completed {friendly_name}",
                percent=int((idx / (total_docs + 3)) * 85)
            )
        
    # 2. Generate Format 1: Raw OCR Extracted JSON
    if progress_callback:
        progress_callback(
            step="datasets",
            doc_key="json_datasets",
            doc_name="JSON Datasets & Oracle",
            current=total_docs + 1,
            total=total_docs + 3,
            message="Generating JSON feeds & Ground Truth Test Oracle...",
            percent=90
        )
        
    ocr_data = generate_raw_ocr_json(bidder)
    with open(os.path.join(bidder_dir, "raw_ocr_extracted.json"), "w", encoding="utf-8") as f:
        json.dump(ocr_data, f, indent=2, ensure_ascii=False)
    print("    [OK] Generated raw_ocr_extracted.json (Format 1)")
    
    # 3. Generate Format 2: Tender Data JSON
    with open(os.path.join(bidder_dir, "tender_data.json"), "w", encoding="utf-8") as f:
        json.dump(tender, f, indent=2, ensure_ascii=False)
    print("    [OK] Generated tender_data.json (Format 2)")
    
    # 4. Generate Format 3: Portal API Responses JSON
    portal_data = generate_portal_api_responses_json(bidder)
    with open(os.path.join(bidder_dir, "portal_api_responses.json"), "w", encoding="utf-8") as f:
        json.dump(portal_data, f, indent=2, ensure_ascii=False)
    print("    [OK] Generated portal_api_responses.json (Format 3)")
    
    # 5. Ground Truth & Pre-computed Compliance Evaluation
    with open(os.path.join(bidder_dir, "ground_truth.json"), "w", encoding="utf-8") as f:
        json.dump(bidder, f, indent=2, ensure_ascii=False)
        
    eval_result = evaluate_bidder_compliance(bidder, tender, bidder_dir=bidder_dir)
    with open(os.path.join(bidder_dir, "compliance_evaluation.json"), "w", encoding="utf-8") as f:
        json.dump(eval_result, f, indent=2, ensure_ascii=False)
        
    # Save dedicated AI Procurement Recommendation (PS 26100 Decision Support)
    with open(os.path.join(bidder_dir, "ai_recommendation.json"), "w", encoding="utf-8") as f:
        json.dump(eval_result["ai_recommendation"], f, indent=2, ensure_ascii=False)
        
    # Save Ground Truth Test Oracle for Automated Team Benchmarking
    test_oracle = build_test_oracle(bidder, tender, eval_result)
    with open(os.path.join(bidder_dir, "ground_truth_test_oracle.json"), "w", encoding="utf-8") as f:
        json.dump(test_oracle, f, indent=2, ensure_ascii=False)
    print("    [OK] Generated ground_truth_test_oracle.json (Team Benchmark Oracle)")
        
    print(f"    [OK] Evaluated Score: {eval_result['compliance_score']}/100 (Risk: {eval_result['risk_level']})")
    print(f"    [AI-ACTION] Recommendation: {eval_result['ai_recommendation']['action']}")
    
    # 6. Create ZIP archive
    zip_path = None
    if create_zip:
        if progress_callback:
            progress_callback(
                step="zip",
                doc_key="zip_package",
                doc_name="Master ZIP Package",
                current=total_docs + 2,
                total=total_docs + 3,
                message="Compressing ZIP package with SHA-256 integrity hashes...",
                percent=96
            )
        zip_path = os.path.join(output_base, f"{folder_name}.zip")
        zip_directory(bidder_dir, zip_path)
        print(f"    [ZIP] Created ZIP package: {os.path.basename(zip_path)}")
        
    if progress_callback:
        progress_callback(
            step="done",
            doc_key="done",
            doc_name="Complete",
            current=total_docs + 3,
            total=total_docs + 3,
            message="Generation Finished Successfully!",
            percent=100
        )
        
    return {
        "bidder_id": bidder["bidder_id"],
        "name": bidder["name"],
        "folder": bidder_dir,
        "zip_path": zip_path,
        "evaluation": eval_result
    }


def main():
    parser = argparse.ArgumentParser(description="GeM SynthDoc Studio - Document & Test Oracle Pack Generator")
    parser.add_argument("--all", action="store_true", help="Generate all synthetic bidder packages")
    parser.add_argument("--bidder", type=str, default=None, help="Generate a specific bidder ID (e.g., BID-2026-00101)")
    parser.add_argument("--tender", type=str, default="GEM/2026/CPCL/00871", help="Tender ID to evaluate against")
    parser.add_argument("--output", type=str, default=os.path.join(BASE_DIR, "output"), help="Output directory")
    parser.add_argument("--list", action="store_true", help="List all available bidder personas")
    parser.add_argument("--dpi", type=int, default=200, help="Image rasterization DPI (default: 200)")
    parser.add_argument("--no-zip", action="store_true", help="Skip creating ZIP packages")
    
    args = parser.parse_args()
    
    if args.list:
        print("\nAvailable GeM SynthDoc Bidder Personas:")
        print("-" * 75)
        for b in BIDDERS:
            print(f"  [{b['bidder_id']}] {b['name']}")
            print(f"    Type: {b['constitution']} | Summary: {b['profile_summary']}")
            print(f"    Planted Issues: {len(b.get('planted_issues', []))}")
        print("-" * 75)
        return
        
    selected_tender = next((t for t in DEFAULT_TENDERS if t["tender_id"] == args.tender), DEFAULT_TENDERS[0])
    os.makedirs(args.output, exist_ok=True)
    
    target_bidders = []
    if args.bidder:
        target_bidders = [b for b in BIDDERS if b["bidder_id"] == args.bidder]
        if not target_bidders:
            print(f"Error: Bidder ID '{args.bidder}' not found.")
            return
    else:
        # Default to all bidders
        target_bidders = BIDDERS
        
    print("=" * 75)
    print("   GeM SynthDoc Studio - Supplementary Input Document & Test Oracle Generator")
    print("=" * 75)
    print(f"Output Directory: {args.output}")
    print(f"Evaluating Tender: {selected_tender['tender_id']} ({selected_tender['organization']})")
    print(f"Target Bidders Count: {len(target_bidders)}")
    
    results = []
    for b in target_bidders:
        res = generate_single_bidder(
            bidder=b,
            tender=selected_tender,
            output_base=args.output,
            create_zip=not args.no_zip,
            dpi=args.dpi,
            scan_realism=True
        )
        results.append(res)
        
    # Also save master ground truth & tender
    with open(os.path.join(args.output, "all_bidders_summary.json"), "w", encoding="utf-8") as f:
        json.dump([r["evaluation"] for r in results], f, indent=2)
        
    with open(os.path.join(args.output, "active_tender.json"), "w", encoding="utf-8") as f:
        json.dump(selected_tender, f, indent=2)
        
    # Master ZIP of entire output
    if not args.no_zip:
        master_zip = os.path.join(args.output, "GeM_SynthDoc_Studio_All_Test_Packs.zip")
        with zipfile.ZipFile(master_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for root, _, files in os.walk(args.output):
                for file in files:
                    if file.endswith(".zip") and file != os.path.basename(master_zip):
                        continue
                    if file == os.path.basename(master_zip):
                        continue
                    full_path = os.path.join(root, file)
                    rel_path = os.path.relpath(full_path, args.output)
                    zipf.write(full_path, rel_path)
        print(f"\n[MASTER] Package Created: {master_zip}")
        
        # Backward compatibility copy
        legacy_zip = os.path.join(args.output, "ComplyGeM_All_Demo_Bidders_Pack.zip")
        if not os.path.exists(legacy_zip) or os.path.islink(legacy_zip):
            try:
                os.remove(legacy_zip)
            except OSError:
                pass
            os.symlink(os.path.basename(master_zip), legacy_zip)
        
    print("\n" + "=" * 75)
    print("[DONE] All Bidder Documents & Datasets Generated Successfully!")
    print("=" * 75)


if __name__ == "__main__":
    main()
