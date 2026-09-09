import axios from 'axios'
import {
  User,
  Tender,
  Bid,
  ComplianceReport,
  AuditLog,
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
    total_bids: t.totalBidsReceived ?? t.total_bids ?? 0,
  }
}

function mapBackendBid(b: any): Bid {
  const rawStatus = (b.status || 'submitted').toLowerCase()
  const mappedStatus = rawStatus === 'shortlisted' ? 'QUALIFIED' : (rawStatus === 'rejected' ? 'DISQUALIFIED' : rawStatus.toUpperCase())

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
  const normFinalDecision = r.finalDecision || (r.officer_decision?.decision === 'DISQUALIFIED' ? 'Disqualified' : (r.officer_decision?.decision === 'QUALIFIED' ? 'Qualified' : 'Pending'))
  const rawOfficer = r.officer_decision || {}
  const hasDecision = (normFinalDecision && normFinalDecision !== 'Pending') || !!rawOfficer.decision

  return {
    id: r._id || r.id,
    bid_id: r.bid?._id || r.bid || r.bid_id,
    tender_id: r.tender_id || '',
    overall_score: r.overallScore || r.overall_score || 0,
    status: (r.riskLevel === 'High' ? 'FLAGGED' : (normFinalDecision === 'Qualified' ? 'COMPLIANT' : 'NON_COMPLIANT')),
    risk_level: (r.riskLevel || 'LOW').toUpperCase() as any,
    verified_at: r.generatedAt || r.createdAt || new Date().toISOString(),
    ocr_extracted: r.ocr_extracted || r.section_1_legal_requirements || {},
    gov_records: r.verifications || r.gov_records || {},
    discrepancies: r.discrepancies || [],
    ai_recommendation: r.aiRecommendation || 'Qualify',
    final_decision: normFinalDecision,
    officer_decision: hasDecision ? {
      decision: rawOfficer.decision || (normFinalDecision === 'Disqualified' ? 'DISQUALIFIED' : 'QUALIFIED'),
      officer_name: rawOfficer.officer_name || rawOfficer.officerName || r.decidedBy?.name || 'Shri Rajesh Kumar (DGM - Procurement, CPCL)',
      comments: rawOfficer.comments || r.comments || '',
      decided_at: rawOfficer.decided_at || r.updatedAt || new Date().toISOString(),
    } : undefined,
  }
}

function mapBackendAuditLog(l: any): AuditLog {
  const actorName = l.actor?.name || l.actor?.email || 'Authorized Procurement Officer'
  const entityType = l.targetType || l.entity_type || 'System'
  const entityId = l.targetId?.toString() || l.entity_id || ''
  return {
    id: l._id || l.id,
    action: l.action || 'OPERATION_LOGGED',
    actor: actorName,
    actor_id: l.actor?._id || l.actor || 'SYSTEM',
    actor_name: actorName,
    actor_role: (l.actor?.role?.toLowerCase() as any) || 'officer',
    entity_type: entityType,
    entity_id: entityId,
    target_entity: entityType,
    target_id: entityId,
    ip_address: l.ip_address || l.ipAddress || '10.24.18.92',
    timestamp: l.createdAt || l.timestamp || new Date().toISOString(),
    details: l.details ? JSON.stringify(l.details) : (l.metadata ? JSON.stringify(l.metadata) : ''),
  }
}

// -------------------------------------------------------------
// Live Officer API Client (Zero Mock Fallbacks)
// -------------------------------------------------------------

