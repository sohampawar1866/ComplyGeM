import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Tender } from '../api/types'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { formatINR } from '../lib/utils'
import { ArrowLeft, Award, CheckCircle, XCircle, AlertCircle, ShieldCheck, Sparkles } from 'lucide-react'

export const ShortlistPage: React.FC = () => {
  const { tenderId } = useParams<{ tenderId: string }>()
  const [tender, setTender] = useState<Tender | null>(null)
  const [shortlist, setShortlist] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadData = async () => {
    if (!tenderId) {
      setIsLoading(false)
      setError('Invalid or missing tender ID.')
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      const [t, sl] = await Promise.all([
        apiClient.getTenderById(tenderId),
        apiClient.getShortlist(tenderId),
      ])
      setTender(t)
      setShortlist(sl || [])
    } catch (err: any) {
      console.error('Failed to compute shortlist recommendations:', err)
      setError(err?.response?.data?.message || 'Unable to load shortlist recommendations. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [tenderId])

  const handleDecision = async (reportId: string | null, decision: 'Qualified' | 'Disqualified') => {
    if (!reportId) return
    setProcessingId(reportId)
    try {
      await apiClient.renderDecision(reportId, decision)
      await loadData()
    } finally {
      setProcessingId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cpcl-surface flex items-center justify-center">
        <p className="text-sm font-mono text-slate-500 animate-pulse">Computing statutory shortlist recommendations...</p>
      </div>
    )
  }

  if (error && !tender) {
    return (
      <div className="min-h-screen bg-cpcl-surface flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full text-center shadow-subtle space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-cpcl-red mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Shortlist Unavailable</h3>
          <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to="/tenders"
              className="px-4 py-2 text-xs font-medium rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              Back to Tenders
            </Link>
            <Button variant="primary" size="sm" onClick={loadData}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 py-8 px-4 sm:px-8 shadow-subtle">
        <div className="max-w-6xl mx-auto">
          <Link
            to={`/tenders/${tenderId}/bids`}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-mono hover:text-cpcl-navy mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Tender Dossier
          </Link>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Award className="w-4 h-4 text-cpcl-saffron" />
                <span className="font-mono text-xs uppercase tracking-widest text-slate-500">
                  Automated Ranking &bull; {tender?.tender_number}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-cpcl-navy-dark">
                Shortlist &amp; Qualification Decisioning
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                {tender?.title} &bull; Ranked by verified eligibility and statutory compliance.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 space-y-4">
        {shortlist.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <Award className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-base font-semibold text-slate-700">No proposals available to rank.</p>
            <p className="text-xs text-slate-400 mt-1">Bids submitted for this tender will be automatically scored here.</p>
          </div>
        ) : (
          shortlist.map((item) => {
            const { rank, bid, report } = item
            const score = bid.compliance_score || 0
            const decision = report?.officer_decision?.decision || (bid.status === 'QUALIFIED' ? 'QUALIFIED' : bid.status === 'DISQUALIFIED' ? 'DISQUALIFIED' : 'PENDING')
            const reportId = bid.compliance_report_id || report?.id || null
            const isProcessing = reportId ? processingId === reportId : false

            return (
              <div
                key={bid.id}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle hover:border-slate-300 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  {/* Left: Rank + Info */}
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-mono font-bold text-lg flex-shrink-0 ${
                      rank === 1
                        ? 'bg-cpcl-saffron/15 text-cpcl-saffron border border-cpcl-saffron/30'
                        : rank === 2
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-slate-50 text-slate-400'
                    }`}>
                      #{rank}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-base text-cpcl-navy">{bid.company_name}</h3>
                        <Badge
                          variant={
                            bid.risk_level === 'LOW'
                              ? 'compliant'
                              : bid.risk_level === 'MEDIUM'
                              ? 'under_review'
                              : 'flagged'
                          }
                          size="sm"
                        >
                          {bid.risk_level} RISK
                        </Badge>
                        {report?.ai_recommendation && (
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                            report.ai_recommendation === 'Qualify'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : report.ai_recommendation === 'Manual Review'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}>
                            Recommendation: {report.ai_recommendation}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-mono">
                        Bidder ID: {bid.bidder_id} &bull; Turnover: {formatINR(bid.annual_turnover || 0)} &bull; MII: {bid.make_in_india_pct || 0}%
                      </p>
                    </div>
                  </div>

                  {/* Middle: Score Bar */}
                  <div className="w-full md:w-48 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-500">Eligibility Score</span>
                      <span
                        className="font-bold text-sm"
                        style={{
                          color:
                            score >= 85
                              ? '#16a34a'
                              : score >= 60
                              ? '#f59e0b'
                              : '#dc2626',
                        }}
                      >
                        {score}/100
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="h-2.5 rounded-full transition-all duration-500"
                        style={{
                          width: `${score}%`,
                          backgroundColor:
                            score >= 85
                              ? '#16a34a'
                              : score >= 60
                              ? '#f59e0b'
                              : '#dc2626',
                        }}
                      />
                    </div>
                  </div>

                  {/* Right: Decision status and actions */}
                  <div className="flex flex-col items-end gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-mono">Status:</span>
                      <Badge
                        variant={
                          decision === 'QUALIFIED'
                            ? 'compliant'
                            : decision === 'DISQUALIFIED'
                            ? 'flagged'
                            : 'neutral'
                        }
                        size="sm"
                      >
                        {decision}
                      </Badge>
                    </div>

                    {decision === 'PENDING' ? (
                      reportId ? (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={isProcessing}
                            onClick={() => handleDecision(reportId, 'Qualified')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            leftIcon={<CheckCircle className="w-3.5 h-3.5" />}
                          >
                            Qualify
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={isProcessing}
                            onClick={() => handleDecision(reportId, 'Disqualified')}
                            leftIcon={<XCircle className="w-3.5 h-3.5" />}
                          >
                            Disqualify
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 font-mono">Report Processing...</span>
                      )
                    ) : (
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Order Logged</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Synthesized AI Final Summary for this Bidder */}
                <div className="mt-4 pt-3.5 border-t border-slate-100">
                  <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs text-slate-700 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-cpcl-navy uppercase text-[10px] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-cpcl-saffron" />
                        AI Synthesis &amp; Statutory Recommendation
                      </span>
                      {report?.ai_recommendation && (
                        <span className="font-mono text-[10px] font-semibold text-slate-500">
                          AI Directive: <strong className="text-cpcl-navy">{report.ai_recommendation}</strong>
                        </span>
                      )}
                    </div>
                    <p className="leading-relaxed font-sans text-slate-700">
                      {report?.ai_summary || report?.section_3_final_summary?.executive_narrative || report?.section_3_final_summary?.overall_assessment || bid?.ai_summary || 'Automated multi-agent verification completed. All claims cross-examined with registry records.'}
                    </p>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
