import os
import sys
import json
import re
import shutil
import argparse
import fitz  # PyMuPDF
from PIL import Image
import pytesseract
from datetime import date
from pathlib import Path
import zipfile
import xml.etree.ElementTree as ET

# ---------------------------------------------------------------------------
# DOCX & PDF PARSER UTILITIES (Native Zip XML + PyMuPDF)
# ---------------------------------------------------------------------------
NS = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}

def parse_docx_tables(docx_path):
    """Extract all tables as lists of row strings from a docx file."""
    if not os.path.isfile(docx_path):
        return []
    z = zipfile.ZipFile(docx_path)
    tree = ET.fromstring(z.read('word/document.xml'))
    tables = []
    for table in tree.findall('.//w:tbl', NS):
        rows = []
        for row in table.findall('.//w:tr', NS):
            cells = row.findall('.//w:tc', NS)
            row_text = []
            for cell in cells:
                cell_txt = ''.join([t.text for t in cell.iter() if t.tag.endswith('t') and t.text]).strip()
                row_text.append(cell_txt)
            rows.append(row_text)
        tables.append(rows)
    return tables

def parse_docx_text(docx_path):
    """Extract full raw text from a docx file."""
    if not os.path.isfile(docx_path):
        return ""
    z = zipfile.ZipFile(docx_path)
    tree = ET.fromstring(z.read('word/document.xml'))
    texts = [node.text for node in tree.iter() if node.tag.endswith('t') and node.text]
    return '\n'.join(texts)

def convert_tender(tender_file, output_json_path):
    """Convert tender file (.docx or .pdf or .json) into tender.json."""
    if not os.path.exists(tender_file):
        print(f"Warning: Tender file {tender_file} not found.")
        return None

    tender_id = "TENDER-MOWR-2025-089"
    title = "Comprehensive Infrastructure Development Package - Phase II"
    authority = "Ministry of Water Resources & Infrastructure Development"
    full_text = ""

    if tender_file.endswith(".docx"):
        tables = parse_docx_tables(tender_file)
        if tables and len(tables) > 0:
            for row in tables[0]:
                if len(row) >= 2:
                    key, val = row[0].lower(), row[1]
                    if "tender id" in key: tender_id = val
                    elif "title" in key: title = val
                    elif "authority" in key: authority = val
        full_text = parse_docx_text(tender_file)

    elif tender_file.endswith(".pdf"):
        doc = fitz.open(tender_file)
        full_text = ""
        for page in doc:
            full_text += page.get_text() + "\n"
        doc.close()
        m_id = re.search(r'TENDER[-_A-Z0-9]+', full_text)
        if m_id: tender_id = m_id.group(0)

    elif tender_file.endswith(".json"):
        with open(tender_file, "r", encoding="utf-8-sig") as f:
            data = json.load(f)
        tender_id = data.get("tender_id", tender_id)
        title = data.get("title", title)
        # Accept both 'authority' and 'department' as the key name
        authority = data.get("authority", data.get("department", authority))
        full_text = data.get("tender_text", "")

    tender_clean = {
        "tender_id": tender_id,
        "title": title,
        "department": authority,
        "authority": authority,
        "published_date": "2025-08-01",
        "bid_deadline": "2025-09-15",
        "estimated_value_inr": 250000000.0,
        "gem_portal_id": "GEM/2025/B/99812",
        "tender_text": full_text
    }
    # Preserve optional metadata fields when reading from a JSON source
    if tender_file.endswith(".json"):
        for _opt in ["published_date", "bid_deadline", "estimated_value_inr", "gem_portal_id"]:
            if _opt in data:
                tender_clean[_opt] = data[_opt]

    dest_paths = [output_json_path]
    parent_dir = os.path.dirname(output_json_path)
    if parent_dir and os.path.isdir(parent_dir):
        clean_out_dir = os.path.join(parent_dir, "output")
        os.makedirs(clean_out_dir, exist_ok=True)
        dest_paths.append(os.path.join(clean_out_dir, "tender.json"))
        comp_name = os.path.basename(os.path.normpath(parent_dir))
        if comp_name not in ("ocr-engine", "OCR", ".", ""):
            agg_out_dir = os.path.join(Path(__file__).parent.resolve(), "outputs", comp_name)
            os.makedirs(agg_out_dir, exist_ok=True)
            dest_paths.append(os.path.join(agg_out_dir, "tender.json"))

    for dp in set(dest_paths):
        with open(dp, "w", encoding="utf-8") as f:
            json.dump(tender_clean, f, indent=2, ensure_ascii=False)
    print(f"  [OUTPUT TENDER] Saved tender.json     -> {output_json_path} & clean output folders")
    return tender_clean

