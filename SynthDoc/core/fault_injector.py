"""
GeM SynthDoc Studio - Fault Injection Studio & Ground Truth Test Oracle Generator
----------------------------------------------------------------------------------
Allows users to configure exact statutory defects, file omissions, and cross-document
mismatches when creating synthetic bidder packages.

Outputs a machine-readable `ground_truth_test_oracle.json` that the downstream
AI & OCR development team can use to automatically benchmark whether their
pipeline correctly identified every planted flaw.
"""

import os
import json
import random
from datetime import datetime, timezone, date, timedelta

def d_rel(days):
    return (date.today() + timedelta(days=days)).strftime("%d/%m/%Y")

def iso_rel(days):
    return (date.today() + timedelta(days=days)).strftime("%Y-%m-%d")

# ---------------------------------------------------------------------------
# Master Defect Catalog
# ---------------------------------------------------------------------------
DEFECT_CATALOG = {
    # 1. Document Omission Faults (Withheld from submission bundle)
    "omit_bis": {
        "id": "omit_bis",
        "title": "Missing BIS Product License",
        "category": "Document Omission",
        "severity": "CRITICAL",
        "doc_file": "bis_license.pdf",
        "doc_type": "BIS_LICENSE",
        "description": "BIS Certificate of Conformity is withheld/missing from the bid bundle.",
        "expected_flag": "FLAG_MISSING_MANDATORY_DOCUMENT",
        "ps_point": 10,
        "score_impact": 30,
        "assertion": "Ingestion engine must flag mandatory BIS certificate (IS 15392) as missing."
    },
    "omit_oem": {
        "id": "omit_oem",
        "title": "Missing OEM Authorization (MAF)",
        "category": "Document Omission",
        "severity": "HIGH",
        "doc_file": "oem_authorization.pdf",
        "doc_type": "OEM_AUTHORIZATION",
        "description": "Manufacturer Authorization Form (MAF) from OEM is omitted from bid bundle.",
        "expected_flag": "FLAG_MISSING_OEM_AUTHORIZATION",
        "ps_point": 7,
        "score_impact": 20,
        "assertion": "Ingestion engine must flag OEM Manufacturer Authorization as missing."
    },
    "omit_mii": {
        "id": "omit_mii",
        "title": "Missing Make in India Declaration",
        "category": "Document Omission",
        "severity": "HIGH",
        "doc_file": "mii_declaration.pdf",
        "doc_type": "MII_LOCAL_CONTENT_DECLARATION",
        "description": "Class-I Local Supplier self-declaration certificate is missing.",
        "expected_flag": "FLAG_MISSING_MII_DECLARATION",
        "ps_point": 5,
        "score_impact": 20,
        "assertion": "Ingestion engine must flag DPIIT Local Content self-declaration as missing."
    },
    "omit_bank_cheque": {
        "id": "omit_bank_cheque",
        "title": "Missing Cancelled Bank Cheque",
        "category": "Document Omission",
        "severity": "MEDIUM",
        "doc_file": "bank_cheque.pdf",
        "doc_type": "BANK_CHEQUE",
        "description": "Cancelled cheque for bank mandate verification is omitted.",
        "expected_flag": "FLAG_MISSING_BANK_MANDATE",
        "ps_point": 14,
        "score_impact": 10,
        "assertion": "Ingestion engine must flag cancelled cheque as missing."
    },
    "omit_epfo": {
        "id": "omit_epfo",
        "title": "Missing EPFO Form-19 Statement",
        "category": "Document Omission",
        "severity": "MEDIUM",
        "doc_file": "epfo_form.pdf",
        "doc_type": "EPFO_STATEMENT",
        "description": "EPFO establishment coverage statement is omitted.",
        "expected_flag": "FLAG_MISSING_LABOUR_COMPLIANCE",
        "ps_point": 6,
        "score_impact": 15,
        "assertion": "Ingestion engine must flag EPFO coverage proof as missing."
    },
    "omit_esic": {
        "id": "omit_esic",
        "title": "Missing ESIC Registration Certificate",
        "category": "Document Omission",
        "severity": "MEDIUM",
        "doc_file": "esic_certificate.pdf",
        "doc_type": "ESIC_TIC",
        "description": "ESIC temporary identity certificate is omitted.",
        "expected_flag": "FLAG_MISSING_ESIC_RECORD",
        "ps_point": 6,
        "score_impact": 15,
        "assertion": "Ingestion engine must flag ESIC record as missing."
    },
    "omit_itr": {
        "id": "omit_itr",
        "title": "Missing ITR-V Acknowledgement",
        "category": "Document Omission",
        "severity": "HIGH",
        "doc_file": "itr_acknowledgement.pdf",
        "doc_type": "ITR_ACKNOWLEDGEMENT",
        "description": "Income Tax e-filing acknowledgement is omitted from submission.",
        "expected_flag": "FLAG_MISSING_FINANCIAL_PROOF",
        "ps_point": 4,
        "score_impact": 25,
        "assertion": "Ingestion engine must flag ITR-V financial acknowledgement as missing."
    },

    # 2. Cross-Document Identity & Data Mismatches
    "mismatch_signatory_name": {
        "id": "mismatch_signatory_name",
        "title": "Signatory Name Mismatch Across Documents",
        "category": "Identity Mismatch",
        "severity": "CRITICAL",
        "affected_docs": ["pan_card.pdf", "gst_certificate.pdf", "bank_cheque.pdf"],
        "description": "Signatory name on PAN differs from GST Registration Certificate and Bank Cheque.",
        "expected_flag": "FLAG_SIGNATORY_NAME_MISMATCH",
        "ps_point": 11,
        "score_impact": 25,
        "assertion": "Cross-matching engine must detect identity discrepancy between PAN and GST signatory."
    },
    "mismatch_company_name": {
        "id": "mismatch_company_name",
        "title": "Company Legal Name Mismatch",
        "category": "Identity Mismatch",
        "severity": "HIGH",
        "affected_docs": ["mca_certificate.pdf", "bank_cheque.pdf"],
        "description": "Company legal name differs between Bidder profile, MCA21 certificate, and Bank account.",
        "expected_flag": "FLAG_COMPANY_NAME_DISCREPANCY",
        "ps_point": 11,
        "score_impact": 20,
        "assertion": "Cross-matching engine must flag legal name variation between MCA21 and Bidder profile."
    },
    "mismatch_pan_gstin": {
        "id": "mismatch_pan_gstin",
        "title": "PAN Mismatch inside GSTIN",
        "category": "Identity Mismatch",
        "severity": "CRITICAL",
        "affected_docs": ["pan_card.pdf", "gst_certificate.pdf"],
        "description": "Embedded 10-digit PAN in GSTIN does not match the bidder PAN card number.",
        "expected_flag": "FLAG_GSTIN_PAN_MISMATCH",
        "ps_point": 3,
        "score_impact": 25,
        "assertion": "Verification engine must detect embedded PAN characters (digits 3-12) do not match PAN card."
    },
    "mismatch_bank_account": {
        "id": "mismatch_bank_account",
        "title": "Bank Account Number Mismatch",
        "category": "Financial Discrepancy",
        "severity": "HIGH",
        "affected_docs": ["bank_cheque.pdf"],
        "description": "Account number on cancelled cheque differs from declared bank mandate on portal.",
        "expected_flag": "FLAG_BANK_ACCOUNT_MISMATCH",
        "ps_point": 14,
        "score_impact": 15,
        "assertion": "Verification engine must detect bank account number discrepancy on cancelled cheque."
    },

    # 3. Validity & Expiration Flaws
    "expired_bis_license": {
        "id": "expired_bis_license",
        "title": "Expired BIS Product Certification License",
        "category": "Statutory Validity",
        "severity": "CRITICAL",
        "affected_docs": ["bis_license.pdf"],
        "description": "BIS CM/L License expired on Manakonline portal before tender closing date.",
        "expected_flag": "FLAG_BIS_LICENSE_EXPIRED",
        "ps_point": 10,
        "score_impact": 30,
        "assertion": "OCR & Date validation engine must flag BIS License valid_until date as expired."
    },
    "overdue_gst_returns": {
        "id": "overdue_gst_returns",
        "title": "GST Returns Overdue (>90 Days Pending)",
        "category": "Statutory Validity",
        "severity": "HIGH",
        "affected_docs": ["gst_certificate.pdf"],
        "description": "GST return filing on GSTN portal is overdue by more than 90 days.",
        "expected_flag": "FLAG_GST_RETURNS_OVERDUE",
        "ps_point": 3,
        "score_impact": 25,
        "assertion": "Portal cross-check engine must flag overdue GST return filings on GSTN API."
    },
    "lapsed_epfo_esic": {
        "id": "lapsed_epfo_esic",
        "title": "Unregistered / Lapsed Labour Compliance",
        "category": "Statutory Validity",
        "severity": "MEDIUM",
        "affected_docs": ["epfo_form.pdf", "esic_certificate.pdf"],
        "description": "Manufacturing entity lacks active EPFO / ESIC establishment coverage records.",
        "expected_flag": "FLAG_LABOUR_COMPLIANCE_NON_COMPLIANT",
        "ps_point": 6,
        "score_impact": 15,
        "assertion": "Labour compliance validator must flag missing or unregistered EPFO/ESIC record."
    },
    "active_debarment": {
        "id": "active_debarment",
        "title": "Active Debarment on Central Vigilance Blacklist",
        "category": "Integrity & Debarment",
        "severity": "CRITICAL",
        "affected_docs": [],
        "description": "Bidder is actively debarred for 24 months by Ministry / CPSE for contract default.",
        "expected_flag": "FLAG_DEBARRED_BIDDER",
        "ps_point": 9,
        "score_impact": 40,
        "assertion": "Central Debarment gateway must trigger mandatory disqualification."
    },

    # 4. Tender Threshold & Financial Failures
    "sub_threshold_turnover": {
        "id": "sub_threshold_turnover",
        "title": "Sub-Threshold Annual Turnover",
        "category": "Financial Threshold",
        "severity": "CRITICAL",
        "affected_docs": ["itr_acknowledgement.pdf"],
        "description": "Annual turnover (₹3,20,000) fails mandatory tender minimum (₹5,00,000).",
        "expected_flag": "FLAG_TURNOVER_SUB_THRESHOLD",
        "ps_point": 4,
        "score_impact": 25,
        "assertion": "Financial validator must detect annual turnover below minimum eligibility requirement."
    },
    "sub_threshold_local_content": {
        "id": "sub_threshold_local_content",
        "title": "Sub-Threshold Make in India Content",
        "category": "Regulatory Threshold",
        "severity": "HIGH",
        "affected_docs": ["mii_declaration.pdf"],
        "description": "Local content (28%) fails Class-I Local Supplier requirement (>= 50%).",
        "expected_flag": "FLAG_LOCAL_CONTENT_SUB_THRESHOLD",
        "ps_point": 5,
        "score_impact": 20,
        "assertion": "DPIIT MII validator must flag local content below 50% threshold."
    },
    "insufficient_experience": {
        "id": "insufficient_experience",
        "title": "Inadequate Prior Work Experience",
        "category": "Tender Eligibility",
        "severity": "MEDIUM",
        "affected_docs": [],
        "description": "Similar work experience is only 1 year (required: >= 3 years, not Startup India).",
        "expected_flag": "FLAG_INSUFFICIENT_EXPERIENCE",
        "ps_point": 7,
        "score_impact": 15,
        "assertion": "Experience validator must flag failure to meet 3-year prior experience threshold."
    }
}

