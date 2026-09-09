import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Bid, ComplianceReport } from '../api/types'
import { formatDate } from '../lib/utils'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { Modal } from '../components/common/Modal'
import { ScrollProgressRail } from '../components/common/ScrollProgressRail'
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  Eye,
  ArrowRight,
  Clock,
} from 'lucide-react'

export const MyBids: React.FC = () => {
  const navigate = useNavigate()
  const [bids, setBids] = useState<Bid[]>([])
  const [selectedBid, setSelectedBid] = useState<Bid | null>(null)
  const [selectedReport, setSelectedReport] = useState<ComplianceReport | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoadingReport, setIsLoadingReport] = useState(false)
  const [reportError, setReportError] = useState<string | null>(null)

  useEffect(() => {
    const loadBids = async () => {
      const data = await apiClient.getMyBids()
      setBids(data)
    }
    loadBids()
  }, [])

  const handleOpenReport = async (bid: Bid) => {
    setSelectedBid(bid)
    setSelectedReport(null)
    setReportError(null)
    setIsModalOpen(true)
    setIsLoadingReport(true)

    try {
      // Lookup by bid ID, compliance report ID, or bidder ID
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

  const getStatusBadge = (status: Bid['status']) => {
    switch (status) {
      case 'QUALIFIED':
        return (
          <Badge variant="compliant" dot>
            Qualified / Pass
          </Badge>
        )
      case 'DISQUALIFIED':
        return (
          <Badge variant="discrepancy" dot>
            Disqualified
          </Badge>
        )
      case 'UNDER_REVIEW':
      default:
        return (
          <Badge variant="under_review" dot>
            Under Evaluation
          </Badge>
        )
    }
  }

  const railPanels = [
    { id: 'panel-mybids-metrics', label: 'Applications Overview' },
    { id: 'panel-mybids-list', label: 'Submitted Dossiers' },
  ]

  return (
    <div className="min-h-screen bg-paper text-ink relative pb-24">
      <ScrollProgressRail panels={railPanels} />

      {/* Panel 1: Overview & Metrics */}
      <section id="panel-mybids-metrics" className="relative flex flex-col justify-center px-4 sm:px-8 py-10 bg-white border-b border-hairline">
        <div className="max-w-7xl mx-auto w-full">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold px-3 py-1 bg-navy/10 rounded-full border border-amber-accent/30">
                  Authorized Signatory Portal &bull; CPCL Manali
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink">
                My Submitted Bid Proposals
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 font-sans">
                Track statutory registry cross-checks, certificate verification, and CPCL evaluation decisions in real time.
              </p>
            </div>

            <Button
              variant="primary"
              className="w-full sm:w-auto bg-navy text-paper hover:bg-navy-deep font-semibold"
              onClick={() => navigate('/tenders')}
              leftIcon={<FileText className="w-4 h-4" />}
            >
              Explore Active Tenders
            </Button>
          </div>

          {/* Metric Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-paper p-5 rounded-3xl border border-hairline shadow-subtle">
              <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1 font-semibold">
                Total Submissions
              </span>
              <span className="text-3xl font-bold font-mono text-navy">{bids.length}</span>
            </div>
            <div className="bg-paper p-5 rounded-3xl border border-hairline shadow-subtle">
              <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1 font-semibold">
                Qualified Bids
              </span>
              <span className="text-3xl font-bold font-mono text-verified">
                {bids.filter((b) => b.status === 'QUALIFIED').length}
              </span>
            </div>
            <div className="bg-paper p-5 rounded-3xl border border-hairline shadow-subtle">
              <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1 font-semibold">
                Under Review
              </span>
              <span className="text-3xl font-bold font-mono text-amber-600">
                {bids.filter((b) => b.status === 'UNDER_REVIEW').length}
              </span>
            </div>
            <div className="bg-paper p-5 rounded-3xl border border-hairline shadow-subtle">
              <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1 font-semibold">
                Discrepancies Flagged
              </span>
              <span className="text-3xl font-bold font-mono text-risk-high">
                {bids.filter((b) => b.status === 'DISQUALIFIED' || (b.compliance_score && b.compliance_score < 70)).length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Panel 2: Submitted Dossiers List */}
      <section id="panel-mybids-list" className="relative flex flex-col justify-center px-4 sm:px-8 py-12 max-w-7xl mx-auto w-full">
        <div className="space-y-6">
          {bids.map((bid) => (
            <div
              key={bid.id}
              className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 shadow-subtle hover:shadow-card hover:border-amber-accent/60 transition-all duration-300 relative overflow-hidden group"
            >
              {/* Top Accent Line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-accent/20 via-amber-accent to-amber-accent/20 opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-hairline">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-xs font-bold text-navy bg-paper px-3 py-1 rounded-full border border-hairline">
                      {bid.tender_number}
                    </span>
                    <span className="text-slate-300">&bull;</span>
                    <span className="text-xs text-slate-500 font-mono">
                      Ref: {bid.id}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-ink tracking-tight group-hover:text-amber-accent transition-colors">
                    {bid.tender_title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 font-sans">
                    Submitted on {formatDate(bid.submitted_at)} &bull; Entity:{' '}
                    <strong className="text-slate-800">{bid.company_name}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {getStatusBadge(bid.status)}
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full sm:w-auto border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold"
                    onClick={() => handleOpenReport(bid)}
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                  >
                    Compliance Scorecard
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    className="w-full sm:w-auto bg-navy text-paper hover:bg-navy-deep font-semibold"
                    onClick={() => navigate(`/bids/${bid.id}`)}
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Track Application
                  </Button>
                </div>
              </div>

              {/* Confidence Indicator Strip */}
              <div className="pt-4 pb-2 flex flex-wrap items-center gap-3">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Statutory Verification:</span>
                {bid.gstin ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-verified" /> GSTIN: {bid.gstin}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-600 bg-slate-50 px-2.5 py-0.5 rounded-full border border-slate-200">
                    GSTIN: Not Stated
                  </span>
                )}
                {bid.pan ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-verified" /> PAN: {bid.pan}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600" /> Rule 144(xi) Declared
                </span>
                {typeof bid.compliance_score === 'number' && bid.compliance_score > 0 ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Score: {bid.compliance_score}/100
                  </span>
                ) : null}
              </div>

              {/* Evaluation Lifecycle Progress Bar */}
              <div className="pt-4">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold mb-3">
                  Verification Lifecycle Progression
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-verified shrink-0" />
                    <div>
                      <span className="font-semibold text-emerald-900 block">Digital Receipt</span>
                      <span className="text-[10px] text-emerald-700 font-mono">Acknowledged</span>
                    </div>
                  </div>

                  <div className={`p-3.5 rounded-2xl flex items-center gap-2.5 border ${
                    bid.status !== 'SUBMITTED'
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50/70 border-amber-200 text-amber-900'
                  }`}>
                    {bid.status !== 'SUBMITTED' ? (
                      <CheckCircle2 className="w-4 h-4 text-verified shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <div>
                      <span className="font-semibold block">Document Verification</span>
                      <span className="text-[10px] font-mono">
                        {bid.status !== 'SUBMITTED' ? 'Dossier Verified' : 'In Verification'}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`p-3.5 rounded-2xl flex items-center gap-2.5 border ${
                      bid.status === 'QUALIFIED'
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : bid.status === 'DISQUALIFIED'
                        ? 'bg-red-50/70 border-red-200 text-risk-high'
                        : 'bg-amber-50/70 border-amber-200 text-amber-900'
                    }`}
                  >
                    {bid.status === 'QUALIFIED' ? (
                      <CheckCircle2 className="w-4 h-4 text-verified shrink-0" />
                    ) : bid.status === 'DISQUALIFIED' ? (
                      <XCircle className="w-4 h-4 text-risk-high shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <div>
                      <span className="font-semibold block">Statutory Cross-Match</span>
                      <span className="text-[10px] font-mono">
                        {bid.status === 'QUALIFIED'
                          ? 'GSTN / Udyam / PAN Pass'
                          : bid.status === 'DISQUALIFIED'
                          ? 'Discrepancy Flagged'
                          : 'Checking Repositories'}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`p-3.5 rounded-2xl flex items-center gap-2.5 border ${
                      bid.status === 'QUALIFIED'
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : bid.status === 'DISQUALIFIED'
                        ? 'bg-red-50/70 border-red-200 text-risk-high'
                        : 'bg-paper border-hairline text-slate-500'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <div>
                      <span className="font-semibold block">Officer Decision</span>
                      <span className="text-[10px] font-mono">
                        {bid.status === 'QUALIFIED'
                          ? 'Order Rendered'
                          : bid.status === 'DISQUALIFIED'
                          ? 'Disqualified'
                          : 'Pending Review'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Compliance Scorecard Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        maxWidth="2xl"
        eyebrow="ComplyGeM Bid Verification Report"
        title={
          selectedBid?.tender_title
            ? `Compliance Scorecard - ${selectedBid.tender_title}`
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
            {selectedBid && (
              <div className="bg-slate-50 rounded-2xl p-4 text-left text-xs font-mono text-slate-600 max-w-md mx-auto border border-slate-200 space-y-1">
                <div><span className="text-slate-400">Tender:</span> {selectedBid.tender_number || selectedBid.tender_id}</div>
                <div><span className="text-slate-400">Proposal Ref:</span> {selectedBid.id}</div>
                <div><span className="text-slate-400">Current Status:</span> <strong className="text-cpcl-navy">{selectedBid.status}</strong></div>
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
            <div className="flex items-center justify-between p-5 bg-paper border border-hairline rounded-3xl">
              <div>
                <span className="text-xs font-mono uppercase text-slate-500 block font-semibold">
                  Overall Composite Compliance
                </span>
                <span className="text-3xl font-black font-mono text-navy">
                  {selectedReport.overall_score}/100
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono uppercase text-slate-500 block font-semibold">Risk Rating</span>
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
                <h4 className="text-xs font-mono uppercase tracking-wider text-risk-high font-bold mb-3 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-risk-high" />
                  <span>Detected Statutory Discrepancies ({selectedReport.discrepancies.length})</span>
                </h4>
                <div className="space-y-3">
                  {selectedReport.discrepancies.map((disc, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-red-50/70 border border-red-200 rounded-2xl text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-risk-high">{disc.field}</span>
                        <Badge variant="discrepancy" size="sm">
                          {disc.severity}
                        </Badge>
                      </div>
                      <p className="text-slate-700 leading-relaxed font-sans">{disc.description}</p>
                      <div className="grid grid-cols-2 gap-2 bg-white/80 p-3 rounded-xl border border-red-100 font-mono text-[11px]">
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
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-xs text-emerald-900 font-sans">
                <CheckCircle2 className="w-5 h-5 text-verified shrink-0" />
                <span>Zero statutory discrepancies detected. All documents align with Government repositories.</span>
              </div>
            )}

            {/* Officer remarks if finalized */}
            {selectedReport.officer_decision && (
              <div className="p-4 bg-paper border border-hairline rounded-2xl space-y-1 text-xs">
                <span className="font-mono uppercase text-slate-500 font-semibold block text-[10px]">
                  Procurement Officer Evaluation Order
                </span>
                <p className="font-bold text-navy">
                  Decision: {selectedReport.officer_decision.decision} - By{' '}
                  {selectedReport.officer_decision.officer_name}
                </p>
                <p className="text-slate-600 italic font-sans">
                  "{selectedReport.officer_decision.comments}"
                </p>
              </div>
            )}

            <div className="pt-4 flex justify-end">
              <Button variant="primary" size="sm" className="bg-navy text-paper hover:bg-navy-deep" onClick={() => setIsModalOpen(false)}>
                Close Report
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

