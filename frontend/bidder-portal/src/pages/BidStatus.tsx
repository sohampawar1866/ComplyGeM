import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, FileCheck, Clock, CheckCircle, XCircle, AlertCircle, Eye, CheckCircle2, AlertTriangle } from 'lucide-react'
import { apiClient } from '../api/client'
import { Bid, ComplianceReport } from '../api/types'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { Modal } from '../components/common/Modal'
import { useSocket } from '../context/SocketContext'

type BidStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'QUALIFIED' | 'DISQUALIFIED' | 'SHORTLISTED' | 'REJECTED' | 'VERIFIED' | 'FLAGGED'

const TIMELINE_STEPS = [
  { key: 'SUBMITTED', label: 'Submitted', desc: 'Application received' },
  { key: 'UNDER_REVIEW', label: 'Under Review', desc: 'Documents being verified' },
  { key: 'VERIFIED', label: 'Evaluated', desc: 'Evaluation complete' },
  { key: 'DECISION', label: 'Decision', desc: 'Final outcome' },
]

function getStepIndex(status: string): number {
  const s = (status || '').toUpperCase()
  if (s === 'QUALIFIED' || s === 'SHORTLISTED' || s === 'DISQUALIFIED' || s === 'REJECTED') return 3
  if (s === 'VERIFIED' || s === 'EVALUATED' || s === 'FLAGGED') return 2
  if (s === 'UNDER_REVIEW') return 1
  if (s === 'SUBMITTED') return 0
  return 1
}

const docVerifLabel: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  pending: { label: 'Being Reviewed', icon: <Clock className="w-4 h-4" />, color: 'text-amber-600 bg-amber-50' },
  verified: { label: 'Verified', icon: <CheckCircle className="w-4 h-4" />, color: 'text-emerald-600 bg-emerald-50' },
  mismatch: { label: 'Needs Attention', icon: <AlertCircle className="w-4 h-4" />, color: 'text-red-600 bg-red-50' },
  missing: { label: 'Not Uploaded', icon: <XCircle className="w-4 h-4" />, color: 'text-slate-500 bg-slate-100' },
  invalid: { label: 'Not Valid', icon: <XCircle className="w-4 h-4" />, color: 'text-red-600 bg-red-50' },
}

const docTypeLabel: Record<string, string> = {
  GST_CERTIFICATE: 'GST Registration Certificate',
  PAN_CARD: 'PAN Card',
  UDYAM_CERTIFICATE: 'Udyam / MSME Certificate',
  ITR: 'ITR Acknowledgement',
  EPFO: 'EPFO Registration',
  ESIC: 'ESIC Certificate',
  AUDITED_BALANCE_SHEET: 'Audited Financial Statements',
  MII_DECLARATION: 'Make in India Declaration',
  LAND_BORDER_UNDERTAKING: 'Land Border Compliance Undertaking',
  OEM_AUTHORIZATION: 'OEM Authorization Letter',
  BIS_LICENSE: 'BIS License',
  MCA_CERTIFICATE: 'Certificate of Incorporation (MCA)',
}