# ---------------------------------------------------------------------------
# Predefined Fault Presets (1-Click Selection)
# ---------------------------------------------------------------------------
FAULT_PRESETS = [
    {
        "preset_id": "clean_baseline",
        "name": "100% Compliant Baseline",
        "summary": "Zero defects. All 11 documents present, valid dates, compliant thresholds.",
        "expected_verdict": "RECOMMEND_QUALIFICATION",
        "expected_risk": "LOW",
        "expected_score": 100,
        "fault_keys": []
    },
    {
        "preset_id": "name_mismatch",
        "name": "Signatory Identity Discrepancy",
        "summary": "Signatory name differs between PAN Card and GST Certificate (PS 26100 Planted Case).",
        "expected_verdict": "REQUIRES_MANUAL_SCRUTINY",
        "expected_risk": "MEDIUM",
        "expected_score": 75,
        "fault_keys": ["mismatch_signatory_name"]
    },
    {
        "preset_id": "expired_bis_gst",
        "name": "Expired BIS License & Overdue GST",
        "summary": "BIS CM/L license expired 2 years ago + GST return filing overdue >90 days.",
        "expected_verdict": "REQUIRES_MANUAL_SCRUTINY",
        "expected_risk": "HIGH",
        "expected_score": 45,
        "fault_keys": ["expired_bis_license", "overdue_gst_returns"]
    },
    {
        "preset_id": "missing_oem_mii",
        "name": "Missing Mandatory OEM & MII Declarations",
        "summary": "Withholds OEM Manufacturer Authorization (MAF) and Make in India self-declaration.",
        "expected_verdict": "REQUIRES_MANUAL_SCRUTINY",
        "expected_risk": "HIGH",
        "expected_score": 55,
        "fault_keys": ["omit_oem", "omit_mii"]
    },
    {
        "preset_id": "low_turnover_debarred",
        "name": "Sub-Threshold Turnover & Debarred Entity",
        "summary": "Turnover fails ₹5L minimum + Active 24-month debarment on Central Vigilance portal.",
        "expected_verdict": "RECOMMEND_DISQUALIFICATION",
        "expected_risk": "HIGH",
        "expected_score": 5,
        "fault_keys": ["sub_threshold_turnover", "active_debarment"]
    },
    {
        "preset_id": "severe_multi_flaw",
        "name": "Severe Multi-Failure Nightmare",
        "summary": "5 Injected Flaws: Name Mismatch, Expired BIS, Missing OEM, Overdue GST, Sub-Threshold Local Content.",
        "expected_verdict": "RECOMMEND_DISQUALIFICATION",
        "expected_risk": "HIGH",
        "expected_score": 10,
        "fault_keys": [
            "mismatch_signatory_name",
            "expired_bis_license",
            "omit_oem",
            "overdue_gst_returns",
            "sub_threshold_local_content"
        ]
    }
]

