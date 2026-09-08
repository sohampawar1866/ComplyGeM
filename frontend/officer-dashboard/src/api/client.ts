import axios from 'axios'
import {
  User,
  Tender,
  Bid,
  ComplianceReport,
  AuditLog,
} from './types'

// Setup Axios instance targeting backend API
export const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
  timeout: 10000,
})

// Local Storage Keys for self-contained mock fallback mode (Bumped to v3 for clean terminology)
export const STORAGE_KEYS = {
  USER: 'complygem_user_v3',
  TENDERS: 'complygem_tenders_v3',
  BIDS: 'complygem_bids_v3',
  REPORTS: 'complygem_reports_v3',
  AUDIT_LOGS: 'complygem_audit_logs_v3',
}

// Dash & special character sanitizer ensuring clean standard hyphens/colons
export function sanitizeDashes<T>(input: T): T {
  if (typeof input === 'string') {
    return input
      .replace(/[\u2014\u2015]/g, '-')
      .replace(/[\u2013]/g, '-')
      .replace(/&mdash;/g, '-')
      .replace(/&ndash;/g, '-') as unknown as T
  }
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeDashes(item)) as unknown as T
  }
  if (input !== null && typeof input === 'object') {
    const res: Record<string, any> = {}
    for (const [k, v] of Object.entries(input)) {
      res[k] = sanitizeDashes(v)
    }
    return res as T
  }
  return input
}

// Intercept Axios responses to clean any em-dashes automatically
api.interceptors.response.use((response) => {
  if (response.data) {
    response.data = sanitizeDashes(response.data)
  }
  return response
})

// -------------------------------------------------------------
// INITIAL SEED DATA (SIH 2026 #26100 - CPCL Manali Refinery Data)
// -------------------------------------------------------------

export const INITIAL_TENDERS: Tender[] = [
  {
    id: 'tnd-cpcl-8842',
    tender_number: 'CPCL/MR/2026/MECH/8842',
    title: 'Annual Turnaround & Hydrocracker Maintenance - Manali Refinery Phase III',
    description:
      'Comprehensive mechanical overhaul, catalyst skimming, high-pressure exchanger tube bundle hydro-jetting, and turnaround inspection for Hydrocracker Unit (HCU) at CPCL Manali Refinery.',
    category: 'Mechanical & Turnaround',
    estimated_value: 185000000, // ₹18.5 Cr
    closing_date: '2026-09-25T17:00:00.000Z',
    status: 'OPEN',
    min_turnover: 50000000, // ₹5.0 Cr
    min_make_in_india_pct: 50,
    mse_preference: true,
    land_border_compliance: true,
    required_documents: [
      'GST Registration Certificate (Active State GSTN)',
      'Permanent Account Number (PAN) Card',
      'Udyam Registration Certificate (if MSE)',
      'Audited Financial Statements (Last 3 FY with UDIN)',
      'Make in India Local Content Declaration (Class-I / II)',
      'Rule 144(xi) Land Border Sharing Compliance Undertaking',
      'Past Experience in Hydrocracker / Refinery Turnarounds',
    ],
    published_at: '2026-08-20T10:00:00.000Z',
    location: 'Manali, Chennai - 600068',
    refinery_unit: 'Hydrocracker Unit (HCU-III)',
  },
  {
    id: 'tnd-cpcl-7719',
    tender_number: 'CPCL/MR/2026/INST/7719',
    title: 'Supply & Commissioning of Smart IoT Flowmeters and Online Emission Analyzers',
    description:
      'Turnkey procurement, installation, and cloud-integration of SIL-3 certified ultrasonic flare gas flowmeters and continuous emission monitoring systems (CEMS) as mandated by CPCB & TNPCB.',
    category: 'Instrumentation & IoT',
    estimated_value: 42000000, // ₹4.2 Cr
    closing_date: '2026-09-18T15:00:00.000Z',
    status: 'OPEN',
    min_turnover: 15000000, // ₹1.5 Cr
    min_make_in_india_pct: 60,
    mse_preference: true,
    land_border_compliance: true,
    required_documents: [
      'GST Registration Certificate',
      'PAN Card',
      'OEM Authorization / Make in India Content Certificate',
      'SIL-3 Safety Integrity Certification',
      'Audited Annual Balance Sheet with UDIN',
      'Rule 144(xi) Land Border Undertaking',
    ],
    published_at: '2026-08-28T11:30:00.000Z',
    location: 'Manali, Chennai - 600068',
    refinery_unit: 'Environmental & Flare Monitoring Block',
  },
  {
    id: 'tnd-cpcl-3301',
    tender_number: 'CPCL/MR/2026/CHEM/3301',
    title: 'Procurement of High-Grade Desulfurization Catalysts for Diesel Hydrotreater (DHDT)',
    description:
      'Supply of 120 Metric Tonnes of Ni-Mo/Co-Mo alumina-supported catalyst for producing Ultra-Low Sulfur Diesel conforming to BS-VI Stage II fuel specifications at 10.5 MMTPA facility.',
    category: 'Chemicals & Catalysts',
    estimated_value: 320000000, // ₹32.0 Cr
    closing_date: '2026-10-05T16:00:00.000Z',
    status: 'OPEN',
    min_turnover: 100000000, // ₹10.0 Cr
    min_make_in_india_pct: 50,
    mse_preference: false,
    land_border_compliance: true,
    required_documents: [
      'GST Registration Certificate',
      'PAN Card',
      'Catalyst Quality Assurance Certificate (ASTM/ISO)',
      'Audited Financial Statements (Last 3 FY)',
      'Rule 144(xi) Land Border Compliance Undertaking',
      'Make in India Class-I Supplier Certificate',
    ],
    published_at: '2026-09-01T09:00:00.000Z',
    location: 'Manali, Chennai - 600068',
    refinery_unit: 'DHDT & Sulfur Recovery Unit (SRU)',
  },
  {
    id: 'tnd-cpcl-1109',
    tender_number: 'CPCL/MR/2026/CIVIL/1109',
    title: 'Refurbishment of Crude Storage Tanks (T-101 to T-104) Bund Wall Structures',
    description:
      'Civil retrofitting, epoxy coating, leak containment berm reinforcement, and storm drainage renovation for crude tank farm facility adhering to OISD-118 norms.',
    category: 'Civil Infrastructure',
    estimated_value: 68000000, // ₹6.8 Cr
    closing_date: '2026-09-14T14:00:00.000Z',
    status: 'OPEN',
    min_turnover: 20000000, // ₹2.0 Cr
    min_make_in_india_pct: 70,
    mse_preference: true,
    land_border_compliance: true,
    required_documents: [
      'GST Certificate',
      'PAN Card',
      'Udyam Registration Certificate',
      'Audited Financial Accounts with CA UDIN',
      'Class-I Local Content Declaration',
      'Rule 144(xi) Land Border Affidavit',
    ],
    published_at: '2026-08-15T12:00:00.000Z',
    location: 'Manali, Chennai - 600068',
    refinery_unit: 'Crude Tank Farm (CTF)',
  },
]