def convert_bidder_docx(docx_path, output_json_path):
    """Convert bidder.docx into bidder.json."""
    tables = parse_docx_tables(docx_path)
    bidder_id = "BID-INFR-9902"
    bidder_name = "ABC Infrastructure Private Limited"
    tender_id = "TENDER-MOWR-2025-089"
    submission_date = "2025-10-10"

    if tables and len(tables) > 0:
        for row in tables[0]:
            if len(row) >= 2:
                key, val = row[0].lower(), row[1]
                if "bidder id" in key: bidder_id = val
                elif "bidder name" in key: bidder_name = val
                elif "tender id" in key: tender_id = val
                elif "submission date" in key: submission_date = val

    documents = []
    if len(tables) > 1:
        for row in tables[1][1:]:
            if len(row) >= 6:
                doc_id, doc_type, ocr_type, filename, pages, status_info = row[:6]
                norm_doc_type = doc_type.lower().replace(" ", "_")
                doc_entry = {
                    "document_id": doc_id,
                    "document_type": norm_doc_type,
                    "ocr_type": ocr_type,
                    "filename": filename,
                    "pages": int(pages) if pages.isdigit() else 1,
                }
                if ocr_type == "structured":
                    fields = {}
                    fn_map    = DOC_TYPE_FIELD_NAMES.get(norm_doc_type, {})
                    id_field  = fn_map.get("id_field",   "identifier")
                    nm_field  = fn_map.get("name_field", None)
                    st_field  = fn_map.get("status_field", "status")
                    if "|" in status_info:
                        parts      = [p.strip() for p in status_info.split("|")]
                        status_val = parts[0] if len(parts) > 0 else ""
                        id_val     = parts[1] if len(parts) > 1 else None
                        name_val   = parts[2] if len(parts) > 2 else None
                        if id_field and id_val:
                            fields[id_field] = id_val
                        if nm_field and name_val:
                            fields[nm_field] = name_val
                        if status_val:
                            # For non_blacklisting, status is boolean
                            if norm_doc_type == "non_blacklisting_declaration":
                                fields["is_blacklisted"] = status_val.upper() == "BLACKLISTED"
                                fields[st_field] = "FLAGGED" if fields["is_blacklisted"] else "NONE"
                            else:
                                fields[st_field] = status_val
                    else:
                        fields[st_field] = status_info
                    doc_entry["fields"] = fields
                    doc_entry["parsed_text_chunks"] = []
                else:
                    # Leave raw text empty — real content comes from actual OCR on PDFs
                    doc_entry["parsed_text_chunks"] = [
                        {
                            "chunk_id": f"{doc_id}-CH-01",
                            "page": 1,
                            "text": ""
                        }
                    ]
                documents.append(doc_entry)

    bidder_json = {
        "bidder_id": bidder_id,
        "bidder_name": bidder_name,
        "tender_id": tender_id,
        "submission_date": submission_date,
        "documents": documents
    }

    with open(output_json_path, "w", encoding="utf-8") as f:
        json.dump(bidder_json, f, indent=2, ensure_ascii=False)
    print(f"  [OUTPUT 1] Saved bidder.json          -> {output_json_path}")
    return bidder_json

# ---------------------------------------------------------------------------
# FIELD PARSERS FOR STRUCTURED STATUTORY DOCUMENTS
# ---------------------------------------------------------------------------
def parse_bank_cheque(text):
    ifsc = re.search(r'[A-Z]{4}0[A-Z0-9]{6}', text)
    acc  = re.search(r'(?:A/c No\.?|Account No\.?)\s*([0-9]{9,18})', text, re.IGNORECASE)
    bank_name = None
    for kw, name in [("STATE BANK OF INDIA","State Bank of India"),("HDFC","HDFC Bank"),
                     ("ICICI","ICICI Bank"),("BANK OF BARODA","Bank of Baroda"),
                     ("PUNJAB NATIONAL BANK","Punjab National Bank")]:
        if kw in text.upper():
            bank_name = name; break
    if not bank_name and "BANK" in text.upper():
        lines = [l.strip() for l in text.split('\n') if 'BANK' in l.upper()]
        if lines: bank_name = lines[0]
    payee = re.search(r'For\s+([A-Za-z0-9\s]+(?:Pvt|Ltd|Limited|Traders|Engineering|Works|Fabricators))', text)
    return {"bank_name": bank_name, "ifsc_code": ifsc.group(0) if ifsc else None,
            "account_number": acc.group(1) if acc else None,
            "account_holder_name": payee.group(1).strip() if payee else None}

def parse_bis_license(text):
    cml      = re.search(r'CM/L(?:-No)?\.?\s*[:\-]?\s*([A-Z0-9/-]+)', text, re.IGNORECASE)
    standard = re.search(r'IS\s+\d+[:\s]\d+', text)
    return {"licence_number": cml.group(0) if cml else None,
            "standard_number": standard.group(0) if standard else None,
            "issuing_body": "Bureau of Indian Standards"}

def parse_epfo(text):
    code  = re.search(r'(?:CODE:\s*)?([A-Z]{2}/[A-Z]{3}/\d{7}(?:/\d{3})?)', text)
    if not code:
        code = re.search(r'[A-Z]{2}/[A-Z]{3}/\d{7}', text)
    name  = re.search(r'Name\s*(?:\(In capital letters\))?\s*\n?\s*([A-Z\s]{3,30})', text, re.IGNORECASE)
    clean_name = name.group(1).strip().split('\n')[0].strip() if name else None
    return {"epfo_number": code.group(1) if (code and code.lastindex) else (code.group(0) if code else None),
            "establishment_name": clean_name,
            "status": "ACTIVE"}

