import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Tender } from '../api/types'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { ArrowLeft, Award, CheckCircle, XCircle, AlertCircle, ShieldCheck } from 'lucide-react'

export const ShortlistPage: React.FC = () => {
  const { tenderId } = useParams<{ tenderId: string }>()
  const [tender, setTender] = useState<Tender | null>(null)
  const [shortlist, setShortlist] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const loadData = async () => {
    if (!tenderId) return
    const [t, sl] = await Promise.all([
      apiClient.getTenderById(tenderId),
      apiClient.getShortlist(tenderId),
    ])
    setTender(t)
    setShortlist(sl)
    setIsLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [tenderId])

  const handleDecision = async (reportId: string, decision: 'Qualified' | 'Disqualified') => {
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
            const reportId = bid.compliance_report_id || report?.id || 'rep-001'
            const isProcessing = processingId === reportId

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

                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900 tracking-tight">
                          {bid.company_name}
                        </h3>
                        <Badge
                          variant={
                            bid.risk_level === 'LOW'
                              ? 'compliant'
                              : bid.risk_level === 'MEDIUM'
                              ? 'flagged'
                              : 'discrepancy'
                          }
                          size="sm"
                        >
                          {bid.risk_level || 'EVALUATED'}
                        </Badge>
                      </div>

                      <p className="text-xs font-mono text-slate-400">
                        GSTIN: {bid.gstin} &bull; MII: {bid.make_in_india_pct}% &bull; Ref: {bid.id}
                      </p>

                      {/* Score Bar */}
                      <div className="pt-2 max-w-sm">
                        <div className="flex justify-between text-xs font-mono mb-1">
                          <span className="text-slate-500">Eligibility Score</span>
                          <span className="font-bold text-cpcl-navy">{score}/100</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="h-2 rounded-full transition-all"
                            style={{
                              width: `${score}%`,
                              backgroundColor: score >= 85 ? '#16a34a' : score >= 60 ? '#f59e0b' : '#dc2626',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Decision Status & Actions */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-shrink-0 border-t sm:border-t-0 pt-4 sm:pt-0">
                    <div className="text-right sm:pr-4 sm:border-r border-slate-200">
                      <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Decision Status</span>
                      <Badge
                        variant={
                          decision === 'QUALIFIED'
                            ? 'compliant'
                            : decision === 'DISQUALIFIED'
                            ? 'discrepancy'
                            : 'under_review'
                        }
                        size="sm"
                        dot
                      >
                        {decision}
                      </Badge>
                    </div>

                    {decision === 'PENDING' ? (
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
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Order Logged</span>
                      </div>
                    )}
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