export const INITIAL_BIDS: Bid[] = [
  {
    id: 'bid-001-lt',
    tender_id: 'tnd-cpcl-8842',
    tender_title: 'Annual Turnaround & Hydrocracker Maintenance - Manali Refinery Phase III',
    tender_number: 'CPCL/MR/2026/MECH/8842',
    bidder_id: 'usr-bidder-01',
    company_name: 'Larsen & Toubro Heavy Engineering Ltd',
    contact_person: 'Er. S. Venkataraman',
    email: 'tenders.heavy@larsentoubro.com',
    phone: '+91 98401 23456',
    gstin: '33AABCL1234F1Z5',
    pan: 'AABCL1234F',
    udyam_registration: 'UDYAM-TN-02-0044521',
    annual_turnover: 1840000000, // ₹184 Cr
    make_in_india_pct: 68,
    land_border_declaration: true,
    status: 'QUALIFIED',
    submitted_at: '2026-08-25T14:30:00.000Z',
    documents: [
      { doc_type: 'GST_CERTIFICATE', file_name: 'LT_GST_Registration_TamilNadu.pdf', file_size: '1.4 MB' },
      { doc_type: 'PAN_CARD', file_name: 'LT_Corporate_PAN.pdf', file_size: '420 KB' },
      { doc_type: 'AUDITED_BALANCE_SHEET', file_name: 'LT_Audited_Accounts_FY25_UDIN.pdf', file_size: '4.8 MB' },
      { doc_type: 'MII_DECLARATION', file_name: 'LT_MakeInIndia_LocalContent_Affidavit.pdf', file_size: '890 KB' },
      { doc_type: 'LAND_BORDER_UNDERTAKING', file_name: 'LT_Rule144xi_Compliance_Declaration.pdf', file_size: '650 KB' },
    ],
    compliance_score: 98,
    risk_level: 'LOW',
    compliance_report_id: 'rep-001',
  },
  {
    id: 'bid-002-apex',
    tender_id: 'tnd-cpcl-8842',
    tender_title: 'Annual Turnaround & Hydrocracker Maintenance - Manali Refinery Phase III',
    tender_number: 'CPCL/MR/2026/MECH/8842',
    bidder_id: 'usr-bidder-02',
    company_name: 'Apex Piping & Valves India Pvt Ltd',
    contact_person: 'Vikram Shenoy',
    email: 'bidder@apexvalves.com',
    phone: '+91 97910 88231',
    gstin: '33AABCA9876Q1Z2',
    pan: 'AABCA9876Q',
    udyam_registration: 'UDYAM-TN-03-0012988',
    annual_turnover: 65000000, // Declared ₹6.5 Cr
    make_in_india_pct: 45, // Below 50% min!
    land_border_declaration: true,
    status: 'UNDER_REVIEW',
    submitted_at: '2026-09-02T16:15:00.000Z',
    documents: [
      { doc_type: 'GST_CERTIFICATE', file_name: 'Apex_GST_Certificate.pdf', file_size: '980 KB' },
      { doc_type: 'PAN_CARD', file_name: 'Apex_PAN_Card.pdf', file_size: '310 KB' },
      { doc_type: 'AUDITED_BALANCE_SHEET', file_name: 'Apex_Financial_Report_FY25.pdf', file_size: '2.1 MB' },
      { doc_type: 'MII_DECLARATION', file_name: 'Apex_MII_Self_Declaration.pdf', file_size: '540 KB' },
      { doc_type: 'LAND_BORDER_UNDERTAKING', file_name: 'Apex_Land_Border_Clause_Undertaking.pdf', file_size: '410 KB' },
    ],
    compliance_score: 64,
    risk_level: 'HIGH',
    compliance_report_id: 'rep-002',
  },
  {
    id: 'bid-003-global',
    tender_id: 'tnd-cpcl-3301',
    tender_title: 'Procurement of High-Grade Desulfurization Catalysts for Diesel Hydrotreater (DHDT)',
    tender_number: 'CPCL/MR/2026/CHEM/3301',
    bidder_id: 'usr-bidder-03',
    company_name: 'Orient Petrochem Solutions FZE',
    contact_person: 'Farhan Al-Qasim',
    email: 'tenders@orientpetrochem.ae',
    phone: '+971 50 123 4567',
    gstin: '27AABCO4321K1ZM',
    pan: 'AABCO4321K',
    annual_turnover: 350000000,
    make_in_india_pct: 35,
    land_border_declaration: false,
    status: 'DISQUALIFIED',
    submitted_at: '2026-09-04T11:20:00.000Z',
    documents: [
      { doc_type: 'GST_CERTIFICATE', file_name: 'Orient_GSTN_Registration.pdf', file_size: '1.1 MB' },
      { doc_type: 'PAN_CARD', file_name: 'Orient_PAN.pdf', file_size: '450 KB' },
      { doc_type: 'AUDITED_BALANCE_SHEET', file_name: 'Orient_Audited_Accounts_2025.pdf', file_size: '3.9 MB' },
      { doc_type: 'MII_DECLARATION', file_name: 'Orient_MII_Declaration.pdf', file_size: '620 KB' },
    ],
    compliance_score: 38,
    risk_level: 'HIGH',
    compliance_report_id: 'rep-003',
  },
]

