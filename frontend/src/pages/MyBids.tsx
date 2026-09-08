import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Bid, ComplianceReport } from '../api/types'
import { formatINR, formatDate } from '../lib/utils'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { Modal } from '../components/common/Modal'
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  ExternalLink,
  ChevronRight,
  Eye,
} from 'lucide-react'

export const MyBids: React.FC = () => {
  const navigate = useNavigate()
  const [bids, setBids] = useState<Bid[]>([])
  const [selectedReport, setSelectedReport] = useState<ComplianceReport | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoadingReport, setIsLoadingReport] = useState(false)

  useEffect(() => {
    const loadBids = async () => {
      const data = await apiClient.getMyBids()
      setBids(data)
    }
    loadBids()
  }, [])

  const handleOpenReport = async (bid: Bid) => {
    setIsLoadingReport(true)
    try {
      const report = await apiClient.getComplianceReport(bid.id)
      setSelectedReport(report)
      setIsModalOpen(true)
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
            Under AI Review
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
                Authorized Signatory Portal &bull; CPCL Manali
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-cpcl-navy-dark">
              My Submitted Bid Proposals
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Track live multi-engine OCR extraction, statutory registry cross-checks, and CPCL evaluation decisions.
            </p>
          </div>

          <Button
            variant="primary"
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
                    <span className="text-slate-400">&bull;</span>
                    <span className="text-xs text-slate-500 font-mono">
                      Ref: {bid.id}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-cpcl-navy-dark tracking-tight">
                    {bid.tender_title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Submitted on {formatDate(bid.submitted_at)} &bull; Entity:{' '}
                    <strong>{bid.company_name}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(bid.status)}
                  <Button
                    size="sm"
                    variant="outline"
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
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-semibold text-emerald-900 block">Cryptographic Seal</span>
                      <span className="text-[10px] text-emerald-700 font-mono">SHA-256 Validated</span>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-semibold text-emerald-900 block">OCR Extraction</span>
                      <span className="text-[10px] text-emerald-700 font-mono">PaddleOCR + LayoutLM</span>
                    </div>
                  </div>

                  <div
                    className={`p-3 rounded-xl flex items-center gap-2 border ${
                      bid.status === 'QUALIFIED'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : bid.status === 'DISQUALIFIED'
                        ? 'bg-red-50 border-red-200 text-cpcl-red'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {bid.status === 'QUALIFIED' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : bid.status === 'DISQUALIFIED' ? (
                      <XCircle className="w-4 h-4 text-cpcl-red shrink-0" />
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
        eyebrow="ComplyGeM AI Verification Report"
        title="Bidder Compliance Evaluation Scorecard"
      >
        {selectedReport && (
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

            {/* Discrepancies if any */}
            {selectedReport.discrepancies.length > 0 ? (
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
                          <span className="font-semibold text-slate-800">{disc.declared}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Extracted from Document:</span>
                          <span className="font-semibold text-cpcl-red">{disc.extracted_ocr}</span>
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
                  Decision: {selectedReport.officer_decision.decision} &bull; By{' '}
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
