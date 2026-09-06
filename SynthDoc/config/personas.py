"""
ComplyGeM - Synthetic Bidder Personas & Tenders
------------------------------------------------
Each bidder has consistent entity data across documents, with deliberate
compliance profiles (clean, expired, mismatch, startup, shell vendor).
"""

from datetime import date, timedelta

def d(days_from_today):
    """Helper to get formatted date relative to today."""
    return (date.today() + timedelta(days=days_from_today)).strftime("%d/%m/%Y")

def iso(days_from_today):
    """Helper to get ISO formatted date relative to today."""
    return (date.today() + timedelta(days=days_from_today)).strftime("%Y-%m-%d")


# ---------------------------------------------------------------------------
# Tender definitions (CPCL / BPCL GeM Tenders)
# ---------------------------------------------------------------------------
DEFAULT_TENDERS = [
    {
        "problem_statement_id": "26100",
        "tender_id": "GEM/2026/CPCL/00871",
        "ministry": "Ministry of Petroleum & Natural Gas",
        "department": "Chennai Petroleum Corporation Limited (CPCL)",
        "organization": "Chennai Petroleum Corporation Limited",
        "theme": "Smart Automation",
        "category": "Software",
        "title": "Supply of High-Pressure Seamless Alloy Flanges & Food-Grade Packaging Foils",
        "published_date": "2026-08-15",
        "closing_date": "2026-09-30",
        "estimated_value_inr": 2500000,
        "eligibility_criteria": [
            {"criterion_id": "C1", "field": "annual_turnover_inr", "operator": "gte", "value": 500000, "mandatory": True, "description": "Minimum annual turnover of INR 5,00,000 in last financial year"},
            {"criterion_id": "C2", "field": "is_msme", "operator": "eq", "value": True, "mandatory": False, "note": "MSME preference / EMD exemption eligible"},
            {"criterion_id": "C3", "field": "local_content_percent", "operator": "gte", "value": 50, "mandatory": True, "description": "Class-I Local Supplier (Make in India) >= 50%"},
            {"criterion_id": "C4", "field": "similar_work_experience_years", "operator": "gte", "value": 3, "mandatory": True, "description": "Minimum 3 years past experience in relevant sector"},
            {"criterion_id": "C5", "field": "is_debarred", "operator": "eq", "value": False, "mandatory": True, "description": "Bidder must not be blacklisted or debarred by any CPSE/Govt Authority"},
            {"criterion_id": "C6", "field": "bis_validity", "operator": "eq", "value": "OPERATIVE", "mandatory": True, "description": "Valid and active BIS Product Certification"},
            {"criterion_id": "C7", "field": "gst_filing_compliance", "operator": "eq", "value": "REGULAR", "mandatory": True, "description": "Regular return filing status without overdue liability"}
        ],
        "required_documents": [
            "PAN_CARD",
            "GST_CERTIFICATE",
            "UDYAM_CERTIFICATE",
            "BIS_LICENSE",
            "ESIC_TIC",
            "EPFO_STATEMENT",
            "BANK_CHEQUE",
            "ITR_ACKNOWLEDGEMENT",
            "MII_LOCAL_CONTENT_DECLARATION",
            "OEM_AUTHORIZATION",
            "MCA_CERTIFICATE_OF_INCORPORATION"
        ]
    },
    {
        "tender_id": "GEM/2026/BPCL/01429",
        "organization": "Bharat Petroleum Corporation Limited",
        "title": "Industrial Maintenance & Industrial Safety Gaskets Procurement",
        "published_date": "2026-08-20",
        "closing_date": "2026-10-10",
        "estimated_value_inr": 1800000,
        "eligibility_criteria": [
            {"criterion_id": "C1", "field": "annual_turnover_inr", "operator": "gte", "value": 1000000, "mandatory": True, "description": "Annual turnover >= INR 10,00,000"},
            {"criterion_id": "C2", "field": "is_msme", "operator": "eq", "value": True, "mandatory": False, "note": "MSME preference"},
            {"criterion_id": "C3", "field": "local_content_percent", "operator": "gte", "value": 60, "mandatory": True, "description": "Local content >= 60%"},
            {"criterion_id": "C4", "field": "similar_work_experience_years", "operator": "gte", "value": 2, "mandatory": True, "description": "Experience >= 2 years"}
        ],
        "required_documents": [
            "PAN_CARD",
            "GST_CERTIFICATE",
            "UDYAM_CERTIFICATE",
            "BANK_CHEQUE"
        ]
    }
]