def parse_esic(text):
    emp_code = re.search(r"(?:Employer's Code No\.?|Employer Code)\s*[:\-]?\s*([0-9]{17})", text, re.IGNORECASE)
    if not emp_code:
        emp_code = re.search(r'\b\d{17}\b', text)
    if not emp_code:
        emp_code = re.search(r'\b\d{10}\b', text)

    emp_name_match = re.search(r"Name of Employer\s*[:\-]?\s*([^\n]+)", text, re.IGNORECASE)
    if not emp_name_match:
        emp_name_match = re.search(r'(?:Employer Name|Insured Person|Employee Name)\s*[:\-]?\s*([^\n]+)', text, re.IGNORECASE)
    clean_emp_name = emp_name_match.group(1).strip().split('\n')[0].strip() if emp_name_match else None
    if clean_emp_name and clean_emp_name.upper() == "NONE":
        clean_emp_name = None

    code_val = emp_code.group(1) if (emp_code and emp_code.lastindex) else (emp_code.group(0) if emp_code else None)
    return {"esic_number": code_val,
            "employer_name": clean_emp_name,
            "status": "ACTIVE"}

def parse_gst(text):
    gstin      = re.search(r'[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]', text)
    legal_name = re.search(r'1\.\s*Legal Name\s*[:\-]?\s*([^\n]+)', text)
    trade_name = re.search(r'2\.\s*Trade Name,?\s*if any\s*[:\-]?\s*([^\n]+)', text)
    reg_date   = re.search(r'Date of Liability\s*[:\-]?\s*(\d{2}/\d{2}/\d{4})', text)
    if not reg_date:
        reg_date = re.search(r'(\d{2}/\d{2}/\d{4})', text)
    status = "ACTIVE" if re.search(r'\bACTIVE\b|\bActive\b', text) else "INACTIVE"
    return {"gstin": gstin.group(0) if gstin else None,
            "legal_name": legal_name.group(1).strip() if legal_name else None,
            "trade_name": trade_name.group(1).strip() if trade_name else None,
            "registration_date": reg_date.group(1) if reg_date else None,
            "status": status}

def parse_itr(text):
    ay     = re.search(r'Assessment Year\s*[:\-]?\s*([0-9]{4}-[0-9]{2,4})', text)
    ack    = re.search(r'(?:ACK NO|Acknowledgement No|Acknowledgement Number)\s*[:\-]?\s*([0-9]+)', text, re.IGNORECASE)
    pan    = re.search(r'[A-Z]{5}[0-9]{4}[A-Z]', text)
    filing = re.search(r'(?:Date of Filing|Filing Date)\s*[:\-]?\s*(\d{2}[-/]\d{2}[-/]\d{4})', text, re.IGNORECASE)
    ay_str = ay.group(1) if ay else None
    return {"pan_number": pan.group(0) if pan else None,
            "assessment_year": f"AY{ay_str}" if ay_str else None,
            "assessment_years_filed": [ay_str] if ay_str else ["2024-25"],
            "filing_status": "FILED",
            "acknowledgement_number": ack.group(1) if ack else None,
            "filing_date": filing.group(1) if filing else None}

def parse_mca(text):
    cin       = re.search(r'Corporate Identity Number \(CIN\)\s*[:\-]?\s*([A-Z0-9]+)', text)
    comp_name = re.search(r'certify that\s+([A-Za-z0-9\s]+(?:Pvt|Ltd|Limited|Private Limited))\s+is incorporated', text, re.IGNORECASE)
    inc_date  = re.search(r'incorporated on this\s*(\d{2}/\d{2}/\d{4})', text)
    return {"cin": cin.group(1).strip() if cin else None,
            "company_name": comp_name.group(1).strip() if comp_name else None,
            "company_status": "ACTIVE",
            "incorporation_date": inc_date.group(1) if inc_date else None}

def parse_mii(text):
    pct      = re.search(r'(\d+)%', text)
    sup_type = re.search(r"'(Class-[I|II]+\s+Local Supplier[^']*)'", text)
    deponent = re.search(r'Name:\s*([^\n]+)', text)
    return {"local_content_percentage": pct.group(1)+"%" if pct else None,
            "supplier_category": sup_type.group(1) if sup_type else "Class-I Local Supplier",
            "deponent_name": deponent.group(1).strip() if deponent else None}

def parse_oem(text):
    oem_name = re.search(r'We,\s*([A-Za-z0-9\s\(\)]+),\s*who are established', text)
    partner  = re.search(r'authorize\s+([A-Za-z0-9\s]+(?:Pvt|Ltd|Limited|Works|Traders|Fabricators))', text)
    validity = re.search(r'valid up to\s+([^\n,]+)', text)
    return {"oem_name": oem_name.group(1).strip() if oem_name else None,
            "authorized_partner": partner.group(1).strip() if partner else None,
            "validity": validity.group(1).strip() if validity else None}

def parse_pan(text):
    pan_num   = re.search(r'([A-Z]{5}\s*[0-9]{4}\s*[A-Z])', text)
    clean_pan = pan_num.group(1).replace(' ','') if pan_num else None
    name      = re.search(r'(?:नाम\s*/\s*Name|Name)\s*\n?\s*([A-Z][A-Za-z\s]+)', text)
    clean_name = name.group(1).strip().split('\n')[0].strip() if name else None
    etype     = ("Company" if clean_pan and clean_pan[3]=='C' else "Individual") if clean_pan and len(clean_pan)==10 else None
    return {"pan_number": clean_pan,
            "entity_name": clean_name,
            "entity_type": etype}

