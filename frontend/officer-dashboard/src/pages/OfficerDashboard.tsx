import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Bid, Tender, AuditLog } from '../api/types'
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
  Layers,
  Activity,
} from 'lucide-react'

export const OfficerDashboard: React.FC = () => {
  const navigate = useNavigate()
  const [bids, setBids] = useState<Bid[]>([])
  const [tenders, setTenders] = useState<Tender[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [stats, setStats] = useState<{ totalTenders: number; activeTenders: number; totalBids: number; highRiskBids: number } | null>(null)
  const [filterRisk, setFilterRisk] = useState<string>('ALL')

  useEffect(() => {
    const fetchData = async () => {
      const [allBids, allTenders, adminStats, logs] = await Promise.all([
        apiClient.getAllBids(),
        apiClient.getTenders(),
        apiClient.getAdminDashboardStats(),
        apiClient.getAuditLogs(),
      ])
      setBids(allBids)
      setTenders(allTenders)
      setStats(adminStats)
      setAuditLogs(logs.slice(0, 5))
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
                Procurement &amp; Contracts Directorate &bull; Manali Complex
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
              onClick={() => navigate('/tenders')}
              leftIcon={<Layers className="w-3.5 h-3.5" />}
            >
              Manage Tenders
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => navigate('/logic')}
              leftIcon={<BookOpen className="w-3.5 h-3.5" />}
            >
              Verification Logic
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => navigate('/audit')}
              leftIcon={<History className="w-3.5 h-3.5" />}
            >
              Audit Trail
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => navigate('/create-tender')}
              leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
            >
              Create New Tender
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 space-y-8">
        {/* KPI Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold">
                Active Tenders
              </span>
              <FileSpreadsheet className="w-4 h-4 text-cpcl-navy" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-cpcl-navy-dark">
              {stats?.activeTenders ?? tenders.length}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Total tenders in registry: {stats?.totalTenders ?? tenders.length}
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold">
                Bids in Evaluation Queue
              </span>
              <Users className="w-4 h-4 text-sky-600" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-sky-700">
              {stats?.totalBids ?? bids.length}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Automated verification in progress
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
              {stats?.highRiskBids ?? bids.filter((b) => b.risk_level === 'HIGH').length}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Rule 144(xi) &amp; turnover discrepancies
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
              Cross-verification latency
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
                  className={`px-3.5 py-1.5 rounded-full font-medium transition-all whitespace-nowrap cursor-pointer ${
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

          {/* Table */}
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
                  <th className="pb-3 font-semibold text-right">Actions</th>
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
                      <span className="font-mono font-bold text-sm text-cpcl-navy">
                        {bid.compliance_score || 0}/100
                      </span>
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
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => navigate(`/bids/${bid.id}/report`)}
                          className="text-xs font-semibold text-slate-600 hover:text-cpcl-navy px-2.5 py-1 hover:underline cursor-pointer"
                        >
                          Report
                        </button>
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
        </div>

        {/* Recent Audit Activity Feed */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cpcl-navy" />
              <h3 className="text-base font-bold text-cpcl-navy">Recent Supervisory Actions</h3>
            </div>
            <button
              onClick={() => navigate('/audit')}
              className="text-xs font-mono text-cpcl-navy font-semibold hover:underline cursor-pointer"
            >
              View Full Audit Trail &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100 gap-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-800 mr-2">{log.action.replace(/_/g, ' ')}</span>
                  <span className="text-slate-500">{log.details}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px] shrink-0">
                  <span>{log.actor}</span>
                  <span>&bull;</span>
                  <span>
                    {new Date(log.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
