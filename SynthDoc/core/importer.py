"""
ComplyGeM - Dynamic Bidder Importer & Generator
-----------------------------------------------
Enables adding custom bidder personas via:
1. Direct CSV file upload / text paste
2. Interactive Web Form Modal (popup)
3. Sample CSV template download

Normalizes input, executes all 11 statutory document generators (PDF & JPG),
computes 14-point compliance evaluation, and outputs standard JSON formats.
"""

import os
import csv
import io
import json
import random
from datetime import date, timedelta

from config.personas import DEFAULT_TENDERS
from generate import generate_single_bidder
from core.fault_injector import apply_faults_to_bidder, DEFECT_CATALOG, FAULT_PRESETS

def d_rel(days):
    return (date.today() + timedelta(days=days)).strftime("%d/%m/%Y")

def iso_rel(days):
    return (date.today() + timedelta(days=days)).strftime("%Y-%m-%d")

SAMPLE_CSV_HEADERS = [
    "bidder_id",
    "name",
    "trade_name",
    "constitution",
    "signatory_name",
    "signatory_title",
    "pan",
    "gstin",
    "udyam_no",
    "udyam_type",
    "annual_turnover_inr",
    "local_content_percent",
    "similar_work_experience_years",
    "is_msme",
    "is_startup_india",
    "is_debarred",
    "bis_cml_no",
    "bis_is_expired",
    "gst_status",
    "gst_returns_filed_upto",
    "bank_name",
    "bank_account_no",
    "bank_ifsc",
    "city",
    "state",
    "pincode",
    "profile_summary"
]

def get_sample_csv_text():
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(SAMPLE_CSV_HEADERS)
    
    # Sample Row 1: Fully Compliant MSME
    writer.writerow([
        "BID-2026-00601",
        "Kaveri Precision Valves & Flanges Pvt Ltd",
        "Kaveri Precision Valves",
        "Private Limited Company",
        "Anil Kumar Sharma",
        "Director",
        "ABCKS6789K",
        "27ABCKS6789K1Z4",
        "UDYAM-MH-33-0078129",
        "Small",
        "24500000",
        "76",
        "5",
        "True",
        "False",
        "False",
        "CM/L-8200194820",
        "False",
        "Regular - Active",
        "Current Month",
        "State Bank of India",
        "382910482910",
        "SBIN0004123",
        "Nagpur",
        "MAHARASHTRA",
        "440016",
        "Class-I Make in India MSME Supplier for High-Pressure Flanges"
    ])
    
    # Sample Row 2: Expired BIS License & Debarred Entity
    writer.writerow([
        "BID-2026-00602",
        "Hindustan Alloy Tubes & Fittings LLP",
        "Hindustan Alloy",
        "Limited Liability Partnership",
        "Sunil Verma",
        "Designated Partner",
        "AAEFH4412M",
        "27AAEFH4412M1Z2",
        "UDYAM-MH-33-0091244",
        "Micro",
        "3200000",
        "42",
        "2",
        "True",
        "False",
        "True",
        "CM/L-9100234120",
        "True",
        "Regular - Active",
        "Overdue (>90 Days Pending)",
        "HDFC Bank",
        "50200019284102",
        "HDFC0000123",
        "Pune",
        "MAHARASHTRA",
        "411018",
        "High-Risk Test Case: Debarred by CPSE & Expired BIS Certificate"
    ])
    
    # Sample Row 3: Startup India Exemption Case
    writer.writerow([
        "BID-2026-00603",
        "AeroPetro Dynamic Solutions LLP",
        "AeroPetro Solutions",
        "Limited Liability Partnership",
        "Neha Kulkarni",
        "Partner",
        "AABCK9921D",
        "27AABCK9921D1Z8",
        "UDYAM-MH-33-0099412",
        "Micro",
        "450000",
        "68",
        "1",
        "True",
        "True",
        "False",
        "CM/L-6600123419",
        "False",
        "Regular - Active",
        "Current Month",
        "ICICI Bank",
        "001205019284",
        "ICIC0000012",
        "Mumbai",
        "MAHARASHTRA",
        "400051",
        "DPIIT Recognized Startup (Eligible for Prior Turnover Exemption)"
    ])
    
    return output.getvalue()

def parse_bool(val, default=False):
    if isinstance(val, bool):
        return val
    s = str(val).strip().lower()
    if s in ["true", "1", "yes", "y"]:
        return True
    if s in ["false", "0", "no", "n"]:
        return False
    return default