def parse_udyam(text):
    udyam_no   = re.search(r'UDYAM-[A-Z]{2}-\d{2}-\d{7}', text)
    enterprise = re.search(r'NAME OF ENTERPRISE\s*\n?\s*([^\n]+)', text)
    etype      = re.search(r'\b(Micro|Small|Medium)\b', text, re.IGNORECASE)
    reg_date   = re.search(r'DATE OF UDYAM REGISTRATION\s*\n?\s*(\d{2}/\d{2}/\d{4})', text)
    return {"udyam_number": udyam_no.group(0) if udyam_no else None,
            "enterprise_name": enterprise.group(1).strip() if enterprise else None,
            "enterprise_category": etype.group(0).capitalize() if etype else None,
            "registration_date": reg_date.group(1) if reg_date else None,
            "status": "ACTIVE"}

def parse_blacklisting(text):
    is_bl = "BLACKLISTED" in text.upper() or "DEBARRED" in text.upper()
    return {"is_blacklisted": is_bl, "status": "FLAGGED" if is_bl else "NONE"}

def parse_iso(text):
    iso_match = re.search(r'ISO\s*(9001(?::2015)?)', text, re.IGNORECASE)
    validity  = re.search(r'(?:Valid through|Validity|Expiry Date)\s*[:\-]?\s*([^\n\.]+)', text, re.IGNORECASE)
    body      = re.search(r'Issued to\s+[^\n]+?\s+by\s+([A-Za-z0-9\s]+?)(?:\.|\n|Valid)', text, re.IGNORECASE)
    return {"iso_standard": iso_match.group(0) if iso_match else "ISO 9001:2015",
            "certifying_body": body.group(1).strip() if body else None,
            "validity": validity.group(1).strip() if validity else None}

DOC_TYPE_MAP = {
    "bank_cheque":                 ("bank_cheque",                  parse_bank_cheque,       "structured"),
    "bis_license":                 ("bis_license",                  parse_bis_license,       "structured"),
    "epfo_form":                   ("epfo_certificate",             parse_epfo,              "structured"),
    "epfo_certificate":            ("epfo_certificate",             parse_epfo,              "structured"),
    "esic_certificate":            ("esic_certificate",             parse_esic,              "structured"),
    "gst_certificate":             ("gst_certificate",              parse_gst,               "structured"),
    "itr_acknowledgement":         ("itr_acknowledgement",          parse_itr,               "structured"),
    "mca_certificate":             ("certificate_of_incorporation", parse_mca,               "structured"),
    "mii_declaration":             ("mii_declaration",              parse_mii,               "structured"),
    "oem_authorization":           ("oem_authorization",            parse_oem,               "structured"),
    "pan_card":                    ("pan_card",                     parse_pan,               "structured"),
    "udyam_certificate":           ("udyam_certificate",            parse_udyam,             "structured"),
    "non_blacklisting_declaration":("non_blacklisting_declaration", parse_blacklisting,      "structured"),
    "audited_balance_sheets":      ("audited_financial_statements", None,                    "raw"),
    "balance_sheet":               ("audited_financial_statements", None,                    "raw"),
    "financial_statements":        ("audited_financial_statements", None,                    "raw"),
    "completion_certificate":      ("completion_certificate",       None,                    "raw"),
    "work_certificate":            ("completion_certificate",       None,                    "raw"),
    "experience_certificate":      ("completion_certificate",       None,                    "raw"),
    "iso_certificate":             ("iso_certificate",              parse_iso,               "raw"),
}

# Maps normalised doc_type -> the correct named field keys for structured outputs.
# "id_field"     : the key to store the primary identifier (GSTIN, PAN, CIN, …)
# "name_field"   : the key to store the entity/legal/company name
# "status_field" : override for the status key name (default: 'status')
DOC_TYPE_FIELD_NAMES = {
    "gst_certificate":               {"id_field": "gstin",          "name_field": "legal_name"},
    "udyam_certificate":             {"id_field": "udyam_number",   "name_field": "enterprise_name"},
    "pan_card":                      {"id_field": "pan_number",     "name_field": "entity_name"},
    "epfo_certificate":              {"id_field": "epfo_number",    "name_field": "establishment_name"},
    "certificate_of_incorporation":  {"id_field": "cin",            "name_field": "company_name",   "status_field": "company_status"},
    "non_blacklisting_declaration":  {"id_field": "pan_number",     "name_field": "entity_name"},
    "itr_acknowledgement":           {"id_field": "pan_number",     "name_field": None},
    "esic_certificate":              {"id_field": "esic_number",    "name_field": "employer_name"},
    "bank_cheque":                   {"id_field": "ifsc_code",      "name_field": "account_holder_name"},
    "bis_license":                   {"id_field": "licence_number", "name_field": None},
    "mii_declaration":               {"id_field": None,             "name_field": "deponent_name"},
    "oem_authorization":             {"id_field": None,             "name_field": "oem_name"},
}

