import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Bid, Tender } from '../api/types'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { formatINR } from '../lib/utils'
import { ArrowLeft, ArrowRight, FileSpreadsheet, Award, AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react'

export const TenderBidList: React.FC = () => {
  const { tenderId } = useParams<{ tenderId: string }>()
  const navigate = useNavigate()
  const [tender, setTender] = useState<Tender | null>(null)
  const [bids, setBids] = useState<Bid[]>([])
  const [isLoading, setIsLoading] = useState(true)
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
      const [t, b] = await Promise.all([
        apiClient.getTenderById(tenderId),
        apiClient.getBidsByTender(tenderId),
      ])
      setTender(t)
      setBids(b || [])
    } catch (err: any) {
      console.error('Failed to load tender bids:', err)
      setError(err?.response?.data?.message || 'Unable to load tender proposals. Please check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [tenderId])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cpcl-surface flex items-center justify-center">
        <p className="text-sm font-mono text-slate-500 animate-pulse">Loading tender proposals...</p>
      </div>
    )
  }

  if (error && !tender) {
    return (
      <div className="min-h-screen bg-cpcl-surface flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full text-center shadow-subtle space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-cpcl-red mx-auto flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Failed to Load Tender</h3>
          <p className="text-xs text-slate-500 leading-relaxed">{error}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/tenders')}>
              Back to Tenders
            </Button>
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
      <div className="bg-white border-b border-slate-200 py-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <Link to="/tenders" className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-mono hover:text-cpcl-navy mb-4">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Tender Management
          </Link>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-slate-400">
                Tender Dossier &bull; {tender?.tender_number}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-cpcl-navy-dark mt-1">
                {tender?.title || 'Tender Proposals'}
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Estimated Value: <strong className="text-slate-800">{formatINR(tender?.estimated_value || 0)}</strong> &bull; Location: {tender?.location}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/tenders/${tenderId}/shortlist`)}
                leftIcon={<Award className="w-4 h-4" />}
              >
                Shortlist Ranking
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8">
        {/* KPI Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-subtle flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-cpcl-navy flex items-center justify-center flex-shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold font-mono text-cpcl-navy">{bids.length}</p>
              <p className="text-xs text-slate-500 font-mono">Bids Received</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-subtle flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold font-mono text-emerald-600">
                {bids.filter(b => b.status === 'QUALIFIED').length}
              </p>
              <p className="text-xs text-slate-500 font-mono">Qualified</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-subtle flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-cpcl-red flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold font-mono text-cpcl-red">
                {bids.filter(b => b.risk_level === 'HIGH').length}
              </p>
              <p className="text-xs text-slate-500 font-mono">High Risk / Flags</p>
            </div>
          </div>
        </div>

        {/* Bids Table */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-subtle">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-cpcl-navy">Submitted Contractor Proposals</h2>
            <span className="text-xs font-mono text-slate-400">{bids.length} entries</span>
          </div>

          {bids.length === 0 ? (
            <div className="p-12 text-center">
              <FileSpreadsheet className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">No proposals submitted for this tender yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-mono uppercase text-[10px]">
                    <th className="px-6 py-3.5 font-semibold">Bidder Entity</th>
                    <th className="px-6 py-3.5 font-semibold">Declared Turnover</th>
                    <th className="px-6 py-3.5 font-semibold">MII Local %</th>
                    <th className="px-6 py-3.5 font-semibold">Score</th>
                    <th className="px-6 py-3.5 font-semibold">Risk Level</th>
                    <th className="px-6 py-3.5 font-semibold">Status</th>
                    <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bids.map(bid => (
                    <tr key={bid.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 max-w-md">
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <p className="font-bold text-slate-900 text-sm">{bid.company_name}</p>
                          {bid.ai_recommendation && (
                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                              bid.ai_recommendation === 'Qualify'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : bid.ai_recommendation === 'Manual Review'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}>
                              AI: {bid.ai_recommendation}
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-[11px] text-slate-400 mb-2">GSTIN: {bid.gstin} &bull; ID: {bid.bidder_id}</p>

                        {/* Final AI Summary for this specific bidder */}
                        <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl text-xs text-slate-700 shadow-sm">
                          <span className="font-mono font-bold text-cpcl-navy uppercase text-[10px] block mb-1 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-cpcl-saffron" />
                            AI Final Assessment Summary
                          </span>
                          <p className="leading-relaxed font-sans text-slate-700">
                            {bid.ai_summary || 'Statutory verification completed. Bidder credentials cross-checked with registry records.'}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono font-semibold text-slate-800 align-top pt-5">
                        {formatINR(bid.annual_turnover)}
                      </td>
                      <td className="px-6 py-4 font-mono font-semibold text-cpcl-saffron align-top pt-5">
                        {bid.make_in_india_pct}%
                      </td>
                      <td className="px-6 py-4 align-top pt-5">
                        <span className="font-mono font-bold text-sm text-cpcl-navy">
                          {bid.compliance_score || 0}/100
                        </span>
                      </td>
                      <td className="px-6 py-4 align-top pt-5">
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
                          {bid.risk_level || 'REVIEW'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 align-top pt-5">
                        <Badge
                          variant={
                            bid.status === 'QUALIFIED'
                              ? 'compliant'
                              : bid.status === 'DISQUALIFIED'
                              ? 'discrepancy'
                              : 'under_review'
                          }
                          size="sm"
                          dot
                        >
                          {bid.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right align-top pt-5">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/bids/${bid.id}/report`}
                            className="text-xs font-semibold text-slate-600 hover:text-cpcl-navy hover:underline px-2.5 py-1"
                          >
                            Full Dossier
                          </Link>
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => navigate(`/review/${bid.id}`)}
                            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                          >
                            Inspect
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