export const INITIAL_REPORTS: Record<string, ComplianceReport> = {
  'rep-001': {
    id: 'rep-001',
    bid_id: 'bid-001-lt',
    tender_id: 'tnd-cpcl-8842',
    overall_score: 98,
    status: 'COMPLIANT',
    risk_level: 'LOW',
    verified_at: '2026-08-25T14:35:12.000Z',
    ocr_extracted: {
      company_name: 'Larsen & Toubro Heavy Engineering Limited',
      gstin: '33AABCL1234F1Z5',
      pan: 'AABCL1234F',
      udyam: 'UDYAM-TN-02-0044521',
      turnover: 1840000000,
      turnover_fy: 'FY 2024-25',
      ca_membership_no: '048291',
      ca_udinn: '25048291BGHYTR1982',
      mii_percentage: 68,
      land_border_clause_met: true,
    },
    gov_records: {
      gstn: {
        legal_name: 'LARSEN & TOUBRO HEAVY ENGINEERING LIMITED',
        trade_name: 'L&T HEAVY ENGINEERING',
        status: 'ACTIVE',
        taxpayer_type: 'REGULAR',
        registration_date: '01/07/2017',
        state: 'Tamil Nadu (33)',
      },
      udyam: {
        enterprise_name: 'LARSEN & TOUBRO HEAVY ENGINEERING LIMITED',
        category: 'MEDIUM ENTERPRISE',
        major_activity: 'MANUFACTURING',
        valid: true,
        nic_code: '28132 - Manufacture of other pumps, compressors, taps and valves',
      },
      pan: {
        holder_name: 'LARSEN & TOUBRO HEAVY ENGINEERING LIMITED',
        status: 'VALID & OPERATIVE',
        pan_type: 'COMPANY',
        aadhaar_linked: true,
      },
    },
    discrepancies: [],
    officer_decision: {
      decision: 'QUALIFIED',
      officer_name: 'Shri Rajesh Kumar (DGM - Procurement, CPCL)',
      comments:
        'All statutory documents verified against live GSTN & Udyam portals. Financial turnover and MII threshold meet CPCL Turnaround tender requirements.',
      decided_at: '2026-08-26T10:15:00.000Z',
    },
  },
  'rep-002': {
    id: 'rep-002',
    bid_id: 'bid-002-apex',
    tender_id: 'tnd-cpcl-8842',
    overall_score: 64,
    status: 'FLAGGED',
    risk_level: 'HIGH',
    verified_at: '2026-09-02T16:20:45.000Z',
    ocr_extracted: {
      company_name: 'Apex Piping & Valves India Private Limited',
      gstin: '33AABCA9876Q1Z2',
      pan: 'AABCA9876Q',
      udyam: 'UDYAM-TN-03-0012988',
      turnover: 32000000, // Extracted from CA report shows ₹3.2 Cr, but declared ₹6.5 Cr!
      turnover_fy: 'FY 2024-25',
      ca_membership_no: '091234',
      ca_udinn: '25091234INVALID001',
      mii_percentage: 45,
      land_border_clause_met: true,
    },
    gov_records: {
      gstn: {
        legal_name: 'APEX PIPING AND VALVES INDIA PRIVATE LIMITED',
        trade_name: 'APEX VALVES',
        status: 'ACTIVE',
        taxpayer_type: 'REGULAR',
        registration_date: '15/09/2019',
        state: 'Tamil Nadu (33)',
      },
      udyam: {
        enterprise_name: 'APEX PIPING AND VALVES INDIA PRIVATE LIMITED',
        category: 'SMALL ENTERPRISE',
        major_activity: 'MANUFACTURING',
        valid: true,
        nic_code: '28131 - Manufacture of valves',
      },
      pan: {
        holder_name: 'APEX PIPING AND VALVES INDIA PRIVATE LIMITED',
        status: 'VALID & OPERATIVE',
        pan_type: 'COMPANY',
        aadhaar_linked: true,
      },
    },
    discrepancies: [
      {
        field: 'Annual Average Turnover',
        declared: '₹6,50,00,000 (₹6.50 Cr)',
        extracted_ocr: '₹3,20,00,000 (₹3.20 Cr)',
        gov_record: 'ITR-6 Audited Revenue: ₹3,18,50,000',
        severity: 'CRITICAL',
        description:
          'CRITICAL MISMATCH: Declared turnover (₹6.5 Cr) exceeds verified audited financial statements (₹3.2 Cr). Fails tender minimum turnover threshold of ₹5.0 Cr.',
      },
      {
        field: 'Make in India (MII) Local Content %',
        declared: '52% (Declared Class-I)',
        extracted_ocr: '45% (Extracted from Annexure-B)',
        gov_record: 'Self-certified declaration: 45%',
        severity: 'HIGH',
        description:
          'Local Content percentage extracted (45%) is below the tender mandatory minimum Class-I threshold of 50%. Qualifies only as Class-II Local Supplier.',
      },
      {
        field: 'Chartered Accountant UDIN',
        declared: '25091234BGHYTR1100',
        extracted_ocr: '25091234INVALID001',
        gov_record: 'ICAI UDIN Portal: UNREGISTERED / NOT FOUND',
        severity: 'CRITICAL',
        description:
          'UDIN on the submitted Net Worth & Turnover Certificate could not be verified on the ICAI Portal. Potential uncertified document.',
      },
    ],
  },
  'rep-003': {
    id: 'rep-003',
    bid_id: 'bid-003-global',
    tender_id: 'tnd-cpcl-3301',
    overall_score: 38,
    status: 'NON_COMPLIANT',
    risk_level: 'HIGH',
    verified_at: '2026-09-04T11:24:00.000Z',
    ocr_extracted: {
      company_name: 'Orient Petrochem Solutions FZE',
      gstin: '27AABCO4321K1ZM',
      pan: 'AABCO4321K',
      turnover: 350000000,
      turnover_fy: 'FY 2024-25',
      mii_percentage: 35,
      land_border_clause_met: false,
    },
    gov_records: {
      gstn: {
        legal_name: 'ORIENT PETROCHEM SOLUTIONS PRIVATE LIMITED',
        trade_name: 'ORIENT PETROCHEM',
        status: 'ACTIVE',
        taxpayer_type: 'REGULAR',
        registration_date: '04/11/2021',
        state: 'Maharashtra (27)',
      },
      pan: {
        holder_name: 'ORIENT PETROCHEM SOLUTIONS PRIVATE LIMITED',
        status: 'VALID & OPERATIVE',
        pan_type: 'COMPANY',
      },
    },
    discrepancies: [
      {
        field: 'Rule 144(xi) Land Border Sharing Compliance',
        declared: 'No Land Border Beneficial Ownership',
        extracted_ocr: 'Parent Entity FZE incorporates beneficial shareholding from border nation',
        gov_record: 'MCA-21 Foreign Beneficial Ownership disclosure: Flagged',
        severity: 'CRITICAL',
        description:
          'Beneficial ownership structure violates Ministry of Finance OM No. F.18/37/2020-PPD (Rule 144(xi) GFR 2017). Mandatory Registration with Competent Authority (DPIIT) is missing.',
      },
      {
        field: 'Make in India Local Content',
        declared: '50% (Class-I)',
        extracted_ocr: '35% (Imported catalysts from UAE/China)',
        gov_record: 'Customs ICEGATE bill of entry data: 65% imported',
        severity: 'HIGH',
        description: 'Local content is 35%, which is non-compliant with the tender minimum requirement of 50%.',
      },
    ],
    officer_decision: {
      decision: 'DISQUALIFIED',
      officer_name: 'Shri Rajesh Kumar (DGM - Procurement, CPCL)',
      comments:
        'Disqualified under GFR Rule 144(xi) Land Border restrictions and failure to meet Class-I Local Content requirement.',
      decided_at: '2026-09-04T15:00:00.000Z',
    },
  },
}

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-001',
    timestamp: '2026-09-04T15:00:12.441Z',
    action: 'OFFICER_DECISION_SUBMITTED',
    actor: 'Shri Rajesh Kumar (DGM Procurement)',
    actor_role: 'officer',
    entity_type: 'BID_DECISION',
    entity_id: 'bid-003-global',
    ip_address: '10.14.22.84 (CPCL Intranet)',
    details: 'Rendered decision: DISQUALIFIED. Grounds: Rule 144(xi) Land Border restriction non-compliance.',
  },
  {
    id: 'log-002',
    timestamp: '2026-09-04T11:24:02.109Z',
    action: 'COMPLIANCE_EVALUATION_COMPLETED',
    actor: 'ComplyGeM Verification System',
    actor_role: 'system',
    entity_type: 'COMPLIANCE_REPORT',
    entity_id: 'rep-003',
    ip_address: '127.0.0.1',
    details: 'Verified 5 uploaded certificates. Detected 2 critical discrepancies. Composite score: 38/100.',
  },
  {
    id: 'log-003',
    timestamp: '2026-09-02T16:20:47.882Z',
    action: 'DISCREPANCY_FLAG_TRIGGERED',
    actor: 'ComplyGeM Cross-Verification RuleEngine',
    actor_role: 'system',
    entity_type: 'BID_EVALUATION',
    entity_id: 'bid-002-apex',
    ip_address: '127.0.0.1',
    details: 'Turnover mismatch detected: Declared ₹6.5 Cr vs Audited Balance Sheet ₹3.2 Cr.',
  },
  {
    id: 'log-004',
    timestamp: '2026-09-02T16:15:22.000Z',
    action: 'BID_SUBMISSION_DIGITALLY_RECORDED',
    actor: 'Vikram Shenoy (Apex Piping & Valves)',
    actor_role: 'bidder',
    entity_type: 'BID_SUBMISSION',
    entity_id: 'bid-002-apex',
    ip_address: '49.207.182.91',
    details: 'Bid proposal submitted with 5 certificates and statutory undertakings.',
  },
  {
    id: 'log-005',
    timestamp: '2026-08-26T10:15:33.120Z',
    action: 'OFFICER_DECISION_SUBMITTED',
    actor: 'Shri Rajesh Kumar (DGM Procurement)',
    actor_role: 'officer',
    entity_type: 'BID_DECISION',
    entity_id: 'bid-001-lt',
    ip_address: '10.14.22.84 (CPCL Intranet)',
    details: 'Rendered decision: QUALIFIED. Score 98/100 passed all statutory criteria.',
  },
]

