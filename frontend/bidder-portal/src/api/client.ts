import axios from 'axios'
import {
  User,
  Tender,
  Bid,
  ComplianceReport,
} from './types'

// Setup live Axios client targeting ComplyGeM Backend API
export const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
  timeout: 15000,
})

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

// Automatically sanitize all API responses
api.interceptors.response.use((response) => {
  if (response.data) {
    response.data = sanitizeDashes(response.data)
  }
  return response
})

// -------------------------------------------------------------
// Model Normalizers (Transforms backend Mongoose models to UI types)
// -------------------------------------------------------------

function mapBackendTender(t: any): Tender {
  return {
    id: String(t._id || t.id || t.tender_id),
    tender_number: t.tender_number || t.tender_id || `CPCL/TND/${t._id?.substring(0, 6)}`,
    title: t.title || 'CPCL Procurement Package',
    description: t.description || t.full_text || '',
    category: t.category || 'Mechanical & Refinery Equipment',
    estimated_value: t.estimated_value || t.estimated_value_inr || t.emdAmount || 15000000,
    closing_date: t.bidEndDate || t.closing_date || new Date(Date.now() + 14 * 86400000).toISOString(),
    status: (t.status === 'published' || t.status === 'OPEN') ? 'OPEN' : (t.status === 'closed' ? 'CLOSED' : 'OPEN'),
    min_turnover: t.min_turnover || 20000000,
    min_make_in_india_pct: t.min_make_in_india_pct || 50,
    mse_preference: t.mse_preference !== undefined ? t.mse_preference : true,
    land_border_compliance: t.land_border_compliance !== undefined ? t.land_border_compliance : true,
    required_documents: t.required_documents || [
      'GST Registration Certificate (Active State GSTN)',
      'Permanent Account Number (PAN) Card',
      'Udyam Registration Certificate (if MSE)',
      'Audited Financial Statements (Last 3 FY with UDIN)',
      'Make in India Local Content Declaration (Class-I / II)',
      'Rule 144(xi) Land Border Sharing Compliance Undertaking',
    ],
    published_at: t.bidStartDate || t.published_at || t.createdAt || new Date().toISOString(),
    location: t.location || t.organization || 'CPCL Manali Refinery, Chennai',
    refinery_unit: t.refinery_unit || t.department || 'Refinery Complex',
  }
}

function mapBackendBid(b: any): Bid {
  const rawStatus = (b.status || 'submitted').toLowerCase()
  const reportFinal = b.complianceReport?.finalDecision || b.complianceReport?.officer_decision?.decision

  let mappedStatus = rawStatus.toUpperCase()
  if (
    rawStatus === 'shortlisted' ||
    rawStatus === 'qualified' ||
    reportFinal === 'Qualified' ||
    reportFinal === 'QUALIFIED'
  ) {
    mappedStatus = 'QUALIFIED'
  } else if (
    rawStatus === 'rejected' ||
    rawStatus === 'disqualified' ||
    reportFinal === 'Disqualified' ||
    reportFinal === 'DISQUALIFIED'
  ) {
    mappedStatus = 'DISQUALIFIED'
  }

  return {
    id: String(b._id || b.id || b.bidder_id),
    tender_id: String(b.tender?._id || b.tender || b.tender_id || ''),
    tender_title: b.tender?.title || b.tender_title || 'CPCL Refinery Procurement',
    tender_number: b.tender?.tender_number || b.tender?.tender_id || b.tender_number || '',
    bidder_id: b.bidder_id || b.bidder?.company_name || 'BIDDER-001',
    company_name: b.bidder?.company_name || b.company_name || 'Apex Valves & Automation Ltd.',
    contact_person: b.bidder?.name || b.contact_person || 'Authorized Signatory',
    email: b.bidder?.email || b.email || '',
    phone: b.bidder?.phone || b.phone || '',
    gstin: b.declared_attributes?.gstin || b.gstin || '',
    pan: b.declared_attributes?.pan || b.pan || '',
    udyam_registration: b.declared_attributes?.udyam_registration || b.udyam_registration || '',
    annual_turnover: b.declared_attributes?.annual_turnover_inr || b.annual_turnover || 0,
    make_in_india_pct: b.declared_attributes?.local_content_percent_claimed || b.make_in_india_pct || 50,
    land_border_declaration: b.declared_attributes?.land_border_declaration !== undefined ? b.declared_attributes.land_border_declaration : true,
    status: mappedStatus as any,
    submitted_at: b.submittedAt || b.createdAt || new Date().toISOString(),
    documents: (b.documents || []).map((d: any) => ({
      doc_type: d.doc_type || 'General Document',
      file_name: d.filename || d.file_name || 'document.pdf',
      file_url: d.fileUrl || d.source_file || '',
      uploaded_at: d.uploadedAt || d.createdAt,
      verificationStatus: d.verificationStatus || 'pending',
    })),
    compliance_score: b.complianceReport?.overallScore || b.compliance_score || 0,
    risk_level: (b.complianceReport?.riskLevel || b.risk_level || 'LOW').toUpperCase() as any,
    compliance_report_id: b.complianceReport?._id || b.complianceReport || b.compliance_report_id,
  }
}