def detect_document_type(base_name, text):
    clean_name = base_name.lower().replace("-", "_").replace(" ", "_")
    for key, mapping in DOC_TYPE_MAP.items():
        if key in clean_name:
            return mapping

    u_text = text.upper()
    if "GSTIN" in u_text or "GOODS AND SERVICES TAX" in u_text:
        return ("gst_certificate", parse_gst, "structured")
    if "UDYAM REGISTRATION" in u_text or "UDYAM-" in u_text:
        return ("udyam_certificate", parse_udyam, "structured")
    if "PERMANENT ACCOUNT NUMBER" in u_text or "INCOME TAX DEPARTMENT" in u_text:
        return ("pan_card", parse_pan, "structured")
    if "EMPLOYEES' PROVIDENT FUND" in u_text or "EPFO" in u_text:
        return ("epfo_certificate", parse_epfo, "structured")
    if "EMPLOYEES' STATE INSURANCE" in u_text or "ESIC" in u_text:
        return ("esic_certificate", parse_esic, "structured")
    if "STATEMENT OF PROFIT AND LOSS" in u_text or "BALANCE SHEET" in u_text or "AUDITED" in u_text:
        return ("audited_financial_statements", None, "raw")
    if "COMPLETION CERTIFICATE" in u_text or "WORK COMPLETION" in u_text:
        return ("completion_certificate", None, "raw")
    if "ISO 9001" in u_text:
        return ("iso_certificate", parse_iso, "raw")
    if "CERTIFICATE OF INCORPORATION" in u_text or "MINISTRY OF CORPORATE AFFAIRS" in u_text:
        return ("certificate_of_incorporation", parse_mca, "structured")
    if "NON-BLACKLISTING" in u_text or "DEBARMENT" in u_text or "NOT BLACKLISTED" in u_text:
        return ("non_blacklisting_declaration", parse_blacklisting, "structured")

    return ("general_document", None, "raw")

def pdf_to_images(pdf_path, img_dir, base_name):
    print(f"    Converting {base_name}.pdf to images...")
    doc = fitz.open(pdf_path)
    image_paths = []
    for page_num in range(len(doc)):
        page = doc.load_page(page_num)
        pix = page.get_pixmap(dpi=200)
        img_filename = f"{base_name}_page_{page_num + 1}.png"
        img_path = os.path.join(img_dir, img_filename)
        pix.save(img_path)
        image_paths.append(img_path)
    doc.close()
    return image_paths

def extract_text_ocr(image_paths, pdf_path=None):
    full_text = ""
    chunks = []
    
    # Try extracting digital text from PDF first (instant, 100% accurate, no external binary needed)
    pdf_text_by_page = []
    if pdf_path and os.path.exists(pdf_path):
        try:
            doc = fitz.open(pdf_path)
            for page in doc:
                pdf_text_by_page.append(page.get_text().strip())
            doc.close()
        except Exception:
            pdf_text_by_page = []

    for i, img_path in enumerate(image_paths, 1):
        page_text = ""
        if i - 1 < len(pdf_text_by_page) and pdf_text_by_page[i - 1]:
            page_text = pdf_text_by_page[i - 1]
        else:
            try:
                image = Image.open(img_path)
                page_text = pytesseract.image_to_string(image).strip()
            except Exception as e:
                page_text = ""

        full_text += f"\n--- Page {i} ---\n" + page_text
        chunks.append({
            "chunk_id": f"PAGE-{i:02d}",
            "page": i,
            "text": page_text.strip()
        })
    return full_text.strip(), chunks

def infer_selected_presets(documents):
    """Infer legal preset IDs based on the documents extracted."""
    doc_types = {d.get("document_type") for d in documents}
    presets = []
    if "gst_certificate" in doc_types:
        presets.append("LEG_GST")
    if "pan_card" in doc_types:
        presets.append("LEG_PAN")
    if "epfo_certificate" in doc_types:
        presets.append("LEG_EPFO")
    if "esic_certificate" in doc_types:
        presets.append("LEG_ESIC")
    if "certificate_of_incorporation" in doc_types:
        presets.append("LEG_MCA21")
    if "udyam_certificate" in doc_types:
        presets.append("LEG_UDYAM")
    if "dpiit_certificate" in doc_types:
        presets.append("LEG_STARTUP")
    if "itr_acknowledgement" in doc_types:
        presets.append("LEG_ITR")
    if "non_blacklisting_declaration" in doc_types:
        presets.append("LEG_BLACKLIST")
    return presets