# ---------------------------------------------------------------------------
# Fault Application Engine
# ---------------------------------------------------------------------------
def apply_faults_to_bidder(bidder_dict, selected_fault_keys):
    b = dict(bidder_dict)
    omitted_docs = list(b.get("omitted_documents", []))
    planted_details = []
    selected_set = set(selected_fault_keys or [])

    # 1. Document Omission Faults
    for key in ["omit_bis", "omit_oem", "omit_mii", "omit_bank_cheque", "omit_epfo", "omit_esic", "omit_itr"]:
        if key in selected_set:
            catalog_item = DEFECT_CATALOG[key]
            doc_filename = catalog_item["doc_file"]
            if doc_filename not in omitted_docs:
                omitted_docs.append(doc_filename)
            planted_details.append({
                "defect_id": catalog_item["id"],
                "category": catalog_item["category"],
                "severity": catalog_item["severity"],
                "title": catalog_item["title"],
                "affected_doc": doc_filename,
                "description": catalog_item["description"],
                "expected_flag": catalog_item["expected_flag"],
                "exact_difference": {
                    "document": doc_filename,
                    "status": "OMITTED_FROM_SUBMISSION_BUNDLE",
                    "requirement": f"Mandatory document under PS 26100 Point {catalog_item["ps_point"]}"
                },
                "assertion": catalog_item["assertion"]
            })

    # 2. Identity & Cross-Document Mismatches
    if "mismatch_signatory_name" in selected_set:
        b["signatory_name"] = "Mr Claude Fernandes"
        b["gst_signatory_name"] = "Sir Claude Fernandes"
        b["cheque_signatory_name"] = "Claude F Fernandes"
        b["udyam_signatory_name"] = "Sir Claude Fernandes"
        planted_details.append({
            "defect_id": "mismatch_signatory_name",
            "category": "Identity Mismatch",
            "severity": "CRITICAL",
            "title": "Signatory Name Mismatch Across Documents",
            "affected_docs": ["pan_card.pdf", "gst_certificate.pdf", "bank_cheque.pdf"],
            "expected_flag": "FLAG_SIGNATORY_NAME_MISMATCH",
            "exact_difference": {
                "pan_card": "Mr Claude Fernandes",
                "gst_certificate": "Sir Claude Fernandes",
                "bank_cheque": "Claude F Fernandes"
            },
            "assertion": "OCR and cross-check engine must detect name disparity between PAN and GST."
        })

    if "mismatch_company_name" in selected_set:
        comp = b.get("name", "Apex Petro-Industrial Supplies Pvt Ltd")
        b["mca_company_name"] = comp.replace("Pvt Ltd", "Limited").replace("LLP", "Private Limited")
        b["cheque_account_name"] = comp.replace("Pvt Ltd", "Petro Supplies Ltd")
        planted_details.append({
            "defect_id": "mismatch_company_name",
            "category": "Identity Mismatch",
            "severity": "HIGH",
            "title": "Company Legal Name Discrepancy",
            "affected_docs": ["mca_certificate.pdf", "bank_cheque.pdf"],
            "expected_flag": "FLAG_COMPANY_NAME_DISCREPANCY",
            "exact_difference": {
                "bidder_declared": comp,
                "mca_certificate": b["mca_company_name"],
                "bank_cheque": b["cheque_account_name"]
            },
            "assertion": "Verification engine must detect legal name mismatch between Bidder and MCA21/Cheque."
        })

    if "mismatch_pan_gstin" in selected_set:
        orig_pan = b.get("pan", "ABCDE1234F")
        fake_embedded_pan = f"XYZAB{random.randint(1000, 9999)}Q"
        b["gstin"] = f"27{fake_embedded_pan}1Z5"
        planted_details.append({
            "defect_id": "mismatch_pan_gstin",
            "category": "Identity Mismatch",
            "severity": "CRITICAL",
            "title": "PAN Mismatch Embedded in GSTIN",
            "affected_docs": ["pan_card.pdf", "gst_certificate.pdf"],
            "expected_flag": "FLAG_GSTIN_PAN_MISMATCH",
            "exact_difference": {
                "pan_card_pan": orig_pan,
                "gstin_embedded_pan": fake_embedded_pan,
                "gstin_full": b["gstin"]
            },
            "assertion": "Engine must detect characters 3-12 of GSTIN do not match PAN card."
        })

    if "mismatch_bank_account" in selected_set:
        declared_acc = b.get("bank_account_no", "382910482910")
        diff_acc = f"99{declared_acc[2:]}"
        b["cheque_account_no"] = diff_acc
        planted_details.append({
            "defect_id": "mismatch_bank_account",
            "category": "Financial Discrepancy",
            "severity": "HIGH",
            "title": "Bank Account Number Discrepancy",
            "affected_docs": ["bank_cheque.pdf"],
            "expected_flag": "FLAG_BANK_ACCOUNT_MISMATCH",
            "exact_difference": {
                "declared_portal_account": declared_acc,
                "printed_cheque_account": diff_acc
            },
            "assertion": "Cheque verification engine must flag account number mismatch with bank mandate."
        })

    # 3. Validity & Expiration Flaws
    if "expired_bis_license" in selected_set:
        b["bis_is_expired"] = True
        b["bis_valid_until"] = "14/03/2024"
        b["bis_endorsement_no"] = "Endorsement No. 3 Dated 15-Mar-2022 (Expired)"
        planted_details.append({
            "defect_id": "expired_bis_license",
            "category": "Statutory Validity",
            "severity": "CRITICAL",
            "title": "Expired BIS Product Certification License",
            "affected_docs": ["bis_license.pdf"],
            "expected_flag": "FLAG_BIS_LICENSE_EXPIRED",
            "exact_difference": {
                "valid_until": "14/03/2024",
                "tender_closing_date": "2026-09-30",
                "status": "EXPIRED"
            },
            "assertion": "Date validation engine must identify BIS License expiry prior to tender closing."
        })

    if "overdue_gst_returns" in selected_set:
        b["gst_returns_filed_upto"] = "Overdue (>90 Days Pending)"
        b["gst_status"] = "Suspended / Overdue"
        planted_details.append({
            "defect_id": "overdue_gst_returns",
            "category": "Statutory Validity",
            "severity": "HIGH",
            "title": "GST Returns Overdue (>90 Days Pending)",
            "affected_docs": ["gst_certificate.pdf"],
            "expected_flag": "FLAG_GST_RETURNS_OVERDUE",
            "exact_difference": {
                "gst_returns_filed_upto": "Overdue (>90 Days Pending)",
                "required_status": "Current Month Up-to-Date"
            },
            "assertion": "GST portal cross-check must flag overdue returns pending >90 days."
        })

    if "lapsed_epfo_esic" in selected_set:
        b["epfo_registered"] = False
        b["esic_registered"] = False
        planted_details.append({
            "defect_id": "lapsed_epfo_esic",
            "category": "Statutory Validity",
            "severity": "MEDIUM",
            "title": "Unregistered / Lapsed Labour Compliance",
            "affected_docs": ["epfo_form.pdf", "esic_certificate.pdf"],
            "expected_flag": "FLAG_LABOUR_COMPLIANCE_NON_COMPLIANT",
            "exact_difference": {
                "epfo_status": "UNREGISTERED",
                "esic_status": "UNREGISTERED"
            },
            "assertion": "Labour statutory validator must detect lack of mandatory EPFO/ESIC coverage."
        })

    if "active_debarment" in selected_set:
        b["is_debarred"] = True
        b["blacklisted"] = True
        b["blacklist_authority"] = "Ministry of Petroleum & Natural Gas / CPCL Vigilance"
        b["debarment_reason"] = "Active 24-month debarment for contractual non-performance"
        planted_details.append({
            "defect_id": "active_debarment",
            "category": "Integrity & Debarment",
            "severity": "CRITICAL",
            "title": "Active Debarment on Central Vigilance Blacklist",
            "affected_docs": [],
            "expected_flag": "FLAG_DEBARRED_BIDDER",
            "exact_difference": {
                "debarment_status": "ACTIVE_24_MONTH_DEBARMENT",
                "authority": b["blacklist_authority"],
                "reason": b["debarment_reason"]
            },
            "assertion": "Central Debarment gateway must trigger mandatory disqualification."
        })

    # 4. Tender Threshold & Financial Failures
    decl = b.get("declared_attributes", {})
    if "sub_threshold_turnover" in selected_set:
        decl["annual_turnover_inr"] = 320000
        b["itr_gti"] = "3,20,000"
        planted_details.append({
            "defect_id": "sub_threshold_turnover",
            "category": "Financial Threshold",
            "severity": "CRITICAL",
            "title": "Sub-Threshold Annual Turnover",
            "affected_docs": ["itr_acknowledgement.pdf"],
            "expected_flag": "FLAG_TURNOVER_SUB_THRESHOLD",
            "exact_difference": {
                "actual_turnover_inr": 320000,
                "required_turnover_inr": 500000,
                "shortfall": -180000
            },
            "assertion": "Tender criteria validator must flag turnover shortfall of ₹1,80,000."
        })

    if "sub_threshold_local_content" in selected_set:
        decl["local_content_percent_claimed"] = 28
        planted_details.append({
            "defect_id": "sub_threshold_local_content",
            "category": "Regulatory Threshold",
            "severity": "HIGH",
            "title": "Sub-Threshold Make in India Content",
            "affected_docs": ["mii_declaration.pdf"],
            "expected_flag": "FLAG_LOCAL_CONTENT_SUB_THRESHOLD",
            "exact_difference": {
                "actual_local_content": 28,
                "required_class_i_minimum": 50,
                "shortfall_percent": -22
            },
            "assertion": "DPIIT MII validator must flag failure to meet Class-I 50% threshold."
        })

    if "insufficient_experience" in selected_set:
        decl["similar_work_experience_years"] = 1
        decl["is_startup_india"] = False
        planted_details.append({
            "defect_id": "insufficient_experience",
            "category": "Tender Eligibility",
            "severity": "MEDIUM",
            "title": "Inadequate Prior Work Experience",
            "affected_docs": [],
            "expected_flag": "FLAG_INSUFFICIENT_EXPERIENCE",
            "exact_difference": {
                "actual_experience_years": 1,
                "required_years": 3,
                "startup_exemption_applied": False
            },
            "assertion": "Tender criteria validator must flag inadequate past experience."
        })

    b["declared_attributes"] = decl
    b["omitted_documents"] = omitted_docs
    b["planted_defects_catalog"] = planted_details
    b["planted_fault_keys"] = list(selected_set)

    if planted_details:
        b["profile_summary"] = f"Planted Test Case: {len(planted_details)} Injected Defect(s)"
        b["planted_issues"] = [f"{d.get("title", "")}: {d.get("description", d.get("assertion", ""))}" for d in planted_details]
    else:
        b["profile_summary"] = "100% Fully Compliant MSME (Baseline Clean Ground Truth)"
        b["planted_issues"] = []

    return b