# ---------------------------------------------------------------------------
# Bidder Personas
# ---------------------------------------------------------------------------
BIDDERS = [
    {
        # Persona 1: Baseline Clean & 100% Compliant MSME
        "bidder_id": "BID-2026-00101",
        "name": "Nagpur Precision Traders Pvt Ltd",
        "trade_name": "Nagpur Precision Traders",
        "constitution": "Private Limited Company",
        "profile_summary": "100% Fully Compliant MSME (Baseline Clean Case)",
        "expected_risk": "LOW",
        "expected_score": 98,
        
        # Signatory & Directors
        "signatory_name": "Rajesh Deshmukh",
        "signatory_title": "Managing Director",
        "father_name": "Vasant Deshmukh",
        "dob": "14/08/1979",
        "gender": "M",
        "marital_status": "Married",
        "director_pan": "ABCPD4455R",
        
        # Corporate Identifiers
        "pan": "ABCDE1234F",
        "gstin": "27ABCDE1234F1Z5",
        "cin": "U28112MH2018PTC304123",
        "incorporation_date": d(-2200),
        "commencement_date": d(-2100),
        "iso_incorporation": iso(-2200),
        
        # Address Details
        "door_no": "Plot 14",
        "premises": "MIDC Hingna Industrial Estate",
        "village_town": "Hingna",
        "city": "Nagpur",
        "state": "MAHARASHTRA",
        "district": "NAGPUR",
        "pincode": "440016",
        "mobile": "9822014589",
        "email": "contact@nagpurprecision.com",
        "address_lines": ["Plot 14, MIDC Hingna Industrial Estate", "Nagpur, Maharashtra - 440016"],
        
        # Udyam MSME
        "udyam_no": "UDYAM-MH-33-0011234",
        "udyam_type": "Small",
        "classification_year": "2025-26",
        "activity": "MANUFACTURING",
        "social_category": "GENERAL",
        "nic_2_digit": "25 - Manufacture of fabricated metal products",
        "nic_4_digit": "2599 - Manufacture of other fabricated metal products n.e.c.",
        "nic_5_digit": "25999 - Manufacture of other metal products not elsewhere classified",
        "udyam_reg_date": d(-1800),
        
        # GST Details
        "gst_liability_date": d(-2000),
        "gst_issue_date": d(-1990),
        "gst_status": "Regular - Active",
        "gst_returns_filed_upto": "Current Month",
        "last_return_filed": iso(-15),
        
        # BIS License
        "bis_cml_no": "CM/L-7800123410",
        "bis_product": "ALUMINIUM AND ALUMINIUM ALLOY BARE FOIL FOR FOOD PACKAGING",
        "bis_standard": "IS 15392 : 2003",
        "bis_branch": "Mumbai Branch Office-I",
        "bis_endorsement_no": "Endorsement No. 4 Dated 01-Jun-2024",
        "bis_valid_from": d(-400),
        "bis_valid_until": d(400),
        "bis_is_expired": False,
        
        # ESIC
        "esic_registered": True,
        "esic_ip_number": "5209363347",
        "esic_ip_name": "Rajesh Deshmukh",
        "esic_employer_code": "52000170240000911",
        "esic_reg_date": d(-1600),
        "esic_dispensary": "ESIC Model Hospital, Hingna Road, Nagpur",
        
        # EPFO
        "epfo_registered": True,
        "epfo_code": "MH/NGP/0098234",
        "epfo_uan": "100982341209",
        "epfo_coverage_date": d(-1800),
        
        # Financials & Banking
        "bank_name": "State Bank of India",
        "bank_branch": "MIDC Hingna Branch, Nagpur",
        "bank_account_no": "392019482710",
        "bank_ifsc": "SBIN0004123",
        "micr_code": "440002015",
        "itr_ay": "2025-26",
        "itr_ack_no": "987654321012345",
        "itr_filing_date": d(-90),
        "itr_gti": "1,84,20,000",
        "itr_tax_paid": "34,10,500",
        
        # Declared Tender Attributes
        "declared_attributes": {
            "is_msme": True,
            "is_startup_india": False,
            "annual_turnover_inr": 18420000,
            "local_content_percent_claimed": 78,
            "similar_work_experience_years": 6
        },
        
        "planted_issues": []
    },
    {
        # Persona 2: Expired BIS License + GST Return Delay
        "bidder_id": "BID-2026-00202",
        "name": "Shakti Engineering Works",
        "trade_name": "Shakti Engineering",
        "constitution": "Proprietorship",
        "profile_summary": "Expired BIS Product Certification & GST Filing Delay (3 Months)",
        "expected_risk": "MEDIUM",
        "expected_score": 62,
        
        # Signatory
        "signatory_name": "Suresh Bansode",
        "signatory_title": "Proprietor",
        "father_name": "Ramesh Bansode",
        "dob": "21/04/1983",
        "gender": "M",
        "marital_status": "Married",
        "director_pan": "PQRSX5678G",
        
        # Corporate Identifiers
        "pan": "PQRSX5678G",
        "gstin": "27PQRSX5678G1Z9",
        "cin": "N/A (Proprietorship)",
        "incorporation_date": d(-1500),
        "commencement_date": d(-1450),
        "iso_incorporation": iso(-1500),
        
        # Address Details
        "door_no": "Shop 22",
        "premises": "Udyog Nagar Industrial Area",
        "village_town": "Nagpur Urban",
        "city": "Nagpur",
        "state": "MAHARASHTRA",
        "district": "NAGPUR",
        "pincode": "440022",
        "mobile": "9890123488",
        "email": "shakti.engg.works@gmail.com",
        "address_lines": ["Shop 22, Udyog Nagar Industrial Area", "Nagpur, Maharashtra - 440022"],
        
        # Udyam MSME
        "udyam_no": "UDYAM-MH-33-0022897",
        "udyam_type": "Micro",
        "classification_year": "2024-25",
        "activity": "MANUFACTURING",
        "social_category": "OBC",
        "nic_2_digit": "28 - Manufacture of machinery and equipment n.e.c.",
        "nic_4_digit": "2819 - Manufacture of other general-purpose machinery",
        "nic_5_digit": "28190 - Manufacture of other general purpose machinery n.e.c.",
        "udyam_reg_date": d(-1400),
        
        # GST Details
        "gst_liability_date": d(-1400),
        "gst_issue_date": d(-1390),
        "gst_status": "Regular - Active (Returns Pending)",
        "gst_returns_filed_upto": "3 Months Overdue",
        "last_return_filed": iso(-110),
        
        # BIS License (EXPIRED)
        "bis_cml_no": "CM/L-6500221980",
        "bis_product": "ALUMINIUM AND ALUMINIUM ALLOY BARE FOIL FOR FOOD PACKAGING",
        "bis_standard": "IS 15392 : 2003",
        "bis_branch": "Mumbai Branch Office-I",
        "bis_endorsement_no": "Endorsement No. 3 Dated 01-Jun-2022",
        "bis_valid_from": d(-800),
        "bis_valid_until": d(-150),  # EXPIRED!
        "bis_is_expired": True,
        
        # ESIC
        "esic_registered": False,
        "esic_ip_number": "",
        "esic_ip_name": "",
        "esic_employer_code": "",
        "esic_reg_date": "",
        "esic_dispensary": "",
        
        # EPFO
        "epfo_registered": False,
        "epfo_code": "",
        "epfo_uan": "",
        "epfo_coverage_date": "",
        
        # Financials & Banking
        "bank_name": "Bank of Baroda",
        "bank_branch": "Udyog Nagar Branch, Nagpur",
        "bank_account_no": "04290100012894",
        "bank_ifsc": "BARB0UDYNAG",
        "micr_code": "440012008",
        "itr_ay": "2024-25",
        "itr_ack_no": "112233445566778",
        "itr_filing_date": d(-400),
        "itr_gti": "42,10,000",
        "itr_tax_paid": "4,80,000",
        
        # Declared Tender Attributes
        "declared_attributes": {
            "is_msme": True,
            "is_startup_india": False,
            "annual_turnover_inr": 4210000,
            "local_content_percent_claimed": 65,
            "similar_work_experience_years": 4
        },
        
        "planted_issues": [
            "BIS Product Certification expired 150 days ago (IS 15392 : 2003)",
            "GST returns overdue by >90 days on GSTN portal",
            "Not registered with EPFO despite declaring manufacturing operations"
        ]
    },
    {
        # Persona 3: DPIIT Recognized Startup (Startup India Exemptions)
        "bidder_id": "BID-2026-00303",
        "name": "Vidarbha Startup Innovations LLP",
        "trade_name": "Vidarbha Startup Innovations",
        "constitution": "Limited Liability Partnership",
        "profile_summary": "DPIIT Recognized Startup (Eligible for Prior Turnover Exemption)",
        "expected_risk": "LOW",
        "expected_score": 92,
        
        # Signatory
        "signatory_name": "Ananya Kulkarni",
        "signatory_title": "Designated Partner",
        "father_name": "Prabhakar Kulkarni",
        "dob": "10/11/1992",
        "gender": "F",
        "marital_status": "Single",
        "director_pan": "LMNOP9012H",
        
        # Corporate Identifiers
        "pan": "AAHFV8921K",
        "gstin": "27AAHFV8921K1Z3",
        "cin": "AAG-4512",
        "incorporation_date": d(-900),
        "commencement_date": d(-880),
        "iso_incorporation": iso(-900),
        
        # Address Details
        "door_no": "Tower B, 4th Floor",
        "premises": "IT Park, Tech Zone",
        "village_town": "Wardha Road",
        "city": "Nagpur",
        "state": "MAHARASHTRA",
        "district": "NAGPUR",
        "pincode": "440025",
        "mobile": "9764512300",
        "email": "hello@vidarbhainnovations.in",
        "address_lines": ["Tower B, 4th Floor, IT Park, Tech Zone", "Wardha Road, Nagpur, Maharashtra - 440025"],
        
        # Udyam MSME
        "udyam_no": "UDYAM-MH-33-0033451",
        "udyam_type": "Micro",
        "classification_year": "2025-26",
        "activity": "SERVICES",
        "social_category": "GENERAL",
        "nic_2_digit": "62 - Computer programming, consultancy and related activities",
        "nic_4_digit": "6201 - Computer programming activities",
        "nic_5_digit": "62011 - Writing, modifying, testing software",
        "udyam_reg_date": d(-850),
        
        # Startup India Details
        "is_startup_india": True,
        "dpiit_no": "DIPP178234",
        "dpiit_recognition_date": d(-800),
        "dpiit_valid_until": d(2500),
        
        # GST Details
        "gst_liability_date": d(-870),
        "gst_issue_date": d(-860),
        "gst_status": "Regular - Active",
        "gst_returns_filed_upto": "Current Month",
        "last_return_filed": iso(-18),
        
        # BIS License (N/A for software/IoT services)
        "bis_cml_no": "N/A",
        "bis_product": "N/A - Services Entity",
        "bis_standard": "N/A",
        "bis_branch": "Mumbai Branch Office-I",
        "bis_endorsement_no": "N/A",
        "bis_valid_from": "",
        "bis_valid_until": "",
        "bis_is_expired": False,
        
        # ESIC
        "esic_registered": True,
        "esic_ip_number": "5209887711",
        "esic_ip_name": "Ananya Kulkarni",
        "esic_employer_code": "52000991120000843",
        "esic_reg_date": d(-700),
        "esic_dispensary": "ESIC Dispensary, Somalwada, Nagpur",
        
        # EPFO
        "epfo_registered": True,
        "epfo_code": "MH/NGP/0102456",
        "epfo_uan": "101024569812",
        "epfo_coverage_date": d(-850),
        
        # Financials & Banking
        "bank_name": "HDFC Bank",
        "bank_branch": "Wardha Road IT Park Branch",
        "bank_account_no": "50200045891234",
        "bank_ifsc": "HDFC0001842",
        "micr_code": "440240011",
        "itr_ay": "2025-26",
        "itr_ack_no": "556677889900112",
        "itr_filing_date": d(-80),
        "itr_gti": "76,50,000",
        "itr_tax_paid": "9,20,000",
        
        # Declared Tender Attributes
        "declared_attributes": {
            "is_msme": True,
            "is_startup_india": True,
            "annual_turnover_inr": 7650000,
            "local_content_percent_claimed": 85,
            "similar_work_experience_years": 2
        },
        
        "planted_issues": [
            "Low prior work experience (2 years), but Startup India certified (exempt under GeM Rule 173(i))"
        ]
    },
    {
        # Persona 4: High-Risk Name Mismatch (Claude Fernandes) + Debarment History
        "bidder_id": "BID-2026-04532",
        "name": "Central India Metal Fabricators Pvt Ltd",
        "trade_name": "Sir Claude Fernandes Engineering",
        "constitution": "Private Limited Company",
        "profile_summary": "Name Mismatch (Mr Claude Fernandes vs Sir Claude Fernandes) & Debarred Entity",
        "expected_risk": "HIGH",
        "expected_score": 28,
        
        # Signatory (Mismatch planted: "Mr Claude Fernandes" on PAN, "Sir Claude Fernandes" on GST, "Claud Fernandez" in Udyam)
        "signatory_name": "Mr Claude Fernandes",
        "gst_signatory_name": "Sir Claude Fernandes",
        "udyam_signatory_name": "Claud Fernandez",
        "signatory_title": "Director",
        "father_name": "Anthony Fernandes",
        "dob": "14/03/1985",
        "gender": "M",
        "marital_status": "Married",
        "director_pan": "ABCDE1234F",
        
        # Corporate Identifiers
        "pan": "ABCDE1234F",
        "gstin": "27ABCDE1234F1Z5",
        "cin": "U27100MH2019PTC329841",
        "incorporation_date": d(-2800),
        "commencement_date": d(-2700),
        "iso_incorporation": iso(-2800),
        
        # Address Details
        "door_no": "Plot 7, Shed 3",
        "premises": "Butibori Industrial Area Phase-II",
        "village_town": "Butibori",
        "city": "Nagpur",
        "state": "MAHARASHTRA",
        "district": "NAGPUR",
        "pincode": "441122",
        "mobile": "9823194850",
        "email": "claude.fabricators@metalworld.com",
        "address_lines": ["Plot 7, Shed 3, Butibori Industrial Area Phase-II", "Nagpur, Maharashtra - 441122"],
        
        # Udyam MSME
        "udyam_no": "UDYAM-MH-33-0044120",
        "udyam_type": "Small",
        "classification_year": "2023-24",
        "activity": "MANUFACTURING",
        "social_category": "GENERAL",
        "nic_2_digit": "25 - Manufacture of fabricated metal products",
        "nic_4_digit": "2511 - Manufacture of structural metal products",
        "nic_5_digit": "25110 - Manufacture of metal structures and parts",
        "udyam_reg_date": d(-2500),
        
        # GST Details
        "gst_liability_date": d(-2600),
        "gst_issue_date": d(-2590),
        "gst_status": "Regular - Active",
        "gst_returns_filed_upto": "Current Month",
        "last_return_filed": iso(-20),
        
        # BIS License
        "bis_cml_no": "CM/L-XX001XX610",
        "bis_product": "ALUMINIUM AND ALUMINIUM ALLOY BARE FOIL FOR FOOD PACKAGING",
        "bis_standard": "IS 15392 : 2003",
        "bis_branch": "Mumbai Branch Office-I",
        "bis_endorsement_no": "Endorsement No. 3 Dated 01-Jun-2022",
        "bis_valid_from": d(-1500),
        "bis_valid_until": d(-600),  # EXPIRED!
        "bis_is_expired": True,
        
        # ESIC
        "esic_registered": True,
        "esic_ip_number": "5209363347",
        "esic_ip_name": "Claude Fernandes",
        "esic_employer_code": "52000170240000911",
        "esic_reg_date": d(-2000),
        "esic_dispensary": "ESIC Dispensary, Butibori, Nagpur",
        
        # EPFO
        "epfo_registered": True,
        "epfo_code": "MH/NGP/0076543",
        "epfo_uan": "100765438810",
        "epfo_coverage_date": d(-2400),
        
        # Financials & Banking
        "bank_name": "ICICI Bank",
        "bank_branch": "Butibori Industrial Branch",
        "bank_account_no": "109805001248",
        "bank_ifsc": "ICIC0001098",
        "micr_code": "440229007",
        "itr_ay": "2024-25",
        "itr_ack_no": "334455667788990",
        "itr_filing_date": d(-380),
        "itr_gti": "1,20,00,000",
        "itr_tax_paid": "18,40,000",
        
        # Debarment / Blacklist
        "blacklisted": True,
        "blacklist_authority": "Maharashtra State PWD & CPCL Procurement Vigilance",
        "blacklist_period": "24 Months (Active until Dec 2026)",
        
        # Declared Tender Attributes
        "declared_attributes": {
            "is_msme": True,
            "is_startup_india": False,
            "annual_turnover_inr": 12000000,
            "local_content_percent_claimed": 62,
            "similar_work_experience_years": 5
        },
        
        "planted_issues": [
            "Signatory name mismatch: 'Mr Claude Fernandes' (PAN) vs 'Sir Claude Fernandes' (GST) vs 'Claud Fernandez' (Udyam)",
            "BIS Licence CM/L-XX001XX610 expired over 600 days ago",
            "Entity flagged on Public Debarment / Vigilance Blacklist (24 months active penalty)"
        ]
    },
    {
        # Persona 5: BPCL / CPCL Oil & Gas Sector Champion Bidder
        "bidder_id": "BID-2026-00505",
        "name": "Apex Petro-Industrial Supplies Pvt Ltd",
        "trade_name": "Apex Petro-Industrial",
        "constitution": "Private Limited Company",
        "profile_summary": "Make In India Class-I Supplier for CPCL/BPCL Refinery Tenders",
        "expected_risk": "LOW",
        "expected_score": 96,
        
        # Signatory
        "signatory_name": "Vikramaditya Singhania",
        "signatory_title": "Chief Executive Officer",
        "father_name": "Mahesh Singhania",
        "dob": "05/09/1975",
        "gender": "M",
        "marital_status": "Married",
        "director_pan": "AAPPS8901M",
        
        # Corporate Identifiers
        "pan": "AAPCA9876K",
        "gstin": "27AAPCA9876K1Z8",
        "cin": "U23201MH2016PTC288419",
        "incorporation_date": d(-3100),
        "commencement_date": d(-3000),
        "iso_incorporation": iso(-3100),
        
        # Address Details
        "door_no": "C-104 & 105",
        "premises": "Petrochemical Industrial Complex, Mahul",
        "village_town": "Chembur East",
        "city": "Mumbai",
        "state": "MAHARASHTRA",
        "district": "MUMBAI SUBURBAN",
        "pincode": "400074",
        "mobile": "9820147890",
        "email": "tenders@apexpetro.com",
        "address_lines": ["C-104 & 105, Petrochemical Industrial Complex", "Mahul Road, Chembur, Mumbai - 400074"],
        
        # Udyam MSME
        "udyam_no": "UDYAM-MH-19-0098412",
        "udyam_type": "Medium",
        "classification_year": "2025-26",
        "activity": "MANUFACTURING",
        "social_category": "GENERAL",
        "nic_2_digit": "24 - Manufacture of basic metals",
        "nic_4_digit": "2431 - Casting of iron and steel",
        "nic_5_digit": "24311 - Manufacture of tubes, pipes and hollow profiles of cast-iron",
        "udyam_reg_date": d(-2800),
        
        # GST Details
        "gst_liability_date": d(-2950),
        "gst_issue_date": d(-2940),
        "gst_status": "Regular - Active",
        "gst_returns_filed_upto": "Current Month",
        "last_return_filed": iso(-12),
        
        # BIS License
        "bis_cml_no": "CM/L-9100452391",
        "bis_product": "SEAMLESS STEEL PIPES & ALLOY PACKAGING FOR REFINERIES",
        "bis_standard": "IS 15392 : 2003",
        "bis_branch": "Mumbai Branch Office-I",
        "bis_endorsement_no": "Endorsement No. 5 Dated 15-Jan-2025",
        "bis_valid_from": d(-200),
        "bis_valid_until": d(550),
        "bis_is_expired": False,
        
        # ESIC
        "esic_registered": True,
        "esic_ip_number": "5209112233",
        "esic_ip_name": "Vikramaditya Singhania",
        "esic_employer_code": "52000334450000122",
        "esic_reg_date": d(-2600),
        "esic_dispensary": "ESIC Hospital, Chembur, Mumbai",
        
        # EPFO
        "epfo_registered": True,
        "epfo_code": "MH/BAN/0045129",
        "epfo_uan": "100451290034",
        "epfo_coverage_date": d(-2900),
        
        # Financials & Banking
        "bank_name": "Punjab National Bank",
        "bank_branch": "Large Corporate Branch, Fort, Mumbai",
        "bank_account_no": "0089002100049123",
        "bank_ifsc": "PUNB0008900",
        "micr_code": "400024019",
        "itr_ay": "2025-26",
        "itr_ack_no": "778899001122334",
        "itr_filing_date": d(-110),
        "itr_gti": "4,95,00,000",
        "itr_tax_paid": "1,12,50,000",
        
        # Declared Tender Attributes
        "declared_attributes": {
            "is_msme": True,
            "is_startup_india": False,
            "annual_turnover_inr": 49500000,
            "local_content_percent_claimed": 82,
            "similar_work_experience_years": 8
        },
        
        "planted_issues": []
    }
]