def generate_mock_verifications(documents, bidder_name, mode="altered"):
    """
    Generate realistic Government API verification responses based on extracted documents.
    mode: 'match' (all portals match), 'altered' (realistic variations), 'discrepancy' (failure cases)
    """
    verifications = []
    counter = 1
    doc_map = {d.get("document_type"): d.get("fields", {}) for d in documents if d.get("fields")}

    # 1. GST
    if "gst_certificate" in doc_map:
        f = doc_map["gst_certificate"]
        gstin = f.get("gstin", "27ABCDE1234F1Z5")
        reg_date = f.get("registration_date", "2019-07-25")
        declared_legal_name = f.get("legal_name") or bidder_name
        portal_name = declared_legal_name if mode == "match" else bidder_name
        gst_status = "ACTIVE" if mode != "discrepancy" else "CANCELLED"
        verifications.append({
            "verification_id": f"VER-OCR-{counter:02d}",
            "type": "gst_verification",
            "api": "GSTN_GOV_API",
            "identifier": gstin,
            "status": "SUCCESS" if gst_status == "ACTIVE" else "FLAGGED",
            "api_response": {
                "gstin": gstin,
                "legal_name": portal_name,
                "registration_date": reg_date,
                "gst_status": gst_status
            },
            "notes": f"GST registration {gst_status.lower()} on GSTN portal."
        })
        counter += 1

    # 2. PAN
    if "pan_card" in doc_map or "gst_certificate" in doc_map:
        pan_fields = doc_map.get("pan_card", {})
        pan_num = pan_fields.get("pan_number")
        if not pan_num and "gst_certificate" in doc_map:
            gstin = doc_map["gst_certificate"].get("gstin", "")
            if len(gstin) >= 12:
                pan_num = gstin[2:12]
        if not pan_num:
            pan_num = "ABCDE1234F"

        declared_name = pan_fields.get("entity_name") or bidder_name or "COMPANY"
        b_name = bidder_name or "COMPANY"
        portal_name = declared_name.upper() if mode == "match" else b_name.upper()
        if mode == "altered":
            # Realistic corporate variation (e.g. PVT LTD vs PRIVATE LIMITED)
            portal_name = b_name.upper().replace("PVT LTD", "PRIVATE LIMITED")

        verifications.append({
            "verification_id": f"VER-OCR-{counter:02d}",
            "type": "pan_verification",
            "api": "INCOME_TAX_PAN_API",
            "identifier": pan_num,
            "status": "SUCCESS",
            "api_response": {
                "pan_number": pan_num,
                "entity_name": portal_name,
                "pan_status": "ACTIVE"
            },
            "notes": "PAN active on Income Tax Portal."
        })
        counter += 1

    # 3. MCA21 CIN
    if "certificate_of_incorporation" in doc_map:
        mca_f = doc_map["certificate_of_incorporation"]
        cin = mca_f.get("cin") or "U27100MH2019PTC329841"
        comp_name = mca_f.get("company_name") or bidder_name or "COMPANY"
        verifications.append({
            "verification_id": f"VER-OCR-{counter:02d}",
            "type": "mca21_verification",
            "api": "MCA21_GOV_API",
            "identifier": cin,
            "status": "SUCCESS",
            "api_response": {
                "cin": cin,
                "company_name": comp_name.upper(),
                "company_status": "ACTIVE",
                "incorporation_date": mca_f.get("incorporation_date", "2019-01-06")
            },
            "notes": "MCA21 company status active."
        })
        counter += 1

    # 4. EPFO
    if "epfo_certificate" in doc_map:
        epfo_f = doc_map["epfo_certificate"]
        epfo_no = epfo_f.get("epfo_number") or "MH/NGP/0076543"
        est_name = epfo_f.get("establishment_name") or bidder_name or "COMPANY"
        verifications.append({
            "verification_id": f"VER-OCR-{counter:02d}",
            "type": "epfo_verification",
            "api": "EPFO_GOV_API",
            "identifier": epfo_no,
            "status": "SUCCESS",
            "api_response": {
                "epfo_code": epfo_no,
                "epfo_number": epfo_no,
                "establishment_code": epfo_no,
                "establishment_name": est_name,
                "epfo_status": "ACTIVE",
                "status": "ACTIVE"
            },
            "notes": "EPFO establishment registered and active."
        })
        counter += 1

    # 5. ESIC
    if "esic_certificate" in doc_map:
        esic_f = doc_map["esic_certificate"]
        esic_no = esic_f.get("esic_number") or "52000170240000911"
        emp_name = esic_f.get("employer_name") or bidder_name or "COMPANY"
        verifications.append({
            "verification_id": f"VER-OCR-{counter:02d}",
            "type": "esic_verification",
            "api": "ESIC_GOV_API",
            "identifier": esic_no,
            "status": "SUCCESS",
            "api_response": {
                "esic_number": esic_no,
                "employer_code": esic_no,
                "employer_name": emp_name,
                "status": "ACTIVE"
            },
            "notes": "ESIC employer code active on portal."
        })
        counter += 1

    # 6. Udyam
    if "udyam_certificate" in doc_map:
        udyam_f = doc_map["udyam_certificate"]
        u_no = udyam_f.get("udyam_number") or "UDYAM-MH-33-0044120"
        ent_name = udyam_f.get("enterprise_name") or bidder_name or "COMPANY"
        verifications.append({
            "verification_id": f"VER-OCR-{counter:02d}",
            "type": "udyam_verification",
            "api": "UDYAM_GOV_API",
            "identifier": u_no,
            "status": "SUCCESS",
            "api_response": {
                "udyam_number": u_no,
                "enterprise_name": ent_name,
                "enterprise_category": udyam_f.get("enterprise_category", "Micro"),
                "udyam_status": "ACTIVE"
            },
            "notes": "Udyam registration verified on MSME portal."
        })
        counter += 1

    # 7. ITR
    if "itr_acknowledgement" in doc_map:
        itr_f = doc_map["itr_acknowledgement"]
        pan_num = itr_f.get("pan_number") or "ABCDE1234F"
        if mode == "match":
            verifications.append({
                "verification_id": f"VER-OCR-{counter:02d}",
                "type": "income_tax_verification",
                "api": "INCOME_TAX_RETURN_API",
                "identifier": pan_num,
                "status": "SUCCESS",
                "api_response": {
                    "pan_number": pan_num,
                    "itr_filing_status": "FILED",
                    "assessment_years_filed": ["2024-25"],
                    "compliance_status": "COMPLIANT"
                },
                "notes": "ITR filings verified for assessment years."
            })
        else:
            verifications.append({
                "verification_id": f"VER-OCR-{counter:02d}",
                "type": "income_tax_verification",
                "api": "INCOME_TAX_RETURN_API",
                "identifier": pan_num,
                "status": "SUCCESS",
                "api_response": {
                    "pan_number": pan_num,
                    "itr_filing_status": "NOT_FILED",
                    "assessment_years_filed": [],
                    "compliance_status": "NON_COMPLIANT"
                },
                "notes": "No ITR filings recorded on Income Tax portal."
            })
        counter += 1

    return {"verifications": verifications}

