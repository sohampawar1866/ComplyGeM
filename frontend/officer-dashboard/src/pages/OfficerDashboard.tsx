import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Bid, Tender } from '../api/types'
import { formatINR } from '../lib/utils'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import {
  AlertTriangle,
  FileSpreadsheet,
  Clock,
  ArrowRight,
  Users,
  History,
  BookOpen,
} from 'lucide-react'

export const OfficerDashboard: React.FC = () => {
  const navigate = useNavigate()
  const [bids, setBids] = useState<Bid[]>([])
  const [tenders, setTenders] = useState<Tender[]>([])
  const [filterRisk, setFilterRisk] = useState<string>('ALL')

  useEffect(() => {
    const fetchData = async () => {
      const [allBids, allTenders] = await Promise.all([
        apiClient.getAllBids(),
        apiClient.getTenders(),
      ])
      setBids(allBids)
      setTenders(allTenders)
    }
    fetchData()
  }, [])

  const filteredBids = bids.filter((b) => {
    if (filterRisk === 'ALL') return true
    return b.risk_level === filterRisk
  })

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Officer Header */}
      <div className="bg-white border-b border-slate-200 py-10 px-4 sm:px-8 shadow-subtle">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy/70 font-semibold">
                Procurement & Contracts Directorate - Manali Refinery
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-cpcl-navy-dark">
              Procurement Officer Cockpit
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Real-time supervisory dashboard for evaluating contractor dossiers, resolving Rule 144(xi) flags, and rendering formal qualification orders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => navigate('/officer/logic')}
              leftIcon={<BookOpen className="w-3.5 h-3.5" />}
            >
              System Logic &amp; Help
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => navigate('/officer/audit')}
              leftIcon={<History className="w-3.5 h-3.5" />}
            >
              Audit Trail
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => navigate('/officer/create-tender')}
              leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
            >
              Create New Tender
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8">
        {/* KPI Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold">
                Active Tenders
              </span>
              <FileSpreadsheet className="w-4 h-4 text-cpcl-navy" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-cpcl-navy-dark">
              {tenders.length}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Total value: ~₹61.5 Cr under procurement
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold">
                Bids in Evaluation Queue
              </span>
              <Users className="w-4 h-4 text-sky-600" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-sky-700">{bids.length}</div>
            <p className="text-[11px] text-slate-500 mt-1">
              Multi-engine OCR verification in progress
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold">
                Critical Flags Detected
              </span>
              <AlertTriangle className="w-4 h-4 text-cpcl-red" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-cpcl-red">
              {bids.filter((b) => b.risk_level === 'HIGH').length}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Rule 144(xi) & turnover discrepancies
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold">
                Turnaround Speed
              </span>
              <Clock className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-emerald-700">&lt; 45s</div>
            <p className="text-[11px] text-slate-500 mt-1">
              From submission to full cross-verification
            </p>
          </div>
        </div>

        {/* Evaluation Queue Section */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy/70 font-semibold block mb-1">
                Priority Inspection Queue
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-cpcl-navy-dark">
                Pending Contractor Bid Proposals
              </h2>
            </div>

            {/* Risk filter tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full text-xs overflow-x-auto max-w-full">
              {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((risk) => (
                <button
                  key={risk}
                  onClick={() => setFilterRisk(risk)}
                  className={`px-3.5 py-1.5 rounded-full font-medium transition-all whitespace-nowrap ${
                    filterRisk === risk
                      ? 'bg-white text-cpcl-navy shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-cpcl-navy'
                  }`}
                >
                  {risk === 'ALL' ? 'All Bids' : `${risk} Risk`}
                </button>
              ))}
            </div>
          </div>

          {/* Table / Cards */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="pb-3 font-semibold">Bidder Entity</th>
                  <th className="pb-3 font-semibold">Target Tender</th>
                  <th className="pb-3 font-semibold">Declared Turnover</th>
                  <th className="pb-3 font-semibold">MII Local %</th>
                  <th className="pb-3 font-semibold">Compliance Score</th>
                  <th className="pb-3 font-semibold">Risk Level</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBids.map((bid) => (
                  <tr key={bid.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="py-4 pr-4">
                      <div className="font-bold text-slate-900 text-sm">{bid.company_name}</div>
                      <div className="font-mono text-[11px] text-slate-400">
                        GSTIN: {bid.gstin}
                      </div>
                    </td>
                    <td className="py-4 pr-4">
                      <div className="font-medium text-slate-800 line-clamp-1 max-w-xs">
                        {bid.tender_title || bid.tender_number}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">{bid.tender_number}</div>
                    </td>
                    <td className="py-4 pr-4 font-mono font-semibold text-slate-800">
                      {formatINR(bid.annual_turnover)}
                    </td>
                    <td className="py-4 pr-4 font-mono font-semibold text-cpcl-saffron">
                      {bid.make_in_india_pct}% MII
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-cpcl-navy">
                          {bid.compliance_score || 0}/100
                        </span>
                      </div>
                    </td>
                    <td className="py-4 pr-4">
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
                    <td className="py-4 pr-4">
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
                    <td className="py-4 text-right">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => navigate(`/officer/review/${bid.id}`)}
                        rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                      >
                        Inspect Workbench
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