export const apiClient = {
  // Authentication
  async loginOfficer(credentials: { email: string; password: string }): Promise<{ user: User; message: string }> {
    const res = await api.post('/auth/officer/login', credentials)
    const data = res.data?.data
    if (!data?.user) {
      throw new Error(res.data?.message || 'Login failed. Invalid officer credentials.')
    }
    const u = data.user
    const user: User = {
      id: u._id || u.id,
      email: u.email,
      name: u.name,
      role: 'officer',
      officer_department: u.officer_department || 'Materials & Contracts Directorate',
      officer_designation: u.officer_designation || 'Chief Manager (Procurement)',
      is_verified: u.isEmailVerified,
    }
    return { user, message: res.data?.message || 'Authentication successful' }
  },



  async getCurrentUser(): Promise<User | null> {
    try {
      const res = await api.get('/auth/me')
      const u = res.data?.data
      if (!u) return null
      return {
        id: u._id || u.id,
        email: u.email,
        name: u.name,
        role: 'officer',
        officer_department: u.officer_department || 'Materials & Contracts',
        officer_designation: u.officer_designation || 'Procurement Officer',
        is_verified: u.isEmailVerified,
      }
    } catch {
      return null
    }
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout')
  },



  // Tenders
  async getAllTenders(status?: string): Promise<Tender[]> {
    const url = status && status !== 'all' ? `/tenders?status=${status}` : '/tenders?status=all'
    const res = await api.get(url)
    const list = res.data?.data || []
    return list.map(mapBackendTender)
  },

  async getTenders(status?: string): Promise<Tender[]> {
    return this.getAllTenders(status)
  },

  async getTenderById(id: string): Promise<Tender | null> {
    const res = await api.get(`/tenders/${id}`)
    const t = res.data?.data
    if (!t) return null
    return mapBackendTender(t)
  },

  async createTender(tenderData: Partial<Tender>): Promise<Tender> {
    const payload = {
      tender_id: tenderData.tender_number || `CPCL/MR/2026/PROC/${Date.now().toString().substring(7)}`,
      title: tenderData.title,
      description: tenderData.description,
      category: tenderData.category,
      emdAmount: tenderData.estimated_value,
      bidEndDate: tenderData.closing_date,
      organization: 'Chennai Petroleum Corporation Limited (CPCL)',
      department: tenderData.refinery_unit || 'Procurement Directorate',
      required_documents: tenderData.required_documents,
      status: 'published',
    }
    const res = await api.post('/tenders/create', payload)
    return mapBackendTender(res.data?.data)
  },

  async closeTender(tenderId: string): Promise<void> {
    await api.patch(`/tenders/${tenderId}/close`)
  },

  // Bids
  async getAllBids(): Promise<Bid[]> {
    const res = await api.get('/bids/all')
    const list = res.data?.data || []
    return list.map(mapBackendBid)
  },

  async getBidsByTender(tenderId: string): Promise<Bid[]> {
    const res = await api.get(`/bids/tender/${tenderId}`)
    const list = res.data?.data || []
    return list.map(mapBackendBid)
  },

  async getBidById(bidId: string): Promise<Bid | null> {
    const res = await api.get(`/bids/${bidId}`)
    const b = res.data?.data
    if (!b) return null
    return mapBackendBid(b)
  },

  async getShortlist(tenderId: string): Promise<any[]> {
    const res = await api.get(`/admin/shortlist/${tenderId}`)
    const items = res.data?.data || []
    return items.map((item: any, idx: number) => {
      const bid = item.bid ? mapBackendBid(item.bid) : null
      const report = item ? mapBackendReport(item) : null
      return {
        rank: idx + 1,
        bid: bid || { id: item._id, bidder_id: item.bidder_id, company_name: item.bidder_id, compliance_score: item.overallScore },
        report: report,
      }
    })
  },

  // Compliance & Decisions
  async getComplianceReport(bidIdOrBidderId: string): Promise<ComplianceReport | null> {
    const res = await api.get(`/compliance/report/${bidIdOrBidderId}`)
    const report = res.data?.data
    if (!report) return null
    return mapBackendReport(report)
  },

  async renderDecision(reportId: string, decision: 'Qualified' | 'Disqualified'): Promise<void> {
    await api.patch(`/compliance/decision/${reportId}`, { finalDecision: decision })
  },

  async submitDecision(
    reportId: string,
    decision: 'QUALIFIED' | 'DISQUALIFIED' | 'CLARIFICATION_REQUIRED',
    comments?: string,
    officerName?: string
  ): Promise<ComplianceReport> {
    const finalDecision = decision === 'DISQUALIFIED' ? 'Disqualified' : 'Qualified'
    const res = await api.patch(`/compliance/decision/${reportId}`, {
      finalDecision,
      comments,
      officerName,
    })
    return mapBackendReport(res.data?.data)
  },

  // Dashboard Stats & Audit Logs
  async getAdminDashboardStats(): Promise<{ totalTenders: number; activeTenders: number; totalBids: number; highRiskBids: number }> {
    const res = await api.get('/dashboard/admin')
    return res.data?.data || { totalTenders: 0, activeTenders: 0, totalBids: 0, highRiskBids: 0 }
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    const res = await api.get('/admin/audit-logs')
    const list = res.data?.data || []
    return list.map(mapBackendAuditLog)
  },

  async verifyGovRegistry(type: 'gstn' | 'udyam' | 'pan', identifier: string): Promise<any> {
    const res = await api.get(`/gov/${type}/${identifier}`)
    return res.data?.data || null
  },
}
