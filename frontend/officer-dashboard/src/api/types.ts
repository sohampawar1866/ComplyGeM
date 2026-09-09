export type UserRole = 'bidder' | 'officer' | 'admin'

export interface User {
  id: string
  email: string
  role: UserRole
  name: string
  company_name?: string
  pan_number?: string
  gstin?: string
  phone?: string
  is_verified?: boolean
  officer_department?: string
  officer_designation?: string
}

export interface Tender {
  id: string
  tender_number: string
  title: string
  description: string
  category: string
  estimated_value: number
  closing_date: string
  status: 'OPEN' | 'CLOSED' | 'EVALUATION' | 'AWARDED'
  min_turnover: number
  min_make_in_india_pct: number
  mse_preference: boolean
  land_border_compliance: boolean
  required_documents: string[]
  selected_legal_preset_ids?: string[]
  published_at: string
  location: string
  refinery_unit: string
  full_text?: string
  tender_document_url?: string
  tender_document_name?: string
  tender_document_size?: number
  tender_document_pages?: number
  total_bids?: number
  parsed_requirements?: any[]
}

export interface TenderParseResult {
  file_url: string
  file_name: string
  file_size: number
  page_count: number
  character_count: number
  full_text: string
  auto_detected: {
    tender_number?: string | null
    title?: string | null
    estimated_value?: number | null
    min_turnover?: number | null
    min_make_in_india_pct?: number | null
  }
  parsed_requirements?: any[]
  suggested_required_documents?: string[]
}

export interface BidDocument {
  document_id?: string
  doc_type: string
  file_name: string
  file_url?: string
  file_size?: string
  uploaded_at?: string
  verificationStatus?: string
  verification_status?: string
}

export interface Bid {
  id: string
  tender_id: string
  tender_title?: string
  tender_number?: string
  bidder_id: string
  company_name: string
  contact_person: string
  email: string
  phone: string
  gstin: string
  pan: string
  udyam_registration?: string
  annual_turnover: number
  make_in_india_pct: number
  land_border_declaration: boolean
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'QUALIFIED' | 'DISQUALIFIED'
  submitted_at: string
  documents: BidDocument[]
  compliance_score?: number
  risk_level?: 'LOW' | 'MEDIUM' | 'HIGH'
  compliance_report_id?: string
  ai_summary?: string
  ai_recommendation?: string
}

export interface Discrepancy {
  field: string
  declared: string | number
  extracted_ocr: string | number
  gov_record: string | number
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  description: string
}

export interface CriticCheckItem {
  check: string
  result: 'PASS' | 'FAIL'
  detail: string
}

export interface CriticReport {
  decision?: 'VALID' | 'REGENERATE' | 'FLAG_FOR_HUMAN_REVIEW' | string
  critic_consensus?: boolean
  confidence_score?: number
  assessment?: string
  notes?: string
  checks_performed?: CriticCheckItem[]
}

export interface ErrorAndFlagCounters {
  contradictions?: number
  missing_documents?: number
  unverified?: number
  critical_failures?: number
}

export interface HighPriorityFlag {
  flag: string
  requirement_id?: string
  detail?: string
  severity?: 'CRITICAL' | 'HIGH' | 'MEDIUM'
}

export interface CaUdinVerification {
  udin: string
  membership_no?: string
  ca_name?: string
  status: 'VERIFIED' | 'NOT_FOUND' | 'INVALID'
  certificate_date?: string
  firm_name?: string
}

export interface ComplianceReport {
  id: string
  bid_id: string
  tender_id: string
  overall_score: number
  status: 'COMPLIANT' | 'NON_COMPLIANT' | 'FLAGGED'
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH'
  verified_at: string
  ocr_extracted: {
    company_name?: string
    gstin?: string
    pan?: string
    udyam?: string
    turnover?: number
    turnover_fy?: string
    ca_membership_no?: string
    ca_udinn?: string
    mii_percentage?: number
    land_border_clause_met?: boolean
  }
  gov_records: {
    gstn?: {
      legal_name: string
      trade_name?: string
      status: string
      taxpayer_type: string
      registration_date: string
      state: string
    }
    udyam?: {
      enterprise_name: string
      category: string
      major_activity: string
      valid: boolean
      nic_code?: string
    }
    pan?: {
      holder_name: string
      status: string
      pan_type: string
      aadhaar_linked?: boolean
    }
  }
  discrepancies: Discrepancy[]
  section_1_legal_requirements?: Record<string, any>
  section_2_additional_documents?: Record<string, any>
  section_3_final_summary?: Record<string, any>
  full_report?: Record<string, any>
  metadata?: Record<string, any>
  ai_summary?: string
  critic_report?: CriticReport
  high_priority_flags?: Array<string | HighPriorityFlag>
  error_and_flag_counters?: ErrorAndFlagCounters
  ca_udin?: CaUdinVerification
  verifications?: any[]
  documentChecks?: any[]
  criteriaEvaluations?: any[]
  officer_decision?: {
    decision: 'QUALIFIED' | 'DISQUALIFIED' | 'CLARIFICATION_REQUIRED'
    officer_name: string
    comments: string
    decided_at: string
  }
  ai_recommendation?: string
  final_decision?: string
}

export interface AuditLog {
  id: string
  timestamp: string
  action: string
  actor: string
  actor_role: string
  entity_type: string
  entity_id: string
  ip_address: string
  details: string
  actor_id?: string
  actor_name?: string
  target_entity?: string
  target_id?: string
}