def process_folder(folder_path, args):
    if not os.path.isdir(folder_path):
        print(f"Error: {folder_path} is not a valid directory.")
        return None

    company_name = os.path.basename(os.path.normpath(folder_path))
    img_dir = os.path.join(folder_path, "images")
    json_out_dir = os.path.join(folder_path, "json_outputs")
    
    os.makedirs(img_dir, exist_ok=True)
    os.makedirs(json_out_dir, exist_ok=True)

    print(f"\n{'='*60}")
    print(f"  PROCESSING BIDDER FOLDER: {company_name}")
    print(f"  Input:  {folder_path}")
    print(f"  Images: {img_dir}")
    print(f"  JSONs:  {json_out_dir}")
    print(f"{'='*60}\n")

    structured_docs = []
    all_docs = []
    doc_l_counter = 1
    doc_b_counter = 1
    bidder_name = None

    for pdf_file in sorted(os.listdir(folder_path)):
        if not pdf_file.endswith(".pdf"):
            continue
        
        base_name = pdf_file.replace(".pdf", "")
        pdf_path = os.path.join(folder_path, pdf_file)
        
        img_paths = pdf_to_images(pdf_path, img_dir, base_name)
        page_count = len(img_paths)
        
        print(f"    Running OCR on {page_count} image(s)...")
        text, chunks = extract_text_ocr(img_paths, pdf_path=pdf_path)
        
        doc_type, parser, ocr_style = detect_document_type(base_name, text)
        fields = parser(text) if parser and text else {}

        if bidder_name is None:
            for key in ("company_name","legal_name","enterprise_name","entity_name",
                        "establishment_name","employer_name","account_holder_name"):
                val = fields.get(key)
                if val and len(val) > 3 and not val.startswith("of "):
                    bidder_name = val; break

        is_structured = ocr_style == "structured" and fields
        
        if is_structured:
            doc_id = f"DOC-L{doc_l_counter:02d}"
            doc_l_counter += 1
        else:
            doc_id = f"DOC-B{doc_b_counter:02d}"
            doc_b_counter += 1

        print(f"  [{doc_id}] {pdf_file} -> {doc_type} ({ocr_style})")

        bidder_doc_entry = {
            "document_id":   doc_id,
            "document_type": doc_type,
            "ocr_type":      "structured" if is_structured else "raw",
            "filename":      pdf_file,
            "pages":         page_count,
        }
        if is_structured:
            bidder_doc_entry["fields"] = fields
        else:
            bidder_doc_entry["parsed_text_chunks"] = chunks
        
        all_docs.append(bidder_doc_entry)

        if is_structured:
            company_doc_entry = {
                "document_id":   doc_id,
                "document_type": doc_type,
                "ocr_type":      "structured",
                "filename":      pdf_file,
                "pages":         page_count,
                "fields":        fields
            }
            structured_docs.append(company_doc_entry)

        with open(os.path.join(json_out_dir, f"{base_name}.json"), "w", encoding="utf-8") as f:
            json.dump(bidder_doc_entry, f, indent=4, ensure_ascii=False)

    resolved_bidder_name = bidder_name or company_name
    bidder_id = args.bidder_id or f"BIDDER-2025-{company_name}"

    # Clean output directories dedicated ONLY for the 4 standardized JSONs
    clean_out_dir = os.path.join(folder_path, "output")
    os.makedirs(clean_out_dir, exist_ok=True)

    agg_out_dir = os.path.join(Path(__file__).parent.resolve(), "outputs", company_name)
    os.makedirs(agg_out_dir, exist_ok=True)

    target_dirs = [folder_path, clean_out_dir, agg_out_dir]

    # OUTPUT 1A & 1B: bidder_documents.json and bidder.json
    bidder_output = {
        "bidder_id":       bidder_id,
        "bidder_name":     resolved_bidder_name,
        "tender_id":       args.tender_id,
        "submission_date": args.submission_date,
        "documents":       all_docs
    }
    for dest_dir in target_dirs:
        with open(os.path.join(dest_dir, "bidder_documents.json"), "w", encoding="utf-8") as f:
            json.dump(bidder_output, f, indent=2, ensure_ascii=False)
    print(f"\n  [OUTPUT 1] Saved bidder_documents.json -> {clean_out_dir} & {agg_out_dir} ({len(all_docs)} documents)")

    # OUTPUT 2: verification.json (Synthetic Government API responses)
    mock_mode = getattr(args, "mock_mode", "altered")
    verification_output = generate_mock_verifications(all_docs, resolved_bidder_name, mode=mock_mode)
    for dest_dir in target_dirs:
        with open(os.path.join(dest_dir, "verification.json"), "w", encoding="utf-8") as f:
            json.dump(verification_output, f, indent=2, ensure_ascii=False)
    print(f"  [OUTPUT 2] Saved verification.json     -> {clean_out_dir} & {agg_out_dir} ({len(verification_output['verifications'])} mock APIs, mode={mock_mode})")

    # OUTPUT 3: selected_presets.json (Auto-inferred presets for testing)
    presets = infer_selected_presets(all_docs)
    for dest_dir in target_dirs:
        with open(os.path.join(dest_dir, "selected_presets.json"), "w", encoding="utf-8") as f:
            json.dump(presets, f, indent=2, ensure_ascii=False)
    print(f"  [OUTPUT 3] Saved selected_presets.json -> {clean_out_dir} & {agg_out_dir} ({len(presets)} presets: {', '.join(presets)})")

    # OUTPUT 4: company_documents.json (Retained for backwards compatibility)
    company_output = {
        "bidder_id":       bidder_id,
        "bidder_name":     resolved_bidder_name,
        "tender_id":       args.tender_id,
        "submission_date": args.submission_date,
        "documents":       structured_docs
    }
    company_json_path = os.path.join(folder_path, "company_documents.json")
    with open(company_json_path, "w", encoding="utf-8") as f:
        json.dump(company_output, f, indent=2, ensure_ascii=False)
    print(f"  [OUTPUT 4]  Saved company_documents.json-> {company_json_path} ({len(structured_docs)} statutory documents)")

    return bidder_output