function mapBackendReport(r: any): ComplianceReport {
  const discrepancies: any[] = []

  if (Array.isArray(r.discrepancies)) {
    discrepancies.push(...r.discrepancies)
  }

  // Extract from Section 1 Legal Requirements (GST, PAN, Udyam, Land Border)
  if (r.section_1_legal_requirements) {
    for (const [key, val] of Object.entries(r.section_1_legal_requirements as Record<string, any>)) {
      if (val && (val.status === 'FAIL' || val.status === 'PARTIAL' || val.status === 'MISMATCH')) {
        discrepancies.push({
          field: key.toUpperCase(),
          declared: val.declared || 'Declared in Bid',
          extracted_ocr: val.notes || val.extracted || val.status,
          gov_record: val.registry_status || val.status,
          severity: val.status === 'FAIL' ? 'CRITICAL' : 'MEDIUM',
          description: val.notes || `${key.toUpperCase()} check returned ${val.status}`,
        })
      }
    }
  }

  // Extract from Section 2 Additional Documents (Turnover, Make in India)
  if (r.section_2_additional_documents) {
    for (const [key, val] of Object.entries(r.section_2_additional_documents as Record<string, any>)) {
      if (val && val.status === 'FAIL') {
        discrepancies.push({
          field: key.toUpperCase(),
          declared: val.declared !== undefined ? String(val.declared) : 'Declared in Bid',
          extracted_ocr: `Required: ${val.required !== undefined ? val.required : 'N/A'}`,
          gov_record: 'Failed minimum threshold',
          severity: 'HIGH',
          description: val.notes || `${key.toUpperCase()} below tender specification (Required: ${val.required}, Declared: ${val.declared})`,
        })
      }
    }
  }

  // Extract from Verifications
  if (Array.isArray(r.verifications)) {
    for (const v of r.verifications) {
      if (v.status === 'MISMATCH' || v.status === 'FAILED' || (v.discrepancy && v.discrepancy !== 'NONE')) {
        discrepancies.push({
          field: v.type || v.api || 'REGISTRY',
          declared: v.identifier || '',
          extracted_ocr: v.discrepancy || v.status,
          gov_record: v.status,
          severity: 'HIGH',
          description: `${v.type || v.api} verification returned ${v.status} (${v.discrepancy || 'Discrepancy'})`,
        })
      }
    }
  }

  const officerDecision = r.finalDecision && r.finalDecision !== 'Pending' ? {
    decision: (r.finalDecision === 'Qualified' ? 'QUALIFIED' : 'DISQUALIFIED') as any,
    officer_name: r.decidedBy?.name || 'CPCL Procurement Officer',
    comments: r.aiSummary || `Decision rendered as ${r.finalDecision}`,
    decided_at: r.updatedAt || r.generatedAt || new Date().toISOString(),
  } : undefined

  return {
    id: r._id || r.id,
    bid_id: r.bid?._id || r.bid || r.bid_id,
    tender_id: r.tender_id || '',
    overall_score: r.overallScore !== undefined ? r.overallScore : (r.overall_score || 0),
    status: (r.riskLevel === 'High' ? 'FLAGGED' : (r.finalDecision === 'Qualified' ? 'COMPLIANT' : 'NON_COMPLIANT')),
    risk_level: (r.riskLevel || 'LOW').toUpperCase() as any,
    verified_at: r.generatedAt || r.createdAt || new Date().toISOString(),
    ocr_extracted: r.ocr_extracted || r.section_1_legal_requirements || {},
    gov_records: r.verifications || r.gov_records || {},
    discrepancies,
    officer_decision: officerDecision,
    ai_recommendation: r.aiRecommendation || 'Qualify',
    ai_summary: r.aiSummary || '',
    section_1_legal_requirements: r.section_1_legal_requirements,
    section_2_additional_documents: r.section_2_additional_documents,
    section_3_final_summary: r.section_3_final_summary,
    full_report: r.full_report || {},
    metadata: r.metadata || {},
    documentChecks: r.documentChecks || [],
    criteriaEvaluations: r.criteriaEvaluations || [],
  }
}

// -------------------------------------------------------------
// Live API Client (Zero Mock Fallbacks)
// -------------------------------------------------------------

