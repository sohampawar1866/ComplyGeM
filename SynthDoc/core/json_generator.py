"""
JSON Dataset Generator for ComplyGeM
-----------------------------------
Produces the 3 exact JSON formats requested for the SIH AI Verification Engine:
1. Raw OCR extracted data per document with confidence scores
2. Tender data parsed into operator-based eligibility criteria
3. Portal API responses in a unified envelope keyed by source (GSTN, UDYAM, etc.)
"""

import json
from datetime import datetime, timezone

def generate_raw_ocr_json(b):
    """
    Generates Format 1: Raw Bidder data per document from OCR
    with extracted fields and confidence scores.
    """
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    
    docs = [
        {
            "doc_type": "PAN_CARD",
            "source_file": "pan_card.pdf",
            "image_files": ["pan_card.jpg"],
            "ocr_confidence": 0.95,
            "extracted_fields": {
                "name": b["signatory_name"],
                "father_name": b.get("father_name", "Vasant Deshmukh"),
                "pan_number": b["pan"],
                "date_of_birth": b.get("dob", "14/08/1979"),
                "entity_type": b["constitution"]
            }
        },
        {
            "doc_type": "GST_CERTIFICATE",
            "source_file": "gst_certificate.pdf",
            "image_files": ["gst_certificate.jpg"],
            "ocr_confidence": 0.91,
            "extracted_fields": {
                "legal_name": b.get("gst_signatory_name", b["name"]),
                "trade_name": b.get("trade_name", b["name"]),
                "gstin": b["gstin"],
                "registration_date": b["gst_issue_date"],
                "constitution_of_business": b["constitution"],
                "principal_address": f"{b.get('door_no', 'Plot 14')}, {b['city']}, {b['state']} {b['pincode']}",
                "status": b["gst_status"]
            }
        },
        {
            "doc_type": "UDYAM_CERTIFICATE",
            "source_file": "udyam_certificate.pdf",
            "image_files": ["udyam_certificate_page_1.jpg", "udyam_certificate_page_2.jpg"],
            "ocr_confidence": 0.96,
            "extracted_fields": {
                "udyam_number": b["udyam_no"],
                "enterprise_name": b.get("udyam_signatory_name", b["name"]) if "Claud" in b.get("udyam_signatory_name", "") else b["name"],
                "enterprise_type": b["udyam_type"],
                "major_activity": b["activity"],
                "date_of_incorporation": b["incorporation_date"],
                "date_of_udyam_registration": b["udyam_reg_date"],
                "nic_code": b.get("nic_5_digit", "25999")
            }
        },
        {
            "doc_type": "BIS_LICENSE",
            "source_file": "bis_license.pdf",
            "image_files": ["bis_license.jpg"],
            "ocr_confidence": 0.92,
            "extracted_fields": {
                "cml_number": b.get("bis_cml_no", "CM/L-XX001XX610"),
                "licensee_name": b["name"],
                "standard_number": b.get("bis_standard", "IS 15392 : 2003"),
                "product_name": b.get("bis_product", "ALUMINIUM AND ALLOY FOIL"),
                "endorsement_number": b.get("bis_endorsement_no", "Endorsement No. 3"),
                "valid_until": b.get("bis_valid_until", "29/06/2023"),
                "is_expired": b.get("bis_is_expired", False)
            }
        },
        {
            "doc_type": "ESIC_TIC",
            "source_file": "esic_certificate.pdf",
            "image_files": ["esic_certificate.jpg"],
            "ocr_confidence": 0.91,
            "extracted_fields": {
                "insurance_number": b.get("esic_ip_number", "5209363347"),
                "insured_person": b.get("esic_ip_name", b["signatory_name"]),
                "employer_code": b.get("esic_employer_code", "52000170240000911"),
                "employer_name": b["name"],
                "registration_date": b.get("esic_reg_date", b["incorporation_date"])
            }
        },
        {
            "doc_type": "EPFO_STATEMENT",
            "source_file": "epfo_form.pdf",
            "image_files": ["epfo_form.jpg"],
            "ocr_confidence": 0.90,
            "extracted_fields": {
                "uan": b.get("epfo_uan", "100982341209"),
                "member_name": b["signatory_name"],
                "epf_code": b.get("epfo_code", "MH/NGP/0098234"),
                "pan": b["pan"],
                "establishment_name": b["name"]
            }
        },
        {
            "doc_type": "BANK_CHEQUE",
            "source_file": "bank_cheque.pdf",
            "image_files": ["bank_cheque.jpg"],
            "ocr_confidence": 0.94,
            "extracted_fields": {
                "bank_name": b.get("bank_name", "State Bank of India"),
                "account_number": b.get("bank_account_no", "392019482710"),
                "ifsc_code": b.get("bank_ifsc", "SBIN0004123"),
                "account_holder": b["name"],
                "micr_code": b.get("micr_code", "440002015")
            }
        },
        {
            "doc_type": "ITR_ACKNOWLEDGEMENT",
            "source_file": "itr_acknowledgement.pdf",
            "image_files": ["itr_acknowledgement.jpg"],
            "ocr_confidence": 0.95,
            "extracted_fields": {
                "pan": b["pan"],
                "assessee_name": b["name"],
                "assessment_year": b.get("itr_ay", "2025-26"),
                "acknowledgement_number": b.get("itr_ack_no", "987654321012345"),
                "filing_date": b.get("itr_filing_date", "15/06/2025"),
                "gross_total_income_inr": b.get("declared_attributes", {}).get("annual_turnover_inr", 18420000),
                "tax_paid_inr": b.get("itr_tax_paid", "34,10,500")
            }
        },
        {
            "doc_type": "MII_LOCAL_CONTENT_DECLARATION",
            "source_file": "mii_declaration.pdf",
            "image_files": ["mii_declaration.jpg"],
            "ocr_confidence": 0.94,
            "extracted_fields": {
                "bidder_name": b["name"],
                "tender_reference": "GEM/2026/CPCL/00871",
                "local_content_percent": b.get("declared_attributes", {}).get("local_content_percent_claimed", 75),
                "supplier_class": "Class-I Local Supplier" if b.get("declared_attributes", {}).get("local_content_percent_claimed", 75) >= 50 else "Class-II Local Supplier",
                "manufacturing_location": f"{b.get('door_no','Plot 14')}, {b['city']}, {b['state']}",
                "signatory": b["signatory_name"]
            }
        },
        {
            "doc_type": "OEM_AUTHORIZATION",
            "source_file": "oem_authorization.pdf",
            "image_files": ["oem_authorization.jpg"],
            "ocr_confidence": 0.93,
            "extracted_fields": {
                "oem_name": "BHARAT HEAVY ENGINEERING CORP (OEM DIVISION)",
                "authorized_partner": b["name"],
                "tender_reference": "GEM/2026/CPCL/00871",
                "authorization_code": "BHEC-MAF-2026-0982",
                "warranty_support_months": 24,
                "valid_until": "2026-12-31"
            }
        },
        {
            "doc_type": "MCA_CERTIFICATE_OF_INCORPORATION",
            "source_file": "mca_certificate.pdf",
            "image_files": ["mca_certificate.jpg"],
            "ocr_confidence": 0.96,
            "extracted_fields": {
                "company_name": b["name"],
                "cin": b.get("cin", "U28112MH2018PTC304123"),
                "date_of_incorporation": b["incorporation_date"],
                "roc_jurisdiction": f"ROC - {b.get('district', 'Mumbai')}",
                "pan": b["pan"]
            }
        }
    ]
    
    omitted = b.get("omitted_documents", [])
    if omitted:
        docs = [d for d in docs if d["source_file"] not in omitted]
    
    return {
        "bidder_id": b["bidder_id"],
        "company_name": b["name"],
        "documents": docs,
        "declared_attributes": b.get("declared_attributes", {
            "is_msme": True,
            "is_startup_india": False,
            "annual_turnover_inr": 1200000,
            "local_content_percent_claimed": 62
        })
    }