# ---------------------------------------------------------------------------
# Ground Truth Test Oracle Builder
# ---------------------------------------------------------------------------
def build_test_oracle(bidder, tender, eval_result):
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    planted = bidder.get("planted_defects_catalog", [])
    omitted = bidder.get("omitted_documents", [])

    oracle_matrix = {}
    for chk in eval_result.get("statutory_verification_matrix", []):
        pt_key = f"point_{chk["ps_point"]}_{chk["category"].lower().replace(" ", "_")}"
        oracle_matrix[pt_key] = {
            "ps_point": chk["ps_point"],
            "category": chk["category"],
            "expected_status": chk["status"],
            "rule": chk["rule"],
            "actual_ground_truth": chk["actual"]
        }

    all_standard_docs = [
        "pan_card.pdf",
        "gst_certificate.pdf",
        "udyam_certificate.pdf",
        "bis_license.pdf",
        "esic_certificate.pdf",
        "epfo_form.pdf",
        "bank_cheque.pdf",
        "itr_acknowledgement.pdf",
        "mii_declaration.pdf",
        "oem_authorization.pdf",
        "mca_certificate.pdf"
    ]
    included_docs = [doc for doc in all_standard_docs if doc not in omitted]

    test_oracle = {
        "schema_version": "complygem-test-oracle-v2.0",
        "test_case_id": f"TC-{bidder["bidder_id"]}",
        "bidder_id": bidder["bidder_id"],
        "company_name": bidder["name"],
        "tender_id": tender.get("tender_id", "GEM/2026/CPCL/00871"),
        "generated_at": now_str,
        "purpose": "Ground Truth Benchmark Oracle for Automated Testing of GeM Verification AI & OCR Pipeline",
        "expected_ai_decision": {
            "action": eval_result.get("ai_recommendation", {}).get("action", "RECOMMEND_QUALIFICATION"),
            "compliance_score": eval_result.get("compliance_score", 100),
            "risk_level": eval_result.get("risk_level", "LOW"),
            "is_clean_case": len(planted) == 0
        },
        "total_defects_planted": len(planted),
        "planted_defects": planted,
        "submission_manifest": {
            "total_documents_expected": len(all_standard_docs),
            "documents_physically_included": included_docs,
            "documents_deliberately_omitted": omitted,
            "omission_count": len(omitted)
        },
        "statutory_matrix_oracle": oracle_matrix,
        "test_runner_guidance": {
            "assertion_mode": "STRICT_EQUALS",
            "instruction": "Run your OCR and compliance pipeline on the documents in this folder. Compare your extracted flags and recommendation with expected_ai_decision and planted_defects.",
            "pass_criteria": "Your pipeline PASSES this test case if: (1) All omitted documents are flagged as missing, (2) All planted discrepancies trigger their expected_flag, and (3) The AI recommendation matches expected_ai_decision.action."
        }
    }
    return test_oracle