def parse_int(val, default=0):
    try:
        cleaned = str(val).replace(",", "").replace("₹", "").strip()
        return int(float(cleaned))
    except Exception:
        return default

def normalize_bidder_dict(raw, index=0):
    """
    Converts a raw dictionary (from CSV or Web Form) into a complete,
    standardized bidder persona dictionary compatible with all 11 PDF generators.
    """
    bidder_id = str(raw.get("bidder_id") or "").strip()
    if not bidder_id:
        bidder_id = f"BID-2026-{random.randint(60000, 99999)}"
        
    company_name = str(raw.get("name") or raw.get("company_name") or "").strip()
    if not company_name:
        company_name = f"Procurement Vendor {bidder_id}"
        
    trade_name = str(raw.get("trade_name") or "").strip()
    if not trade_name:
        trade_name = company_name.replace("Pvt Ltd", "").replace("LLP", "").strip()
        
    constitution = str(raw.get("constitution") or "Private Limited Company").strip()
    signatory_name = str(raw.get("signatory_name") or raw.get("owner_name") or raw.get("owner") or "Rajesh Deshmukh").strip()
    signatory_title = str(raw.get("signatory_title") or ("Managing Director" if "Limited" in constitution else "Proprietor")).strip()
    sig_parts = signatory_name.split()
    father_name = str(raw.get("father_name") or (f"Vasant {sig_parts[-1]}" if sig_parts else "Vasant Deshmukh")).strip()
    
    pan = str(raw.get("pan") or "").strip().upper()
    if len(pan) != 10:
        pan = f"ABCDE{random.randint(1000, 9999)}F"
        
    gstin = str(raw.get("gstin") or "").strip().upper()
    if len(gstin) != 15:
        gstin = f"27{pan}1Z{random.randint(1, 9)}"
        
    city = str(raw.get("city") or "Nagpur").strip()
    state = str(raw.get("state") or "MAHARASHTRA").strip().upper()
    pincode = str(raw.get("pincode") or "440016").strip()
    
    # Financials & MII
    annual_turnover_inr = parse_int(raw.get("annual_turnover_inr"), 12500000)
    local_content_percent = parse_int(raw.get("local_content_percent") or raw.get("local_content_percent_claimed"), 75)
    similar_exp = parse_int(raw.get("similar_work_experience_years"), 4)
    
    is_msme = parse_bool(raw.get("is_msme"), True)
    is_startup = parse_bool(raw.get("is_startup_india"), False)
    is_debarred = parse_bool(raw.get("is_debarred"), False)
    
    # BIS
    bis_is_expired = parse_bool(raw.get("bis_is_expired"), False)
    bis_cml_no = str(raw.get("bis_cml_no") or f"CM/L-78{random.randint(100000, 999999)}").strip()
    
    # GST
    gst_status = str(raw.get("gst_status") or "Regular - Active").strip()
    gst_returns_filed = str(raw.get("gst_returns_filed_upto") or "Current Month").strip()
    
    # Banking
    bank_name = str(raw.get("bank_name") or "State Bank of India").strip()
    bank_account_no = str(raw.get("bank_account_no") or str(random.randint(300000000000, 399999999999))).strip()
    bank_ifsc = str(raw.get("bank_ifsc") or "SBIN0004123").strip().upper()
    
    # Udyam
    udyam_no = str(raw.get("udyam_no") or "").strip()
    if not udyam_no and is_msme:
        udyam_no = f"UDYAM-MH-33-00{random.randint(10000, 99999)}"
    udyam_type = str(raw.get("udyam_type") or "Small").strip()
    
    # Profile summary
    profile_summary = str(raw.get("profile_summary") or "").strip()
    if not profile_summary:
        if is_debarred:
            profile_summary = "Flagged: Debarred Entity by Central Public Procurement Database"
        elif bis_is_expired:
            profile_summary = "High Risk: Expired BIS Product Certification"
        elif "Overdue" in gst_returns_filed:
            profile_summary = "Flagged: GST Returns Overdue >90 Days"
        elif is_startup:
            profile_summary = "DPIIT Recognized Startup (Eligible for Prior Turnover Exemption)"
        else:
            profile_summary = f"Custom Bidder: {udyam_type} MSME Supplier with {local_content_percent}% Local Content"

    planted_issues = []
    if is_debarred:
        planted_issues.append("Active 24-month debarment found on Central Debarment Portal (CPSE Blacklist)")
    if bis_is_expired:
        planted_issues.append(f"BIS CM/L License {bis_cml_no} expired on Manakonline portal")
    if "Overdue" in gst_returns_filed:
        planted_issues.append("GST return filing is overdue by >90 days on GSTN portal")
    if annual_turnover_inr < 500000 and not is_startup:
        planted_issues.append(f"Annual Turnover (₹{annual_turnover_inr:,}) is below mandatory tender threshold (₹5,00,000)")
    if local_content_percent < 50:
        planted_issues.append(f"Make in India local content ({local_content_percent}%) does not meet Class-I threshold (>=50%)")

    # Full persona object
    bidder = {
        "bidder_id": bidder_id,
        "name": company_name,
        "trade_name": trade_name,
        "constitution": constitution,
        "profile_summary": profile_summary,
        "expected_risk": "HIGH" if planted_issues else "LOW",
        "expected_score": 100 if not planted_issues else max(10, 100 - (len(planted_issues) * 35)),
        
        # Signatory
        "signatory_name": signatory_name,
        "owner_name": signatory_name,
        "signatory_title": signatory_title,
        "father_name": father_name,
        "dob": "14/08/1982",
        "gender": "M",
        "marital_status": "Married",
        "director_pan": f"ABCPD{random.randint(1000, 9999)}R",
        
        # Corporate
        "pan": pan,
        "gstin": gstin,
        "cin": f"U28112MH2019PTC{random.randint(300000, 399999)}",
        "incorporation_date": d_rel(-1900),
        "commencement_date": d_rel(-1850),
        "iso_incorporation": iso_rel(-1900),
        
        # Address
        "door_no": f"Plot {random.randint(10, 99)}",
        "premises": "Industrial Growth Centre",
        "village_town": city,
        "city": city,
        "state": state,
        "district": city.upper(),
        "pincode": pincode,
        "mobile": f"98{random.randint(10000000, 99999999)}",
        "email": f"compliance@{trade_name.lower().replace(' ', '')}.com",
        "address_lines": [f"Plot {random.randint(10, 99)}, Industrial Growth Centre", f"{city}, {state} - {pincode}"],
        
        # Udyam
        "udyam_no": udyam_no,
        "udyam_type": udyam_type,
        "classification_year": "2025-26",
        "activity": "MANUFACTURING",
        "social_category": "GENERAL",
        "nic_2_digit": "25 - Manufacture of fabricated metal products",
        "nic_4_digit": "2599 - Manufacture of other fabricated metal products n.e.c.",
        "nic_5_digit": "25999 - Manufacture of other metal products not elsewhere classified",
        "udyam_reg_date": d_rel(-1400),
        
        # GST
        "gst_liability_date": d_rel(-1800),
        "gst_issue_date": d_rel(-1790),
        "gst_status": gst_status,
        "gst_returns_filed_upto": gst_returns_filed,
        "last_return_filed": iso_rel(-15),
        
        # BIS
        "bis_cml_no": bis_cml_no,
        "bis_product": "ALUMINIUM AND ALLOY SEAMLESS TUBES / PACKAGING FOIL",
        "bis_standard": "IS 15392 : 2003",
        "bis_branch": f"{city} Branch Office",
        "bis_endorsement_no": "Endorsement No. 4 Dated 01-Jun-2024",
        "bis_valid_from": d_rel(-500),
        "bis_valid_until": d_rel(-30 if bis_is_expired else 400),
        "bis_is_expired": bis_is_expired,
        
        # ESIC
        "esic_registered": True,
        "esic_ip_number": f"52{random.randint(10000000, 99999999)}",
        "esic_ip_name": signatory_name,
        "esic_employer_code": f"52000{random.randint(1000000000, 9999999999)}",
        "esic_reg_date": d_rel(-1300),
        "esic_dispensary": f"ESIC Model Hospital, {city}",
        
        # EPFO
        "epfo_registered": True,
        "epfo_code": f"MH/{city[:3].upper()}/00{random.randint(10000, 99999)}",
        "epfo_uan": f"100{random.randint(100000000, 999999999)}",
        "epfo_coverage_date": d_rel(-1400),
        
        # Financials & Banking
        "bank_name": bank_name,
        "bank_branch": f"Industrial Area Branch, {city}",
        "bank_account_no": bank_account_no,
        "bank_ifsc": bank_ifsc,
        "micr_code": f"{pincode[:3]}002015",
        "itr_ay": "2025-26",
        "itr_ack_no": str(random.randint(100000000000000, 999999999999999)),
        "itr_filing_date": d_rel(-75),
        "itr_gti": f"{annual_turnover_inr:,}",
        "itr_tax_paid": f"{int(annual_turnover_inr * 0.18):,}",
        
        "is_debarred": is_debarred,
        "debarment_reason": "Failure to execute CPSE contract commitments" if is_debarred else None,
        "debarment_authority": "Ministry of Petroleum & Natural Gas" if is_debarred else None,
        
        # Declared Tender Attributes
        "declared_attributes": {
            "is_msme": is_msme,
            "is_startup_india": is_startup,
            "annual_turnover_inr": annual_turnover_inr,
            "local_content_percent_claimed": local_content_percent,
            "similar_work_experience_years": similar_exp
        },
        
        "planted_issues": planted_issues
    }
    
    return bidder