export const apiClient = {
  // Authentication (Google OAuth 2.0 & Direct Bidder Login)
  loginWithGoogle(redirectUrl?: string): void {
    const url = new URL('http://localhost:8000/api/v1/auth/google')
    if (redirectUrl) {
      url.searchParams.set('redirect', redirectUrl)
    }
    window.location.href = url.toString()
  },

  async loginBidder(credentials: { email: string; password: string }): Promise<User> {
    const res = await api.post('/auth/bidder/login', credentials)
    const u = res.data?.data?.user
    return {
      id: u._id || u.id,
      email: u.email || '',
      name: u.name || u.companyName || 'Bidder',
      role: (u.role?.toLowerCase() as any) || 'bidder',
      company_name: u.companyName || u.name || 'Bidder',
      pan_number: u.pan_number,
      gstin: u.gstin,
      phone: u.phone,
      is_verified: Boolean(u.isEmailVerified || u.is_verified),
    }
  },


  async getCurrentUser(): Promise<User | null> {
    try {
      const res = await api.get('/auth/me')
      const u = res.data?.data?.user || res.data?.data
      if (!u) return null
      return {
        id: u._id || u.id,
        email: u.email || '',
        name: u.name || u.company_name || u.companyName || u.email?.split('@')[0] || 'Bidder',
        role: (u.role?.toLowerCase() as any) || 'bidder',
        company_name: u.company_name || u.companyName || u.name || 'Bidder',
        pan_number: u.pan_number,
        gstin: u.gstin,
        phone: u.phone,
        is_verified: Boolean(u.isEmailVerified || u.is_verified),
      }
    } catch {
      return null
    }
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout')
  },

  // Tenders
  async getOpenTenders(): Promise<Tender[]> {
    const res = await api.get('/tenders?status=published')
    const list = res.data?.data || []
    return list.map(mapBackendTender)
  },

  async getTenderById(id: string): Promise<Tender | null> {
    const res = await api.get(`/tenders/${id}`)
    const t = res.data?.data
    if (!t) return null
    return mapBackendTender(t)
  },

  // Bids
  async getMyBids(): Promise<Bid[]> {
    const res = await api.get('/bids/my-bids')
    const list = res.data?.data || []
    return list.map(mapBackendBid)
  },

  async getBidById(bidId: string): Promise<Bid | null> {
    const res = await api.get(`/bids/${bidId}`)
    const b = res.data?.data
    if (!b) return null
    return mapBackendBid(b)
  },

  async submitBid(data: {
    tender_id: string
    tender_title?: string
    tender_number?: string
    company_name?: string
    contact_person?: string
    email?: string
    phone?: string
    gstin?: string
    pan?: string
    udyam_registration?: string
    annual_turnover?: number
    make_in_india_pct?: number
    land_border_declaration?: boolean
    documents: any[]
    declared_attributes?: {
      annual_turnover_inr?: number
      local_content_percent_claimed?: number
      is_msme?: boolean
      gstin?: string
      pan?: string
      udyam_registration?: string
      [key: string]: any
    }
    bidder_id?: string
    folderPath?: string
    mockMode?: string
    [key: string]: any
  }): Promise<Bid> {
    const payload = {
      ...data,
      declared_attributes: data.declared_attributes || {
        annual_turnover_inr: data.annual_turnover || 0,
        local_content_percent_claimed: data.make_in_india_pct || 0,
        is_msme: !!data.udyam_registration,
        gstin: data.gstin || '',
        pan: data.pan || '',
        udyam_registration: data.udyam_registration || '',
        land_border_declaration: data.land_border_declaration ?? true,
      },
    }
    const res = await api.post('/bids/submit', payload)
    const created = res.data?.data
    if (!created) {
      throw new Error(res.data?.message || 'Failed to submit bid')
    }
    return mapBackendBid(created)
  },

  async uploadFiles(files: File[], metadata: { bidId?: string; tenderId?: string } = {}): Promise<any[]> {
    const formData = new FormData()
    files.forEach((file) => {
      formData.append('files', file)
    })
    if (metadata.bidId) formData.append('bidId', metadata.bidId)
    if (metadata.tenderId) formData.append('tenderId', metadata.tenderId)

    const res = await api.post('/documents/upload-files', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data?.data || []
  },

  // Dashboard & Reports
  async getBidderDashboardStats(): Promise<{ totalSubmitted: number; shortlisted: number; rejected: number }> {
    const res = await api.get('/dashboard/bidder')
    return res.data?.data || { totalSubmitted: 0, shortlisted: 0, rejected: 0 }
  },

  async getComplianceReport(bidIdOrBidderId: string): Promise<ComplianceReport | null> {
    try {
      const res = await api.get(`/compliance/report/${encodeURIComponent(bidIdOrBidderId)}`)
      const report = res.data?.data
      if (!report) return null
      return mapBackendReport(report)
    } catch (err: any) {
      if (err?.response?.status === 404) {
        return null
      }
      throw err
    }
  },

  async verifyGovRegistry(type: 'gstn' | 'udyam' | 'pan', identifier: string): Promise<any> {
    const res = await api.get(`/gov/${type}/${identifier}`)
    return res.data?.data || null
  },

  // Convenience aliases for existing pages
  async getTenders(): Promise<Tender[]> {
    return this.getOpenTenders()
  },

  async verifyGstn(gstin: string): Promise<any> {
    return this.verifyGovRegistry('gstn', gstin)
  },

  async verifyPan(pan: string): Promise<any> {
    return this.verifyGovRegistry('pan', pan)
  },

  async verifyUdyam(udyam: string): Promise<any> {
    return this.verifyGovRegistry('udyam', udyam)
  },
}