// -------------------------------------------------------------
// LOCAL STORAGE STORE HELPERS
// -------------------------------------------------------------

function getStored<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key)
    if (!item) return sanitizeDashes(fallback)
    const sanitizedRaw = item
      .replace(/[\u2014\u2015]/g, '-')
      .replace(/[\u2013]/g, '-')
      .replace(/&mdash;/g, '-')
      .replace(/&ndash;/g, '-')
    const parsed = JSON.parse(sanitizedRaw)
    return sanitizeDashes(parsed)
  } catch {
    return sanitizeDashes(fallback)
  }
}

function setStored<T>(key: string, value: T): void {
  try {
    const sanitized = sanitizeDashes(value)
    localStorage.setItem(key, JSON.stringify(sanitized))
  } catch (err) {
    console.warn(`Failed saving to localStorage key "${key}":`, err)
  }
}

// -------------------------------------------------------------
// RUNTIME CLEANER: Purge legacy keys containing uncleaned em-dashes
// -------------------------------------------------------------
try {
  const LEGACY_STORAGE_KEYS = [
    'complygem_user',
    'complygem_tenders',
    'complygem_bids',
    'complygem_reports',
    'complygem_audit_logs',
  ]
  for (const legacyKey of LEGACY_STORAGE_KEYS) {
    localStorage.removeItem(legacyKey)
  }

  // Also purge any lingering complygem_* keys that do not match the current v2 keys
  const validKeys = new Set(Object.values(STORAGE_KEYS))
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i)
    if (k && k.startsWith('complygem_') && !validKeys.has(k)) {
      localStorage.removeItem(k)
    }
  }
} catch {
  // Ignore in environments without window.localStorage
}

