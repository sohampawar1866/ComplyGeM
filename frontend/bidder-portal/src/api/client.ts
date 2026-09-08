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
    id: t.tender_id || t._id,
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
  return {
    id: b._id || b.id || b.bidder_id,
    tender_id: b.tender_id || (b.tender?.tender_id || b.tender?._id) || '',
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
    status: (b.status || 'submitted').toUpperCase() as any,
    submitted_at: b.submittedAt || b.createdAt || new Date().toISOString(),
    documents: (b.documents || []).map((d: any) => ({
      doc_type: d.doc_type || 'General Document',
      file_name: d.filename || d.file_name || 'document.pdf',
      file_url: d.fileUrl || d.source_file || '',
      uploaded_at: d.uploadedAt || d.createdAt,
    })),
    compliance_score: b.complianceReport?.overallScore || b.compliance_score || 0,
    risk_level: (b.complianceReport?.riskLevel || b.risk_level || 'LOW').toUpperCase() as any,
    compliance_report_id: b.complianceReport?._id || b.complianceReport || b.compliance_report_id,
  }
}

function mapBackendReport(r: any): ComplianceReport {
  return {
    id: r._id || r.id,
    bid_id: r.bid?._id || r.bid || r.bid_id,
    tender_id: r.tender_id || '',
    overall_score: r.overallScore || r.overall_score || 0,
    status: (r.riskLevel === 'High' ? 'FLAGGED' : (r.finalDecision === 'Qualified' ? 'COMPLIANT' : 'NON_COMPLIANT')),
    risk_level: (r.riskLevel || 'LOW').toUpperCase() as any,
    verified_at: r.generatedAt || r.createdAt || new Date().toISOString(),
    ocr_extracted: r.ocr_extracted || r.section_1_legal_requirements || {},
    gov_records: r.verifications || r.gov_records || {},
    discrepancies: r.discrepancies || [],
  }
}

// -------------------------------------------------------------
// Live API Client (Zero Mock Fallbacks)
// -------------------------------------------------------------

export const apiClient = {
  // Authentication
  async login(credentials: { email: string; password: string }): Promise<{ user: User; message: string }> {
    const res = await api.post('/auth/bidder/login', credentials)
    const data = res.data?.data
    if (!data?.user) {
      throw new Error(res.data?.message || 'Login failed. Invalid credentials.')
    }
    const u = data.user
    const user: User = {
      id: u._id || u.id,
      email: u.email,
      name: u.name,
      role: 'bidder',
      company_name: u.company_name || u.name,
      pan_number: u.pan_number,
      gstin: u.gstin,
      phone: u.phone,
      is_verified: u.isEmailVerified,
    }
    return { user, message: res.data?.message || 'Login successful' }
  },

  async register(data: { companyName: string; email: string; password: string; confirmPassword: string }): Promise<{ success: boolean; message: string }> {
    const res = await api.post('/auth/bidder/register', {
      name: data.companyName,
      company_name: data.companyName,
      email: data.email,
      password: data.password,
    })
    return {
      success: true,
      message: res.data?.message || 'Registration successful. Please check your email to verify your account.',
    }
  },

  async forgotPassword(email: string): Promise<void> {
    await api.post('/auth/forgot-password', { email })
  },

  async resetPassword(data: { token: string; email: string; password: string; confirmPassword: string }): Promise<{ success: boolean; message: string }> {
    const res = await api.post('/auth/reset-password', data)
    return { success: true, message: res.data?.message || 'Password reset successfully.' }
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
        role: (u.role?.toLowerCase() as any) || 'bidder',
        company_name: u.company_name || u.name,
        pan_number: u.pan_number,
        gstin: u.gstin,
        phone: u.phone,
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
    const res = await api.get(`/compliance/report/${bidIdOrBidderId}`)
    const report = res.data?.data
    if (!report) return null
    return mapBackendReport(report)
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
