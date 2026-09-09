import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Bid, ComplianceReport } from '../api/types'
import { formatDate } from '../lib/utils'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { Modal } from '../components/common/Modal'
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  Eye,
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

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Top Banner */}
      <div className="bg-white border-b border-slate-200 py-10 px-4 sm:px-8 shadow-subtle">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy/70 font-semibold">
                Authorized Signatory Portal - CPCL Manali
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-cpcl-navy-dark">
              My Submitted Bid Proposals
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Track statutory registry cross-checks, certificate verification, and CPCL evaluation decisions.
            </p>
          </div>

          <Button
            variant="primary"
            className="w-full sm:w-auto"
            onClick={() => navigate('/tenders')}
            leftIcon={<FileText className="w-4 h-4" />}
          >
            Explore Active Tenders
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8">
        {/* Metric Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1">
              Total Submissions
            </span>
            <span className="text-2xl font-bold font-mono text-cpcl-navy">{bids.length}</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1">
              Qualified Bids
            </span>
            <span className="text-2xl font-bold font-mono text-emerald-600">
              {bids.filter((b) => b.status === 'QUALIFIED').length}
            </span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1">
              Under Review
            </span>
            <span className="text-2xl font-bold font-mono text-sky-600">
              {bids.filter((b) => b.status === 'UNDER_REVIEW').length}
            </span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-subtle">
            <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1">
              Discrepancies Flagged
            </span>
            <span className="text-2xl font-bold font-mono text-cpcl-red">
              {bids.filter((b) => b.status === 'DISQUALIFIED' || (b.compliance_score && b.compliance_score < 70)).length}
            </span>
          </div>
        </div>

        {/* Bids List */}
        <div className="space-y-6">
          {bids.map((bid) => (
            <div
              key={bid.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle hover:shadow-elevated transition-all"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-xs font-bold text-cpcl-navy bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                      {bid.tender_number}
                    </span>
                    <span className="text-slate-400">-</span>
                    <span className="text-xs text-slate-500 font-mono">
                      Ref: {bid.id}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-cpcl-navy-dark tracking-tight">
                    {bid.tender_title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Submitted on {formatDate(bid.submitted_at)} - Entity:{' '}
                    <strong>{bid.company_name}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {getStatusBadge(bid.status)}
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => handleOpenReport(bid)}
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                  >
                    Compliance Scorecard
                  </Button>
                </div>
              </div>

              {/* Evaluation Lifecycle Progress Bar */}
              <div className="pt-6">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold mb-3">
                  Verification Lifecycle Progression
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-semibold text-emerald-900 block">Digital Receipt</span>
                      <span className="text-[10px] text-emerald-700 font-mono">Acknowledged</span>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-semibold text-emerald-900 block">Document Verification</span>
                      <span className="text-[10px] text-emerald-700 font-mono">Dossier Verified</span>
                    </div>
                  </div>

                  <div
                    className={`p-3 rounded-xl flex items-center gap-2 border ${
                      bid.status === 'QUALIFIED'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : bid.status === 'DISQUALIFIED'
                        ? 'bg-red-50 border-red-200 text-cpcl-red'
                        : 'bg-red-50/70 border-red-200 text-[#de2d26]'
                    }`}
                  >
                    {bid.status === 'QUALIFIED' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : bid.status === 'DISQUALIFIED' ? (
                      <XCircle className="w-4 h-4 text-cpcl-red shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-[#de2d26] shrink-0" />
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
                    className={`p-3 rounded-xl flex items-center gap-2 border ${
                      bid.status === 'QUALIFIED'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : bid.status === 'DISQUALIFIED'
                        ? 'bg-red-50 border-red-200 text-cpcl-red'
                        : 'bg-slate-100 border-slate-200 text-slate-500'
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
      </div>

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

            {/* AI Summary Assessment */}
            {(selectedReport as any).ai_summary && (
              <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl text-xs space-y-1">
                <span className="font-mono uppercase text-blue-700 font-semibold block text-[10px]">
                  AI Multi-Agent Evaluation Summary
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
                          <span className="text-slate-400 block">Extracted / Requirement:</span>
                          <span className="font-semibold text-cpcl-red">{String(disc.extracted_ocr)}</span>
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