def parse_csv_bidders(csv_text):
    """Parses a CSV string into a list of normalized bidder persona dictionaries."""
    f = io.StringIO(csv_text.strip())
    reader = csv.DictReader(f)
    bidders = []
    for idx, row in enumerate(reader):
        if not row.get("name") and not row.get("company_name") and not row.get("bidder_id"):
            continue
        normalized = normalize_bidder_dict(row, index=idx)
        bidders.append(normalized)
    return bidders

def import_and_generate_bidders(bidder_dicts, output_base, progress_callback=None):
    """Generates full document packages for a list of bidder dictionaries with progress tracking."""
    results = []
    tender = DEFAULT_TENDERS[0]
    total_bidders = len(bidder_dicts)
    for b_idx, b in enumerate(bidder_dicts):
        def sub_cb(step, doc_key, doc_name, current, total, message, percent):
            if progress_callback:
                overall_percent = int(((b_idx * 100) + percent) / total_bidders)
                progress_callback(
                    step=step,
                    doc_key=doc_key,
                    doc_name=doc_name,
                    current=current,
                    total=total,
                    message=f"[{b_idx+1}/{total_bidders}] {b['name']}: {message}",
                    percent=overall_percent
                )
        res = generate_single_bidder(b, tender, output_base, create_zip=True, progress_callback=sub_cb if progress_callback else None)
        results.append({
            "bidder_id": b["bidder_id"],
            "name": b["name"],
            "constitution": b["constitution"],
            "signatory_name": b.get("signatory_name", ""),
            "owner_name": b.get("owner_name", b.get("signatory_name", "")),
            "profile_summary": b["profile_summary"],
            "expected_risk": res["evaluation"]["risk_level"],
            "expected_score": res["evaluation"]["compliance_score"],
            "udyam_no": b.get("udyam_no", ""),
            "pan": b["pan"],
            "gstin": b["gstin"],
            "evaluation": res["evaluation"]
        })
    return results

def create_test_case_bidder(raw_data, fault_keys, output_base, progress_callback=None):
    """
    Creates a new custom bidder persona with specified injected flaws,
    generates all PDFs, JPGs, ground_truth_test_oracle.json, and ZIP archive.
    """
    normalized = normalize_bidder_dict(raw_data)
    with_faults = apply_faults_to_bidder(normalized, fault_keys)
    tender = DEFAULT_TENDERS[0]
    res = generate_single_bidder(with_faults, tender, output_base, create_zip=True, progress_callback=progress_callback)
    return {
        "bidder_id": with_faults["bidder_id"],
        "name": with_faults["name"],
        "constitution": with_faults["constitution"],
        "signatory_name": with_faults.get("signatory_name", ""),
        "owner_name": with_faults.get("owner_name", with_faults.get("signatory_name", "")),
        "profile_summary": with_faults["profile_summary"],
        "expected_risk": res["evaluation"]["risk_level"],
        "expected_score": res["evaluation"]["compliance_score"],
        "udyam_no": with_faults.get("udyam_no", ""),
        "pan": with_faults["pan"],
        "gstin": with_faults["gstin"],
        "evaluation": res["evaluation"],
        "planted_defects": with_faults.get("planted_defects_catalog", [])
    }
