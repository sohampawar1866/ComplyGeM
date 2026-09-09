import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Tender } from '../api/types'
import { formatINR, formatDate } from '../lib/utils'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { ColorBlock } from '../components/common/ColorBlock'
import { useAuth } from '../context/AuthContext'
import { Modal } from '../components/common/Modal'
import {
  ArrowLeft,
  Calendar,
  Building2,
  ShieldCheck,
  CheckCircle2,
  Download,
  Send,
  Lock,
  AlertTriangle,
  FileText,
  Sparkles,
} from 'lucide-react'

import { useDebarment } from '../context/DebarmentContext'

export const TenderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { isDebarred } = useDebarment()
  const [tender, setTender] = useState<Tender | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showAuthModal, setShowAuthModal] = useState(false)

  const handleSubmitBidClick = () => {
    if (!tender) return
    if (isDebarred) {
      alert("Submission Blocked: Your organization is currently debarred under GFR 151 rules from participating in public procurement.")
      return
    }
    if (!isAuthenticated) {
      setShowAuthModal(true)
    } else {
      navigate(`/submit-bid/${tender.id}`)
    }
  }

  const handleProceedToLogin = () => {
    if (!tender) return
    const targetUrl = `/submit-bid/${tender.id}`
    navigate(`/login?redirect=${encodeURIComponent(targetUrl)}&tenderTitle=${encodeURIComponent(tender.title)}`)
  }

  const handleDownloadNIT = () => {
    if (!tender) return

    // If official uploaded document exists, open/download it directly
    if (tender.tender_document_url) {
      const backendBase = ((import.meta as any).env?.VITE_API_URL || 'http://localhost:8000/api/v1').replace(/\/api\/v1\/?$/, '')
      const fullUrl = tender.tender_document_url.startsWith('http')
        ? tender.tender_document_url
        : `${backendBase}${tender.tender_document_url}`
      window.open(fullUrl, '_blank')
      return
    }

    const content = `================================================================================
CHENNAI PETROLEUM CORPORATION LIMITED (CPCL)
(A Government of India Enterprise and Group Company of IndianOil)
Manali Refinery, Chennai - 600068, Tamil Nadu
================================================================================
NOTICE INVITING TENDER (NIT) - DOMESTIC COMPETITIVE BIDDING
GeM Portal e-Procurement Reference: ${tender.tender_number}

1. BRIEF SCOPE OF WORK:
   ${tender.title}
   Refinery Unit: ${tender.refinery_unit}
   Location: ${tender.location}

2. SALIENT DETAILS OF TENDER:
   - Tender Identification Number: ${tender.tender_number}
   - Estimated Tender Value: ₹${(tender.estimated_value / 10000000).toFixed(2)} Crore (INR ${tender.estimated_value.toLocaleString('en-IN')})
   - Earnest Money Deposit (EMD): ₹${((tender.emd_amount ?? (tender.estimated_value * 0.02)) / 100000).toFixed(2)} Lakh (Exempted for Registered MSEs)
   - Minimum Annual Turnover Requirement: ₹${(tender.min_turnover / 10000000).toFixed(2)} Crore
   - Minimum Local Content (MII): ${tender.min_make_in_india_pct}% (Class-I Local Supplier)
   - MSE Sambandh Purchase Preference: ${tender.mse_preference ? 'Applicable (25% allocation quota as per GOI policy)' : 'Not Applicable'}
   - GFR Rule 144(xi) Land Border Undertaking: Mandatory for all bidders
   - Bid Submission Closing Date: ${new Date(tender.closing_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}

3. MANDATORY STATUTORY & TECHNICAL DOSSIER REQUIREMENTS:
${(tender.required_documents || []).map((doc, idx) => `   ${idx + 1}. ${doc}`).join('\n')}

4. INSTRUCTIONS TO BIDDERS:
   a) Bids must be submitted strictly through the ComplyGeM / GeM e-tendering gateway.
   b) All financial and statutory declarations (GSTIN, PAN, Udyam, Audited Balance Sheet, MII%)
      are subjected to automated verification against government registries.
   c) False declarations will invite disqualification and statutory debarment under GFR Rule 151.

Issued by:
Procurement Directorate, CPCL Manali Refinery
Contact: procurement@cpcl.co.in | https://cpcl.co.in
================================================================================
`
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const safeNumber = tender.tender_number.replace(/[^a-zA-Z0-9_-]/g, '_')
    link.download = `CPCL_NIT_${safeNumber}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    const fetchTender = async () => {
      if (!id) return
      setIsLoading(true)
      try {
        const data = await apiClient.getTenderById(id)
        setTender(data)
      } finally {
        setIsLoading(false)
      }
    }
    fetchTender()
  }, [id])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cpcl-surface flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cpcl-navy" />
      </div>
    )
  }

  if (!tender) {
    return (
      <div className="min-h-screen bg-cpcl-surface flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center max-w-md">
          <p className="text-lg font-bold text-slate-800">Tender Not Found</p>
          <p className="text-xs text-slate-500 mt-2">
            The requested tender identifier does not exist or has expired.
          </p>
          <Button
            variant="primary"
            size="sm"
            className="mt-6"
            onClick={() => navigate('/tenders')}
          >
            Back to Catalog
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="bg-white border-b border-slate-200 py-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/tenders')}
              className="p-2 text-slate-600 hover:text-cpcl-navy hover:bg-slate-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-cpcl-navy">
                  {tender.tender_number}
                </span>
                <Badge variant="compliant" size="sm" dot>
                  {tender.status}
                </Badge>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-cpcl-navy-dark mt-1">
                {tender.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
              onClick={handleSubmitBidClick}
              rightIcon={<Send className="w-4 h-4" />}
            >
              Submit Bid Proposal
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 8 Cols: Detailed Specifications & Clauses */}
        <div className="lg:col-span-8 space-y-8">
          {/* Scope of Work */}
          <ColorBlock
            variant="white"
            eyebrow="Tender Description & Work Scope"
            title="Overview of Requirements"
          >
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed mb-6">
              {tender.description}
            </p>

            {tender.tender_document_url && (
              <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cpcl-navy/10 border border-cpcl-navy/20 flex items-center justify-center text-cpcl-navy">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-cpcl-navy block">
                      Official Tender Document (NIT / RFP)
                    </span>
                    <span className="text-xs text-slate-500">
                      {tender.tender_document_name || 'Official_Tender_Notice.pdf'}
                      {tender.tender_document_pages ? ` • ${tender.tender_document_pages} Pages` : ''}
                      {tender.tender_document_size ? ` • ${(tender.tender_document_size / (1024 * 1024)).toFixed(2)} MB` : ''}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadNIT}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-cpcl-navy text-white hover:bg-cpcl-navy/90 transition-colors shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Official PDF
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
              <div className="flex items-start gap-2">
                <Building2 className="w-4 h-4 text-cpcl-saffron shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800 block">Operating Unit</span>
                  <span className="text-slate-600 font-mono">{tender.refinery_unit}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-cpcl-navy shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800 block">Bid Submission Deadline</span>
                  <span className="text-slate-600 font-mono">
                    {formatDate(tender.closing_date)} (17:00 IST)
                  </span>
                </div>
              </div>
            </div>
          </ColorBlock>

          {/* Statutory Compliance Directives */}
          <ColorBlock
            variant="white"
            eyebrow="National Statutory Mandates"
            title="Public Procurement Eligibility Framework"
            accentBar="red"
          >
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="p-4 bg-red-50/60 border border-red-200 rounded-2xl">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-cpcl-red shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-bold text-cpcl-navy">
                      Rule 144(xi) General Financial Rules (GFR 2017)
                    </h2>
                    <p className="text-slate-600 mt-1 leading-relaxed text-xs">
                      Any bidder from a country sharing a land border with India will be eligible to bid only if registered with the Competent Authority (Registration Committee constituted by the Department for Promotion of Industry and Internal Trade - DPIIT). Bidders must provide a notarized compliance certificate.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-orange-50/60 border border-orange-200 rounded-2xl">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-cpcl-saffron shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-bold text-cpcl-navy">
                      Make in India (Class-I Local Supplier Preference)
                    </h2>
                    <p className="text-slate-600 mt-1 leading-relaxed text-xs">
                      This tender mandates a minimum of <strong>{tender.min_make_in_india_pct}%</strong> local domestic content under DPIIT Order P-45021/2/2017-PP (BE-II). Self-declaration or Statutory Auditor Certificate detailing local value addition must be uploaded.
                    </p>
                  </div>
                </div>
              </div>

              {tender.mse_preference && (
                <div className="p-4 bg-indigo-50/60 border border-indigo-200 rounded-2xl">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
                    <div>
                      <h2 className="font-bold text-cpcl-navy">
                        MSME Sambandh Procurement Policy Exemption
                      </h2>
                      <p className="text-slate-600 mt-1 leading-relaxed text-xs">
                        Micro and Small Enterprises registered under Udyam Registration are entitled to exemption from payment of EMD / Tender Fees and receive purchase preference up to 25% allocation subject to matching L1 price.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ColorBlock>

          {/* Mandatory Submission Checklist */}
          <ColorBlock
            variant="white"
            eyebrow="Submission Protocol"
            title="Required Dossier Documents"
          >
            <p className="text-xs text-slate-500 mb-4">
              All submitted documents are verified and cross-referenced with official Government registries (GSTN, MCA21, MSME Udyam).
            </p>
            {tender.selected_legal_preset_ids && tender.selected_legal_preset_ids.length > 0 && (
              <div className="mb-4 p-4 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-mono text-xs uppercase font-bold text-cpcl-navy">
                    <Sparkles className="w-3.5 h-3.5 text-cpcl-saffron" />
                    <span>Active AI Statutory Rules Enforced for this Tender</span>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white text-cpcl-navy font-bold border border-blue-200">
                    {tender.selected_legal_preset_ids.length} Presets Linked
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tender.selected_legal_preset_ids.map((preset) => (
                    <span
                      key={preset}
                      className="font-mono text-[10px] px-2.5 py-1 rounded-lg bg-white text-cpcl-navy border border-blue-200 shadow-2xs font-semibold flex items-center gap-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {preset}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="space-y-2.5">
              {tender.required_documents.map((docName, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-cpcl-navy/10 text-cpcl-navy font-bold flex items-center justify-center text-[10px]">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-slate-800">{docName}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">
                    PDF - Max 10MB
                  </span>
                </div>
              ))}
            </div>
          </ColorBlock>
        </div>

        {/* Right 4 Cols: Commercial Summary & Action Card */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle sticky top-24">
            <h2 className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold mb-4">
              Procurement Parameters
            </h2>

            <div className="space-y-4 text-xs pb-6 border-b border-slate-100">
              <div>
                <span className="text-slate-500 block">Estimated Tender Value</span>
                <span className="text-2xl font-bold font-mono text-cpcl-navy">
                  {formatINR(tender.estimated_value)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Minimum Annual Turnover Requirement</span>
                <span className="text-base font-bold font-mono text-slate-800">
                  {formatINR(tender.min_turnover)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Class-I Local Content Threshold</span>
                <span className="text-base font-bold font-mono text-cpcl-saffron">
                  {tender.min_make_in_india_pct}% Domestic Value
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Refinery Facility Location</span>
                <span className="text-xs font-medium text-slate-700">
                  {tender.location}
                </span>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={handleSubmitBidClick}
              >
                Proceed to Bid Submission
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleDownloadNIT}
                leftIcon={<Download className="w-3.5 h-3.5" />}
              >
                {tender.tender_document_url ? 'Download Official Tender PDF' : 'Download Official Tender NIT (Document)'}
              </Button>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>Secure e-Tendering Gateway Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sign In Required Modal */}
      <Modal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        title="Sign In Required to Submit Bid"
        eyebrow="Authentication Required"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-amber-800 text-sm">
                You cannot submit a bid proposal without signing in.
              </p>
              <p className="text-amber-700 mt-1 leading-relaxed">
                To guarantee statutory compliance and procurement integrity under GeM Rule 144(xi), every bidder must be authenticated before submitting technical proposals and declarations.
              </p>
            </div>
          </div>

          {tender && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider block">
                Target Tender
              </span>
              <p className="font-bold text-cpcl-navy mt-0.5">{tender.title}</p>
              <p className="font-mono text-slate-500 text-[11px] mt-0.5">{tender.tender_number}</p>
            </div>
          )}

          <p className="text-xs text-slate-500 leading-relaxed">
            Please sign in using Google SSO or your contractor credentials. After successful sign-in, you will be automatically returned directly into the bid submission wizard for this tender.
          </p>

          <div className="pt-2 flex items-center justify-end gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAuthModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleProceedToLogin}
              rightIcon={<Send className="w-3.5 h-3.5" />}
            >
              Sign In to Proceed
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