// Initialise storage if absent
if (!localStorage.getItem(STORAGE_KEYS.TENDERS)) {
  setStored(STORAGE_KEYS.TENDERS, INITIAL_TENDERS)
}
if (!localStorage.getItem(STORAGE_KEYS.BIDS)) {
  setStored(STORAGE_KEYS.BIDS, INITIAL_BIDS)
}
if (!localStorage.getItem(STORAGE_KEYS.REPORTS)) {
  setStored(STORAGE_KEYS.REPORTS, INITIAL_REPORTS)
}
if (!localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS)) {
  setStored(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS)
}

// Default demo users
export const DEMO_OFFICER: User = {
  id: 'usr-officer-01',
  name: 'Shri Rajesh Kumar',
  email: 'rajesh.kumar@cpcl.co.in',
  role: 'officer',
  officer_department: 'Procurement & Contracts Dept, Manali Refinery',
  officer_designation: 'Deputy General Manager (DGM)',
  is_verified: true,
}

export const DEMO_BIDDER: User = {
  id: 'usr-bidder-02',
  name: 'Vikram Shenoy',
  company_name: 'Apex Piping & Valves India Pvt Ltd',
  email: 'bidder@apexvalves.com',
  role: 'bidder',
  gstin: '33AABCA9876Q1Z2',
  pan_number: 'AABCA9876Q',
  phone: '+91 97910 88231',
  is_verified: true,
}

// -------------------------------------------------------------
// UNIFIED CLIENT METHODS (With Live API + Automatic Mock Fallback)
// -------------------------------------------------------------