def generate_portal_api_responses_json(b):
    """
    Generates Format 3: Portal API responses (one common envelope per portal, keyed by source)
    Simulates real-time govt portal cross-checks (GSTN, UDYAM, ITD, BIS, EPFO, ESIC, DEBARMENT).
    """
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    
    # GSTN portal response
    gst_status = "success"
    gst_return_status = "regular"
    if "Overdue" in b.get("gst_returns_filed_upto", ""):
        gst_return_status = "3_months_overdue"
        
    gstn_resp = {
        "status": gst_status,
        "retrieved_at": now_str,
        "data": {
            "legal_name": b["name"].upper(),
            "trade_name": b.get("trade_name", b["name"]).upper(),
            "gstin": b["gstin"],
            "status": "ACTIVE",
            "return_filing_status": gst_return_status,
            "last_return_filed": b.get("last_return_filed", "2026-08-20"),
            "taxpayer_type": "Regular"
        }
    }
    
    # UDYAM portal response
    if b.get("udyam_no"):
        udyam_resp = {
            "status": "success",
            "retrieved_at": now_str,
            "data": {
                "udyam_number": b["udyam_no"],
                "enterprise_name": b["name"].upper(),
                "enterprise_type": b["udyam_type"],
                "major_activity": b["activity"],
                "status": "ACTIVE",
                "registration_date": b["udyam_reg_date"]
            }
        }
    else:
        udyam_resp = {
            "status": "not_found",
            "retrieved_at": now_str,
            "data": None
        }
        
    # Income Tax Department (PAN)
    itd_resp = {
        "status": "success",
        "retrieved_at": now_str,
        "data": {
            "pan": b["pan"],
            "name": b["signatory_name"].upper(),
            "entity_name": b["name"].upper(),
            "pan_status": "VALID_AND_ACTIVE",
            "aadhaar_seeded": True,
            "category": "Company" if "Company" in b["constitution"] else "Individual"
        }
    }
    
    # BIS portal response
    if b.get("bis_cml_no") and b.get("bis_cml_no") != "N/A":
        is_exp = b.get("bis_is_expired", False)
        bis_resp = {
            "status": "success",
            "retrieved_at": now_str,
            "data": {
                "cml_number": b["bis_cml_no"],
                "licensee_name": b["name"].upper(),
                "standard": b.get("bis_standard", "IS 15392 : 2003"),
                "product": b.get("bis_product", "ALUMINIUM FOIL"),
                "license_status": "EXPIRED" if is_exp else "OPERATIVE",
                "valid_upto": b.get("bis_valid_until", "2027-06-29"),
                "is_expired": is_exp
            }
        }
    else:
        bis_resp = {
            "status": "not_applicable",
            "retrieved_at": now_str,
            "data": None
        }
        
    # EPFO portal response
    if b.get("epfo_registered", False):
        epfo_resp = {
            "status": "success",
            "retrieved_at": now_str,
            "data": {
                "establishment_id": b.get("epfo_code", "MH/NGP/0098234"),
                "establishment_name": b["name"].upper(),
                "status": "ACTIVE",
                "coverage_date": b.get("epfo_coverage_date", "01/01/2020")
            }
        }
    else:
        epfo_resp = {
            "status": "not_found",
            "retrieved_at": now_str,
            "data": None
        }
        
    # ESIC portal response
    if b.get("esic_registered", False):
        esic_resp = {
            "status": "success",
            "retrieved_at": now_str,
            "data": {
                "employer_code": b.get("esic_employer_code", "52000170240000911"),
                "employer_name": b["name"].upper(),
                "status": "ACTIVE"
            }
        }
    else:
        esic_resp = {
            "status": "not_found",
            "retrieved_at": now_str,
            "data": None
        }
        
    # Central Public Procurement Vigilance / Debarment
    if b.get("blacklisted", False):
        debar_resp = {
            "status": "flagged_debarred",
            "retrieved_at": now_str,
            "data": {
                "is_debarred": True,
                "debarment_authority": b.get("blacklist_authority", "State PWD & Vigilance"),
                "debarment_period": b.get("blacklist_period", "Active 24 Months"),
                "risk_level": "CRITICAL"
            }
        }
    else:
        debar_resp = {
            "status": "clear",
            "retrieved_at": now_str,
            "data": {
                "is_debarred": False,
                "blacklist_records_found": 0,
                "risk_level": "NONE"
            }
        }
        
    # MCA21 Corporate Master Data
    if b.get("cin") and not b.get("cin").startswith("N/A"):
        mca_resp = {
            "status": "success",
            "retrieved_at": now_str,
            "data": {
                "cin": b["cin"],
                "company_name": b["name"].upper(),
                "roc": f"ROC - {b.get('district', 'Mumbai')}",
                "company_status": "ACTIVE",
                "authorized_capital_inr": 50000000,
                "paid_up_capital_inr": 20000000,
                "directors": [
                    {"name": b["signatory_name"].upper(), "din_pan": b.get("director_pan", b["pan"]), "status": "ACTIVE"}
                ]
            }
        }
    else:
        mca_resp = {
            "status": "not_applicable",
            "retrieved_at": now_str,
            "data": {"note": "Proprietorship / Unincorporated Entity"}
        }

    # DigiLocker Verified Document Pool
    digilocker_resp = {
        "status": "success",
        "retrieved_at": now_str,
        "data": {
            "digilocker_id": f"DL-{b['pan']}-2026",
            "aadhaar_linked": True,
            "verified_credentials": [
                {"doc_type": "PAN_VERIFIED", "uri": f"in.gov.pan-{b['pan']}", "issuer": "Income Tax Department", "verified": True},
                {"doc_type": "UDYAM_VERIFIED", "uri": f"in.gov.udyam-{b.get('udyam_no','NA')}", "issuer": "Ministry of MSME", "verified": True},
                {"doc_type": "GST_VERIFIED", "uri": f"in.gov.gst-{b['gstin']}", "issuer": "GSTN", "verified": True}
            ],
            "tamper_check": "PASSED_CRYPTOGRAPHICALLY_SIGNED"
        }
    }

    # Make in India (DPIIT) Portal
    decl = b.get("declared_attributes", {})
    lc_percent = decl.get("local_content_percent_claimed", 75)
    mii_resp = {
        "status": "success",
        "retrieved_at": now_str,
        "data": {
            "local_content_percentage": lc_percent,
            "supplier_category": "Class-I Local Supplier" if lc_percent >= 50 else "Class-II Local Supplier",
            "dpiit_guideline_compliance": "COMPLIANT" if lc_percent >= 50 else "BELOW_MANDATORY_THRESHOLD",
            "self_declaration_authenticated": True
        }
    }

    # OEM Authorization Portal Cross-Check
    oem_resp = {
        "status": "success",
        "retrieved_at": now_str,
        "data": {
            "oem_name": "BHARAT HEAVY ENGINEERING CORP",
            "maf_code": "BHEC-MAF-2026-0982",
            "authorized_partner": b["name"].upper(),
            "tender_id": "GEM/2026/CPCL/00871",
            "authorization_status": "CONFIRMED_VALID",
            "warranty_commitment_verified": True
        }
    }

    return {
        "GSTN": gstn_resp,
        "UDYAM": udyam_resp,
        "INCOME_TAX": itd_resp,
        "BIS": bis_resp,
        "EPFO": epfo_resp,
        "ESIC": esic_resp,
        "MCA21": mca_resp,
        "DIGILOCKER": digilocker_resp,
        "MAKE_IN_INDIA": mii_resp,
        "OEM_PORTAL": oem_resp,
        "DEBARMENT_VIGILANCE": debar_resp
    }