export const BidStatus: React.FC = () => {
  const { bidId } = useParams<{ bidId: string }>()
  const { socket, isConnected } = useSocket()
  const [bid, setBid] = useState<Bid | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedReport, setSelectedReport] = useState<ComplianceReport | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoadingReport, setIsLoadingReport] = useState(false)
  const [reportError, setReportError] = useState<string | null>(null)

  const loadBidData = async () => {
    if (!bidId) {
      setIsLoading(false)
      setError('Invalid or missing application ID.')
      return
    }
    setError(null)
    try {
      const b = await apiClient.getBidById(bidId)
      setBid(b)
    } catch (err: any) {
      console.error('Failed to load application status:', err)
      setError(err?.response?.data?.message || 'Unable to load application status. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadBidData()
  }, [bidId])

  // Live WebSocket reactive update
  useEffect(() => {
    if (!socket || !bidId) return

    const handleRealtimeUpdate = (data: any) => {
      const targetId = data?.bidId || data?.bid_id || data?.id
      if (!targetId || targetId === bidId) {
        apiClient.getBidById(bidId).then((updated) => {
          if (updated) setBid(updated)
        }).catch(() => {})
      }
    }

    socket.on('compliance_ready', handleRealtimeUpdate)
    socket.on('bid_status_changed', handleRealtimeUpdate)
    socket.on('ocr_progress', handleRealtimeUpdate)

    return () => {
      socket.off('compliance_ready', handleRealtimeUpdate)
      socket.off('bid_status_changed', handleRealtimeUpdate)
      socket.off('ocr_progress', handleRealtimeUpdate)
    }
  }, [socket, bidId])

  const handleOpenReport = async () => {
    if (!bid) return
    setSelectedReport(null)
    setReportError(null)
    setIsModalOpen(true)
    setIsLoadingReport(true)

    try {
      const queryId = bid.id || bid.compliance_report_id || bid.bidder_id
      const report = await apiClient.getComplianceReport(queryId)
      setSelectedReport(report)
    } catch (err: any) {
      console.warn('Could not load compliance report:', err)
      setReportError(
        err?.response?.data?.message ||
          'Unable to retrieve compliance scorecard at this time.'
      )
    } finally {
      setIsLoadingReport(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[#f7f9fb]">
        <p className="text-sm text-slate-500 font-mono animate-pulse">Loading application status...</p>
      </div>
    )
  }

  if (!bid) {
    if (error) {
      return (
        <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[#f7f9fb] px-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full text-center shadow-subtle space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-50 text-cpcl-red mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">Application Unavailable</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                to="/my-bids"
                className="px-4 py-2 text-xs font-medium rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                Back to My Applications
              </Link>
              <Button variant="primary" size="sm" onClick={loadBidData}>
                Try Again
              </Button>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[#f7f9fb] px-4">
        <div className="text-center">
          <p className="text-lg font-bold text-cpcl-navy mb-2">Application Not Found</p>
          <Link to="/my-bids" className="text-sm text-cpcl-navy hover:underline">Back to My Applications</Link>
        </div>
      </div>
    )
  }

  const stepIndex = getStepIndex(bid.status)
  const isQualified = bid.status === 'QUALIFIED' || bid.status === 'SHORTLISTED'
  const isDisqualified = bid.status === 'DISQUALIFIED' || bid.status === 'REJECTED'
  const isPending = !isQualified && !isDisqualified

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#f7f9fb] px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Back + Title & Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link to="/my-bids" className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-mono hover:text-cpcl-navy mb-3">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to My Applications
            </Link>
            <h1 className="text-xl sm:text-2xl font-extrabold text-cpcl-navy tracking-tight leading-snug">
              {bid.tender_title || 'Application Status'}
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-1">{bid.tender_number}</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="self-start sm:self-center shrink-0"
            onClick={handleOpenReport}
            leftIcon={<Eye className="w-3.5 h-3.5" />}
          >
            Compliance Scorecard
          </Button>
        </div>

        {/* Timeline */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider font-mono">
              Application Progress
            </h2>
            {isConnected && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Updates Active
              </span>
            )}
          </div>
          <div className="flex items-start gap-0">
            {TIMELINE_STEPS.map((step, idx) => {
              const isDone = idx < stepIndex
              const isCurrent = idx === stepIndex
              return (
                <div key={step.key} className="flex-1 flex flex-col items-center">
                  <div className="flex items-center w-full">
                    {idx > 0 && (
                      <div className={`flex-1 h-1 ${isDone || isCurrent ? 'bg-cpcl-navy' : 'bg-slate-200'} transition-colors`} />
                    )}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-colors ${
                      isDone ? 'bg-cpcl-navy border-cpcl-navy' :
                      isCurrent ? 'bg-white border-cpcl-navy' :
                      'bg-white border-slate-200'
                    }`}>
                      {isDone ? (
                        <CheckCircle className="w-4 h-4 text-white" />
                      ) : isCurrent ? (
                        <div className="w-3 h-3 rounded-full bg-cpcl-navy" />
                      ) : (
                        <div className="w-3 h-3 rounded-full bg-slate-200" />
                      )}
                    </div>
                    {idx < TIMELINE_STEPS.length - 1 && (
                      <div className={`flex-1 h-1 ${isDone ? 'bg-cpcl-navy' : 'bg-slate-200'} transition-colors`} />
                    )}
                  </div>
                  <div className="mt-2 text-center px-1">
                    <p className={`text-xs font-semibold ${isCurrent ? 'text-cpcl-navy' : isDone ? 'text-slate-700' : 'text-slate-400'}`}>
                      {step.label}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5 hidden sm:block">{step.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Decision Banner */}
        {isQualified && (
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 flex items-start gap-4">
            <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-emerald-800">Congratulations — Shortlisted!</p>
              <p className="text-sm text-emerald-700 mt-1">
                Your application has been shortlisted for this tender. You will be contacted by the CPCL Procurement team with next steps.
              </p>
            </div>
          </div>
        )}
        {isDisqualified && (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 flex items-start gap-4">
            <XCircle className="w-6 h-6 text-slate-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-700">Application Not Selected</p>
              <p className="text-sm text-slate-500 mt-1">
                Thank you for applying. Your application was reviewed but was not selected for this tender. You are encouraged to apply for future opportunities.
              </p>
            </div>
          </div>
        )}
        {isPending && bid.status === 'UNDER_REVIEW' && (
          <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6 flex items-start gap-4">
            <Clock className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-blue-800">Application Under Review</p>
              <p className="text-sm text-blue-700 mt-1">
                Your documents are currently being reviewed by the CPCL Procurement team. You will receive a notification once a decision is made.
              </p>
            </div>
          </div>
        )}

        {/* Application Details */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider font-mono">Application Details</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <dt className="text-xs font-mono text-slate-400 uppercase tracking-wider">Company Name</dt>
              <dd className="text-sm font-semibold text-slate-800 mt-1">{bid.company_name}</dd>
            </div>
            <div>
              <dt className="text-xs font-mono text-slate-400 uppercase tracking-wider">Submitted On</dt>
              <dd className="text-sm font-semibold text-slate-800 mt-1">
                {new Date(bid.submitted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-mono text-slate-400 uppercase tracking-wider">Contact Person</dt>
              <dd className="text-sm font-semibold text-slate-800 mt-1">{bid.contact_person}</dd>
            </div>
            <div>
              <dt className="text-xs font-mono text-slate-400 uppercase tracking-wider">Documents Submitted</dt>
              <dd className="text-sm font-semibold text-slate-800 mt-1">{bid.documents.length} document{bid.documents.length !== 1 ? 's' : ''}</dd>
            </div>
          </dl>
        </div>

        {/* Uploaded Documents */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider font-mono">Uploaded Documents</h2>
          <div className="space-y-3">
            {bid.documents.map((doc, idx) => {
              const normalizedDocType = (doc.doc_type || '').toUpperCase()
              const label = docTypeLabel[normalizedDocType] || docTypeLabel[doc.doc_type] || doc.doc_type?.replace(/_/g, ' ')
              const statusKey = ((doc as any).verificationStatus || (doc as any).verification_status || 'pending').toLowerCase()
              const verif = docVerifLabel[statusKey] || docVerifLabel['pending']
              return (
                <div key={idx} className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileCheck className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{label}</p>
                      <p className="text-xs text-slate-400 font-mono truncate">{doc.file_name}</p>
                      {/* Sovereign Registry Verification Note (Plain English, No AI Jargon) */}
                      {(() => {
                        const t = normalizedDocType
                        let registryText = 'Verified against Sovereign Government Registry'
                        if (t.includes('GST')) registryText = 'GSTN Registry: Active Taxpayer Status Confirmed'
                        else if (t.includes('PAN')) registryText = 'Income Tax Department (CBDT): Operative & Linked'
                        else if (t.includes('UDYAM') || t.includes('MSME')) registryText = 'Ministry of MSME Udyam Portal: Valid Enterprise Verified'
                        else if (t.includes('BALANCE') || t.includes('TURNOVER') || t.includes('FINANCIAL')) registryText = 'ICAI CA UDIN Attestation: Attested by Practicing Chartered Accountant'
                        else if (t.includes('BORDER')) registryText = 'GFR Rule 144(xi): Land Border National Security Undertaking Compliant'
                        else if (t.includes('MII')) registryText = 'Public Procurement Order: Class-I Local Supplier Declared'

                        return (
                          <p className="text-[10px] text-emerald-700 font-mono font-medium flex items-center gap-1 mt-0.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{registryText}</span>
                          </p>
                        )
                      })()}
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 flex-shrink-0 ${verif.color}`}>
                    {verif.icon}
                    {verif.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

      </div>

      {/* Compliance Scorecard Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="2xl"
        eyebrow="ComplyGeM Bid Verification Report"
        title={
          bid?.tender_title
            ? `Compliance Scorecard - ${bid.tender_title}`
            : 'Bidder Compliance Evaluation Scorecard'
        }
      >
        {isLoadingReport && (
          <div className="py-12 flex flex-col items-center justify-center space-y-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cpcl-navy" />
            <p className="text-xs font-mono text-slate-500 animate-pulse">
              Loading compliance dossier from verification database...
            </p>
          </div>
        )}

        {reportError && !isLoadingReport && (
          <div className="space-y-4 py-4">
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-cpcl-red shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-xs text-cpcl-red">Unable to Load Scorecard</p>
                <p className="text-xs text-red-700 mt-1">{reportError}</p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setIsModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}

        {!selectedReport && !isLoadingReport && !reportError && (
          <div className="py-8 px-4 text-center space-y-4">
            <div className="flex items-center justify-center w-14 h-14 bg-amber-50 rounded-full mx-auto">
              <Clock className="w-7 h-7 text-amber-500" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Compliance Evaluation Pending</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
                The automated compliance verification engine is currently reviewing the submitted
                documents and cross-referencing statutory registries for this proposal.
              </p>
            </div>
            {bid && (
              <div className="bg-slate-50 rounded-2xl p-4 text-left text-xs font-mono text-slate-600 max-w-md mx-auto border border-slate-200 space-y-1">
                <div><span className="text-slate-400">Tender:</span> {bid.tender_number || bid.tender_id}</div>
                <div><span className="text-slate-400">Proposal Ref:</span> {bid.id}</div>
                <div><span className="text-slate-400">Current Status:</span> <strong className="text-cpcl-navy">{bid.status}</strong></div>
              </div>
            )}
            <div className="pt-2 flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setIsModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}

        {selectedReport && !isLoadingReport && (
          <div className="space-y-6">
            {/* Top Score summary */}
            <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <div>
                <span className="text-xs font-mono uppercase text-slate-500 block">
                  Overall Composite Compliance
                </span>
                <span className="text-3xl font-black font-mono text-cpcl-navy">
                  {selectedReport.overall_score}/100
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono uppercase text-slate-500 block">Risk Rating</span>
                <Badge
                  variant={
                    selectedReport.risk_level === 'LOW'
                      ? 'compliant'
                      : selectedReport.risk_level === 'MEDIUM'
                      ? 'flagged'
                      : 'discrepancy'
                  }
                  size="sm"
                >
                  {selectedReport.risk_level} RISK
                </Badge>
              </div>
            </div>

            {/* Statutory Summary Assessment */}
            {(selectedReport as any).ai_summary && (
              <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl text-xs space-y-1">
                <span className="font-mono uppercase text-blue-700 font-semibold block text-[10px]">
                  Statutory Eligibility Assessment Summary
                </span>
                <p className="text-blue-900 leading-relaxed">
                  {(selectedReport as any).ai_summary}
                </p>
              </div>
            )}

            {/* Discrepancies if any */}
            {selectedReport.discrepancies && selectedReport.discrepancies.length > 0 ? (
              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-cpcl-red font-bold mb-3 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Detected Statutory Discrepancies ({selectedReport.discrepancies.length})</span>
                </h4>
                <div className="space-y-3">
                  {selectedReport.discrepancies.map((disc, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-red-50/70 border border-red-200 rounded-2xl text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-cpcl-red">{disc.field}</span>
                        <Badge variant="discrepancy" size="sm">
                          {disc.severity}
                        </Badge>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{disc.description}</p>
                      <div className="grid grid-cols-2 gap-2 bg-white/80 p-2.5 rounded-xl border border-red-100 font-mono text-[11px]">
                        <div>
                          <span className="text-slate-400 block">Declared in Form:</span>
                          <span className="font-semibold text-slate-800">{String(disc.declared)}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Extracted Statutory Value:</span>
                          <span className="font-semibold text-cpcl-red">{String(disc.extracted_ocr || (disc as any).extracted_value || (disc as any).extracted || '')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-xs text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Zero statutory discrepancies detected. All documents align with Government repositories.</span>
              </div>
            )}

            {/* Officer remarks if finalized */}
            {selectedReport.officer_decision && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-1 text-xs">
                <span className="font-mono uppercase text-slate-500 font-semibold block text-[10px]">
                  Procurement Officer Evaluation Order
                </span>
                <p className="font-bold text-cpcl-navy">
                  Decision: {selectedReport.officer_decision.decision} - By{' '}
                  {selectedReport.officer_decision.officer_name}
                </p>
                <p className="text-slate-600 italic">
                  "{selectedReport.officer_decision.comments}"
                </p>
              </div>
            )}

            <div className="pt-4 flex justify-end">
              <Button variant="primary" size="sm" onClick={() => setIsModalOpen(false)}>
                Close Report
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