export const apiClient = {
  // Authentication
  async getCurrentUser(): Promise<User | null> {
    try {
      const res = await api.get('/auth/me')
      if (res.data?.data) {
        return res.data.data
      }
    } catch {
      // Offline fallback
    }
    return getStored<User | null>(STORAGE_KEYS.USER, DEMO_OFFICER)
  },

  async login(role: 'bidder' | 'officer', credentials: { email: string; password?: string }): Promise<User> {
    try {
      const endpoint = role === 'officer' ? '/auth/officer/login' : '/auth/bidder/login'
      const res = await api.post(endpoint, credentials)
      if (res.data?.data?.user) {
        setStored(STORAGE_KEYS.USER, res.data.data.user)
        return res.data.data.user
      }
    } catch {
      // Offline fallback
    }

    const user = role === 'officer' ? { ...DEMO_OFFICER, email: credentials.email } : { ...DEMO_BIDDER, email: credentials.email }
    setStored(STORAGE_KEYS.USER, user)
    return user
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout')
    } catch {
      // offline
    }
    localStorage.removeItem(STORAGE_KEYS.USER)
  },

  switchDemoUser(role: 'bidder' | 'officer'): User {
    const user = role === 'officer' ? DEMO_OFFICER : DEMO_BIDDER
    setStored(STORAGE_KEYS.USER, user)
    return user
  },

  // Tenders
  async getTenders(): Promise<Tender[]> {
    try {
      const res = await api.get('/tenders')
      if (res.data?.data && Array.isArray(res.data.data)) {
        return res.data.data
      }
    } catch {
      // Offline fallback
    }
    return getStored<Tender[]>(STORAGE_KEYS.TENDERS, INITIAL_TENDERS)
  },

  async getTenderById(id: string): Promise<Tender | null> {
    try {
      const res = await api.get(`/tenders/${id}`)
      if (res.data?.data) {
        return res.data.data
      }
    } catch {
      // offline
    }
    const list = getStored<Tender[]>(STORAGE_KEYS.TENDERS, INITIAL_TENDERS)
    return list.find((t) => t.id === id) || null
  },

  async createTender(tenderData: Partial<Tender>): Promise<Tender> {
    try {
      const res = await api.post('/tenders/create', tenderData)
      if (res.data?.data) {
        return res.data.data
      }
    } catch {
      // offline
    }

    const currentTenders = getStored<Tender[]>(STORAGE_KEYS.TENDERS, INITIAL_TENDERS)
    const newTender: Tender = {
      id: `tnd-cpcl-${Date.now().toString().slice(-4)}`,
      tender_number: tenderData.tender_number || `CPCL/MR/2026/GEN/${Math.floor(1000 + Math.random() * 9000)}`,
      title: tenderData.title || 'General Refinery Procurement',
      description: tenderData.description || '',
      category: tenderData.category || 'Mechanical',
      estimated_value: Number(tenderData.estimated_value) || 10000000,
      closing_date: tenderData.closing_date || new Date(Date.now() + 14 * 86400000).toISOString(),
      status: 'OPEN',
      min_turnover: Number(tenderData.min_turnover) || 5000000,
      min_make_in_india_pct: Number(tenderData.min_make_in_india_pct) || 50,
      mse_preference: Boolean(tenderData.mse_preference),
      land_border_compliance: Boolean(tenderData.land_border_compliance),
      required_documents: tenderData.required_documents || [
        'GST Registration Certificate',
        'PAN Card',
        'Audited Financial Balance Sheets',
        'Make in India Declaration',
        'Rule 144(xi) Land Border Compliance Affidavit',
      ],
      published_at: new Date().toISOString(),
      location: 'Manali, Chennai - 600068',
      refinery_unit: tenderData.refinery_unit || 'Manali Refinery Main Complex',
    }

    currentTenders.unshift(newTender)
    setStored(STORAGE_KEYS.TENDERS, currentTenders)

    // Log to audit
    this.addAuditLog({
      action: 'TENDER_PUBLISHED',
      actor: 'Shri Rajesh Kumar (DGM)',
      actor_role: 'officer',
      entity_type: 'TENDER',
      entity_id: newTender.id,
      details: `Published tender: ${newTender.tender_number} - ${newTender.title}`,
    })

    return newTender
  },

  // Bids
  async submitBid(bidData: Partial<Bid>): Promise<Bid> {
    try {
      const payload = {
        ...bidData,
        bidder_id: bidData.bidder_id || 'usr-bidder-02',
        tender_id: bidData.tender_id || 'tnd-cpcl-8842',
        documents: (bidData.documents || []).map((d: any) => d.id || d._id || d.doc_type),
        declared_attributes: {
          is_msme: Boolean(bidData.udyam_registration),
          is_startup_india: false,
          annual_turnover_inr: Number(bidData.annual_turnover) || 0,
          local_content_percent_claimed: Number(bidData.make_in_india_pct) || 0,
          similar_work_experience_years: 5,
        },
      }
      const res = await api.post('/bids/submit', payload)
      if (res.data?.data) {
        return res.data.data
      }
    } catch {
      // offline
    }

    const currentBids = getStored<Bid[]>(STORAGE_KEYS.BIDS, INITIAL_BIDS)
    const bidId = `bid-${Date.now().toString().slice(-4)}-sub`
    const repId = `rep-${Date.now().toString().slice(-4)}`

    // Determine compliance simulation based on declared turnover and MII%
    const minTurnover = 50000000
    const declaredTurnover = Number(bidData.annual_turnover) || 0
    const miiPct = Number(bidData.make_in_india_pct) || 0
    const isLandBorderMet = Boolean(bidData.land_border_declaration)

    const isTurnoverPass = declaredTurnover >= minTurnover
    const isMiiPass = miiPct >= 50
    const score = (isTurnoverPass ? 50 : 20) + (isMiiPass ? 30 : 15) + (isLandBorderMet ? 20 : 0)

    const newBid: Bid = {
      id: bidId,
      tender_id: bidData.tender_id || 'tnd-cpcl-8842',
      tender_title: bidData.tender_title || 'Annual Turnaround Maintenance',
      tender_number: bidData.tender_number || 'CPCL/MR/2026/MECH/8842',
      bidder_id: bidData.bidder_id || 'usr-bidder-02',
      company_name: bidData.company_name || 'Apex Piping & Valves India Pvt Ltd',
      contact_person: bidData.contact_person || 'Vikram Shenoy',
      email: bidData.email || 'bidder@apexvalves.com',
      phone: bidData.phone || '+91 97910 88231',
      gstin: bidData.gstin || '33AABCA9876Q1Z2',
      pan: bidData.pan || 'AABCA9876Q',
      udyam_registration: bidData.udyam_registration || 'UDYAM-TN-03-0012988',
      annual_turnover: declaredTurnover,
      make_in_india_pct: miiPct,
      land_border_declaration: isLandBorderMet,
      status: 'UNDER_REVIEW',
      submitted_at: new Date().toISOString(),
      documents: bidData.documents || [
        { doc_type: 'GST_CERTIFICATE', file_name: 'GST_Certificate_33AABCA9876Q1Z2.pdf', file_size: '1.2 MB' },
        { doc_type: 'PAN_CARD', file_name: 'PAN_Card_Apex.pdf', file_size: '340 KB' },
        { doc_type: 'AUDITED_BALANCE_SHEET', file_name: 'Audited_Balance_Sheet_FY25.pdf', file_size: '3.4 MB' },
        { doc_type: 'MII_DECLARATION', file_name: 'Make_In_India_Declaration_Annexure.pdf', file_size: '610 KB' },
        { doc_type: 'LAND_BORDER_UNDERTAKING', file_name: 'GFR_Rule144xi_Compliance_Undertaking.pdf', file_size: '480 KB' },
      ],
      compliance_score: score,
      risk_level: score >= 85 ? 'LOW' : score >= 60 ? 'MEDIUM' : 'HIGH',
      compliance_report_id: repId,
    }

    currentBids.unshift(newBid)
    setStored(STORAGE_KEYS.BIDS, currentBids)

    // Also synthesize a compliance report for the inspector
    const currentReports = getStored<Record<string, ComplianceReport>>(STORAGE_KEYS.REPORTS, INITIAL_REPORTS)
    const report: ComplianceReport = {
      id: repId,
      bid_id: bidId,
      tender_id: newBid.tender_id,
      overall_score: score,
      status: score >= 85 ? 'COMPLIANT' : 'FLAGGED',
      risk_level: score >= 85 ? 'LOW' : score >= 60 ? 'MEDIUM' : 'HIGH',
      verified_at: new Date().toISOString(),
      ocr_extracted: {
        company_name: newBid.company_name,
        gstin: newBid.gstin,
        pan: newBid.pan,
        udyam: newBid.udyam_registration,
        turnover: declaredTurnover * 0.9, // slight delta for verification simulation
        turnover_fy: 'FY 2024-25',
        ca_membership_no: '098112',
        ca_udinn: '25098112BHJK1234',
        mii_percentage: miiPct,
        land_border_clause_met: isLandBorderMet,
      },
      gov_records: {
        gstn: {
          legal_name: newBid.company_name.toUpperCase(),
          status: 'ACTIVE',
          taxpayer_type: 'REGULAR',
          registration_date: '10/10/2018',
          state: 'Tamil Nadu (33)',
        },
        pan: {
          holder_name: newBid.company_name.toUpperCase(),
          status: 'VALID & OPERATIVE',
          pan_type: 'COMPANY',
        },
      },
      discrepancies: isTurnoverPass
        ? []
        : [
            {
              field: 'Audited Financial Turnover',
              declared: `₹${(declaredTurnover / 10000000).toFixed(2)} Cr`,
              extracted_ocr: `₹${((declaredTurnover * 0.9) / 10000000).toFixed(2)} Cr`,
              gov_record: `ITR-6 Verified: ₹${((declaredTurnover * 0.88) / 10000000).toFixed(2)} Cr`,
              severity: 'CRITICAL',
              description: 'Reported turnover is below required threshold for this tender value.',
            },
          ],
    }

    currentReports[repId] = report
    setStored(STORAGE_KEYS.REPORTS, currentReports)

    this.addAuditLog({
      action: 'BID_SUBMISSION_RECORDED',
      actor: newBid.contact_person,
      actor_role: 'bidder',
      entity_type: 'BID',
      entity_id: newBid.id,
      details: `Submitted bid for ${newBid.tender_number} (${newBid.company_name}).`,
    })

    return newBid
  },

  async getMyBids(): Promise<Bid[]> {
    try {
      const res = await api.get('/bids/my-bids')
      if (res.data?.data && Array.isArray(res.data.data)) {
        return res.data.data
      }
    } catch {
      // offline
    }
    return getStored<Bid[]>(STORAGE_KEYS.BIDS, INITIAL_BIDS)
  },

  async getAllBids(): Promise<Bid[]> {
    try {
      const res = await api.get('/bids')
      if (res.data?.data && Array.isArray(res.data.data)) {
        return res.data.data
      }
    } catch {
      // offline
    }
    return getStored<Bid[]>(STORAGE_KEYS.BIDS, INITIAL_BIDS)
  },

  async getBidById(bidId: string): Promise<Bid | null> {
    try {
      const res = await api.get(`/bids/${bidId}`)
      if (res.data?.data) {
        return res.data.data
      }
    } catch {
      // offline
    }
    const bids = getStored<Bid[]>(STORAGE_KEYS.BIDS, INITIAL_BIDS)
    return bids.find((b) => b.id === bidId) || null
  },

  // Compliance & Inspection
  async getComplianceReport(bidIdOrBidderId: string): Promise<ComplianceReport | null> {
    try {
      const res = await api.get(`/compliance/report/${bidIdOrBidderId}`)
      if (res.data?.data) {
        return res.data.data
      }
    } catch {
      try {
        const bid = await this.getBidById(bidIdOrBidderId)
        if (bid?.bidder_id) {
          const res2 = await api.get(`/compliance/report/${bid.bidder_id}`)
          if (res2.data?.data) return res2.data.data
        }
      } catch {}
    }
    const reports = getStored<Record<string, ComplianceReport>>(STORAGE_KEYS.REPORTS, INITIAL_REPORTS)
    // Lookup by bidId or direct key
    const match = Object.values(reports).find((r) => r.bid_id === bidIdOrBidderId || r.id === bidIdOrBidderId)
    return match || reports['rep-002']
  },

  async submitDecision(
    reportId: string,
    decision: 'QUALIFIED' | 'DISQUALIFIED' | 'CLARIFICATION_REQUIRED',
    comments: string,
    officerName = 'Shri Rajesh Kumar (DGM Procurement)'
  ): Promise<ComplianceReport> {
    try {
      const finalDecision = decision === 'QUALIFIED' ? 'Qualified' : 'Disqualified'
      const res = await api.patch(`/compliance/decision/${reportId}`, { finalDecision, decision, comments })
      if (res.data?.data) {
        return res.data.data
      }
    } catch {
      // offline
    }

    const reports = getStored<Record<string, ComplianceReport>>(STORAGE_KEYS.REPORTS, INITIAL_REPORTS)
    const report = reports[reportId] || Object.values(reports).find((r) => r.bid_id === reportId)

    if (report) {
      report.officer_decision = {
        decision,
        officer_name: officerName,
        comments,
        decided_at: new Date().toISOString(),
      }
      reports[report.id] = report
      setStored(STORAGE_KEYS.REPORTS, reports)

      // Update Bid Status accordingly
      const bids = getStored<Bid[]>(STORAGE_KEYS.BIDS, INITIAL_BIDS)
      const bid = bids.find((b) => b.id === report.bid_id)
      if (bid) {
        bid.status = decision === 'QUALIFIED' ? 'QUALIFIED' : decision === 'DISQUALIFIED' ? 'DISQUALIFIED' : 'UNDER_REVIEW'
        setStored(STORAGE_KEYS.BIDS, bids)
      }

      this.addAuditLog({
        action: 'OFFICER_DECISION_SUBMITTED',
        actor: officerName,
        actor_role: 'officer',
        entity_type: 'BID_DECISION',
        entity_id: report.bid_id,
        details: `Rendered evaluation decision: ${decision}. Remarks: ${comments}`,
      })

      return report
    }

    throw new Error('Compliance report not found')
  },

  // Gov Mock Lookups (GSTN / Udyam / PAN)
  async verifyGstn(gstin: string) {
    try {
      const res = await api.get(`/gov/gstn/${gstin}`)
      if (res.data?.data) return res.data.data
    } catch {
      // offline
    }
    // Realistic simulation
    return {
      gstin: gstin.toUpperCase(),
      legal_name: 'APEX PIPING AND VALVES INDIA PRIVATE LIMITED',
      trade_name: 'APEX VALVES',
      status: 'ACTIVE',
      taxpayer_type: 'REGULAR',
      registration_date: '15/09/2019',
      state: 'Tamil Nadu (33)',
      principal_place_of_business: 'Plot 44, SIDCO Industrial Estate, Ambattur, Chennai - 600098',
    }
  },

  async verifyUdyam(udyamNo: string) {
    try {
      const res = await api.get(`/gov/udyam/${udyamNo}`)
      if (res.data?.data) return res.data.data
    } catch {
      // offline
    }
    return {
      udyam_number: udyamNo.toUpperCase(),
      enterprise_name: 'APEX PIPING AND VALVES INDIA PRIVATE LIMITED',
      category: 'SMALL ENTERPRISE',
      major_activity: 'MANUFACTURING',
      valid: true,
      nic_code: '28131 - Manufacture of valves',
      date_of_commencement: '12/03/2019',
    }
  },

  async verifyPan(pan: string) {
    try {
      const res = await api.get(`/gov/pan/${pan}`)
      if (res.data?.data) return res.data.data
    } catch {
      // offline
    }
    return {
      pan: pan.toUpperCase(),
      holder_name: 'APEX PIPING AND VALVES INDIA PRIVATE LIMITED',
      status: 'VALID & OPERATIVE',
      pan_type: 'COMPANY',
      aadhaar_seeding_status: 'NOT APPLICABLE (COMPANY)',
    }
  },

  // Audit Logs
  async getAuditLogs(): Promise<AuditLog[]> {
    try {
      const res = await api.get('/admin/audit-logs')
      if (res.data?.data && Array.isArray(res.data.data)) {
        return res.data.data.map((log: any) => ({
          id: log._id || log.id || `log-${Date.now()}`,
          timestamp: log.createdAt || log.timestamp || new Date().toISOString(),
          action: log.action || 'SYSTEM_EVENT',
          actor: log.actor?.name || (typeof log.actor === 'string' ? log.actor : 'Procurement Officer'),
          actor_role: log.actor?.role || log.actor_role || 'officer',
          entity_type: log.targetType || log.entity_type || 'SYSTEM',
          entity_id: log.targetId || log.entity_id || '',
          ip_address: log.ipAddress || log.ip_address || '10.14.22.84 (CPCL Intranet)',
          details: log.details || (log.metadata ? JSON.stringify(log.metadata) : 'Logged system action'),
        }))
      }
    } catch {}
    return getStored<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS)
  },

  addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp' | 'ip_address'>): void {
    const logs = getStored<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS)
    const newLog: AuditLog = {
      id: `log-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      ip_address: '10.14.22.84 (CPCL Intranet)',
      ...log,
    }
    logs.unshift(newLog)
    setStored(STORAGE_KEYS.AUDIT_LOGS, logs)
  },

  // Officer Auth & Management
  async registerOfficer(data: { name: string; email: string; password: string; confirmPassword: string }): Promise<{ success: boolean; message: string }> {
    try {
      const res = await api.post('/auth/officer/register', data)
      return { success: true, message: res.data?.message || 'Registration successful. Please verify your email.' }
    } catch (err: any) {
      return { success: false, message: err?.response?.data?.message || 'Registration failed.' }
    }
  },

  async setOfficerPassword(data: { password: string; confirmPassword: string }): Promise<{ success: boolean; message: string }> {
    try {
      await api.post('/auth/officer/set-password', data)
      return { success: true, message: 'Password set successfully.' }
    } catch (err: any) {
      return { success: false, message: err?.response?.data?.message || 'Failed to set password.' }
    }
  },

  async forgotPassword(email: string): Promise<void> {
    try {
      await api.post('/auth/forgot-password', { email })
    } catch {}
  },

  async resetPassword(data: { token: string; email: string; password: string; confirmPassword: string }): Promise<{ success: boolean; message: string }> {
    try {
      await api.post('/auth/reset-password', data)
      return { success: true, message: 'Password reset successfully.' }
    } catch (err: any) {
      return { success: false, message: err?.response?.data?.message || 'Reset failed.' }
    }
  },

  async getAdminDashboardStats(): Promise<{ totalTenders: number; activeTenders: number; totalBids: number; highRiskBids: number }> {
    try {
      const res = await api.get('/dashboard/admin')
      if (res.data?.data) return res.data.data
    } catch {}
    const bids = getStored<Bid[]>(STORAGE_KEYS.BIDS, INITIAL_BIDS)
    const tenders = getStored<Tender[]>(STORAGE_KEYS.TENDERS, INITIAL_TENDERS)
    return {
      totalTenders: tenders.length,
      activeTenders: tenders.filter(t => t.status === 'OPEN').length,
      totalBids: bids.length,
      highRiskBids: bids.filter(b => b.risk_level === 'HIGH').length,
    }
  },

  async getBidsByTender(tenderId: string): Promise<Bid[]> {
    try {
      const res = await api.get(`/bids/tender/${tenderId}`)
      if (res.data?.data) return res.data.data
    } catch {}
    const bids = getStored<Bid[]>(STORAGE_KEYS.BIDS, INITIAL_BIDS)
    return bids.filter(b => b.tender_id === tenderId)
  },

  async getShortlist(tenderId: string): Promise<any[]> {
    try {
      const res = await api.get(`/admin/shortlist/${tenderId}`)
      if (res.data?.data && Array.isArray(res.data.data)) {
        return res.data.data.map((item: any, idx: number) => {
          if (item.bid && typeof item.bid === 'object') {
            return {
              rank: idx + 1,
              bid: item.bid,
              report: item,
            }
          }
          return {
            rank: idx + 1,
            bid: item,
            report: null,
          }
        })
      }
    } catch {}
    const bids = getStored<Bid[]>(STORAGE_KEYS.BIDS, INITIAL_BIDS)
    const tenderBids = bids.filter(b => b.tender_id === tenderId)
    const reports = getStored<Record<string, ComplianceReport>>(STORAGE_KEYS.REPORTS, INITIAL_REPORTS)
    return tenderBids
      .sort((a, b) => (b.compliance_score || 0) - (a.compliance_score || 0))
      .map((bid, idx) => ({
        rank: idx + 1,
        bid,
        report: bid.compliance_report_id ? reports[bid.compliance_report_id] : null,
      }))
  },

  async renderDecision(reportId: string, decision: 'Qualified' | 'Disqualified'): Promise<void> {
    try {
      await api.patch(`/compliance/decision/${reportId}`, { finalDecision: decision })
    } catch {}
    const bids = getStored<Bid[]>(STORAGE_KEYS.BIDS, INITIAL_BIDS)
    const reports = getStored<Record<string, ComplianceReport>>(STORAGE_KEYS.REPORTS, INITIAL_REPORTS)
    for (const repId of Object.keys(reports)) {
      if (repId === reportId) {
        reports[repId] = { ...reports[repId], status: decision === 'Qualified' ? 'COMPLIANT' : 'NON_COMPLIANT' }
      }
    }
    const bidToUpdate = bids.find(b => b.compliance_report_id === reportId)
    if (bidToUpdate) {
      bidToUpdate.status = decision === 'Qualified' ? 'QUALIFIED' : 'DISQUALIFIED'
    }
    setStored(STORAGE_KEYS.BIDS, bids)
    setStored(STORAGE_KEYS.REPORTS, reports)
  },

  async closeTender(tenderId: string): Promise<void> {
    try {
      await api.patch(`/tenders/${tenderId}/close`)
    } catch {}
    const tenders = getStored<Tender[]>(STORAGE_KEYS.TENDERS, INITIAL_TENDERS)
    const t = tenders.find(t => t.id === tenderId)
    if (t) t.status = 'CLOSED'
    setStored(STORAGE_KEYS.TENDERS, tenders)
  },
}