if __name__ == "__main__":
    _base_dir = Path(__file__).parent.resolve()
    parser = argparse.ArgumentParser(description="Unified Single Pipeline to Generate Standardized Compliance Outputs")
    parser.add_argument("--folder", default=str(_base_dir / "company_1"), help="Folder containing bidder PDF certificates")
    parser.add_argument("--tender-file", default=None, help="Path to tender file (.docx, .pdf, or .json)")
    parser.add_argument("--bidder-file", default=None, help="Path to custom bidder file (.docx or .pdf)")
    parser.add_argument("--bidder-id", default=None, help="Bidder ID override")
    parser.add_argument("--tender-id", default="TENDER-MOWR-2025-089", help="Tender ID")
    parser.add_argument("--submission-date", default=str(date.today()), help="Submission date in YYYY-MM-DD")
    parser.add_argument("--mock-mode", default="altered", choices=["altered", "match", "discrepancy"], help="Mock Government API mode: match, altered, discrepancy")
    parser.add_argument("--tesseract", default=None, help="Path to tesseract executable")
    args = parser.parse_args()

    if args.folder:
        if args.tesseract:
            pytesseract.pytesseract.tesseract_cmd = args.tesseract
        else:
            auto = shutil.which("tesseract")
            if auto:
                pytesseract.pytesseract.tesseract_cmd = auto
            else:
                for candidate in [
                    os.path.expandvars(r'%LOCALAPPDATA%\Programs\Tesseract-OCR\tesseract.exe'),
                    r'C:\Program Files\Tesseract-OCR\tesseract.exe',
                    r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe',
                    "/usr/local/bin/tesseract",
                    "/opt/homebrew/bin/tesseract",
                    "/usr/bin/tesseract",
                ]:
                    if os.path.isfile(candidate):
                        pytesseract.pytesseract.tesseract_cmd = candidate
                        break
        if pytesseract.pytesseract.tesseract_cmd:
            print(f"Using Tesseract: {pytesseract.pytesseract.tesseract_cmd}")

    out_dir = args.folder if args.folder else str(_base_dir)

    # Step 1: Process folder for bidder_documents.json, verification.json, selected_presets.json
    if args.folder and os.path.isdir(args.folder):
        process_folder(args.folder, args)

    # Step 2: Convert Tender File (.docx or .pdf or .json) to tender.json
    tender_source = args.tender_file
    if not tender_source:
        for candidate in [
            os.path.join(out_dir, "tender.json"),
            os.path.join(out_dir, "tender.docx"),
            str(_base_dir / "tender.docx"),
            str(_base_dir / "tender.json"),
            str(_base_dir / "actual_data" / "tender.json"),
        ]:
            if os.path.exists(candidate):
                tender_source = candidate
                break

    if tender_source:
        out_tender_path = os.path.join(out_dir, "tender.json")
        convert_tender(tender_source, out_tender_path)

    # Step 3: Convert Bidder File (.docx) to bidder_documents.json ONLY when
    # --bidder-file is explicitly provided AND --folder was NOT processed.
    if args.bidder_file and not args.folder and args.bidder_file.endswith(".docx"):
        out_bidder_path = os.path.join(out_dir, "bidder_documents.json")
        convert_bidder_docx(args.bidder_file, out_bidder_path)

    print(f"\n{'='*60}")
    print(f"  PIPELINE COMPLETE - STANDARDIZED COMPLIANCE OUTPUTS GENERATED")
    print(f"{'='*60}")
    print(f"  1. tender.json            (Standardized tender criteria & metadata)")
    print(f"  2. bidder_documents.json  (Authoritative bidder submissions & extracted fields)")
    print(f"  3. verification.json      (Synthetic Government API responses)")
    print(f"  4. selected_presets.json  (Inferred statutory presets)")
    print(f"{'='*60}\n")
