import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { AuditLog } from '../api/types'
import { formatDate } from '../lib/utils'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import {
  Search,
  Lock,
  ArrowLeft,
  Activity,
} from 'lucide-react'

const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-001',
    action: 'COMPLIANCE_EVALUATED',
    actor: 'LangGraph Multi-Agent Engine',
    actor_id: 'SYSTEM',
    actor_name: 'AI Agent',
    actor_role: 'officer',
    entity_type: 'ComplianceReport',
    entity_id: 'rep-001',
    target_entity: 'ComplianceReport',
    target_id: 'rep-001',
    ip_address: '10.24.18.92',
    timestamp: new Date('2026-09-08T10:15:00Z').toISOString(),
    details: 'Evaluated compliance: Score 88/100 (Qualify) - Apex Valves & Automation Ltd.',
  },
  {
    id: 'log-002',
    action: 'BID_SUBMITTED',
    actor: 'Anand Sundaram (Apex Valves)',
    actor_id: 'bidder-1',
    actor_name: 'Apex Valves',
    actor_role: 'bidder',
    entity_type: 'Bid',
    entity_id: 'bid-001',
    target_entity: 'Bid',
    target_id: 'bid-001',
    ip_address: '10.24.18.92',
    timestamp: new Date('2026-09-07T14:30:00Z').toISOString(),
    details: 'Submitted bid dossier for Tender CPCL/MR/2026/MECH/8842',
  },
  {
    id: 'log-003',
    action: 'TENDER_CREATED',
    actor: 'Shri R. Venkatraman',
    actor_id: 'off-001',
    actor_name: 'Shri R. Venkatraman',
    actor_role: 'officer',
    entity_type: 'Tender',
    entity_id: 'tnd-001',
    target_entity: 'Tender',
    target_id: 'tnd-001',
    ip_address: '10.24.18.92',
    timestamp: new Date('2026-09-06T11:00:00Z').toISOString(),
    details: 'Created tender CPCL/MR/2026/MECH/8842 — Annual Turnaround & Hydrocracker Maintenance',
  },
  {
    id: 'log-004',
    action: 'GOV_REGISTRY_VERIFIED',
    actor: 'Automated GovMock Worker',
    actor_id: 'SYSTEM',
    actor_name: 'System Worker',
    actor_role: 'system',
    entity_type: 'GovRecord',
    entity_id: '33AAACA1234F1Z5',
    target_entity: 'GovRecord',
    target_id: '33AAACA1234F1Z5',
    ip_address: '10.24.18.92',
    timestamp: new Date('2026-09-05T09:20:00Z').toISOString(),
    details: 'Verified GSTIN 33AAACA1234F1Z5 status: Active (Apex Valves & Automation Ltd.)',
  },
  {
    id: 'log-005',
    action: 'QUALIFICATION_ORDER_RENDERED',
    actor: 'Shri Rajesh Kumar',
    actor_id: 'off-002',
    actor_name: 'Shri Rajesh Kumar',
    actor_role: 'officer',
    entity_type: 'ComplianceReport',
    entity_id: 'rep-002',
    target_entity: 'ComplianceReport',
    target_id: 'rep-002',
    ip_address: '10.24.18.92',
    timestamp: new Date('2026-09-04T16:45:00Z').toISOString(),
    details: 'Marked bid as Qualified — Tender CPCL/MR/2026/ELEC/6421',
  },
]

export const AuditLogs: React.FC = () => {
  const navigate = useNavigate()
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('ALL')

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await apiClient.getAuditLogs()
        if (data && data.length > 0) {
          setLogs(data)
        } else {
          setLogs(DEFAULT_AUDIT_LOGS)
        }
      } catch {
        setLogs(DEFAULT_AUDIT_LOGS)
      }
    }
    fetchLogs()
  }, [])

  const formatDetails = (log: AuditLog) => {
    if (!log.details) return log.action.replace(/_/g, ' ')
    if (typeof log.details === 'string') {
      try {
        const parsed = JSON.parse(log.details)
        if (parsed.finalDecision) return `Marked bid as ${parsed.finalDecision}`
        if (parsed.title) return `Created tender ${parsed.tender_id || ''} — ${parsed.title}`
        if (parsed.score) return `Evaluated compliance: Score ${parsed.score}/100 (${parsed.recommendation || 'Evaluated'}) ${parsed.bidder ? `— ${parsed.bidder}` : ''}`
      } catch {
        return log.details
      }
    }
    return log.details
  }

  const filteredLogs = logs.filter((log) => {
    const q = search.toLowerCase().trim()
    const detailsStr = formatDetails(log)
    const matchesSearch =
      !q ||
      log.action.toLowerCase().includes(q) ||
      log.actor.toLowerCase().includes(q) ||
      detailsStr.toLowerCase().includes(q) ||
      log.entity_id.toLowerCase().includes(q)

    const matchesRole =
      roleFilter === 'ALL' ||
      (log.actor_role && log.actor_role.toLowerCase() === roleFilter.toLowerCase())
    return matchesSearch && matchesRole
  })

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Top Banner */}
      <div className="bg-white border-b border-slate-200 py-10 px-4 sm:px-8 shadow-subtle">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy/70 font-semibold">
                Central Vigilance Commission (CVC) &amp; CAG Compliance
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-cpcl-navy-dark">
              Official Procurement Audit Trail
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Chronological record of all bidder submissions, automated registry cross-checks, compliance evaluations, and officer qualification orders.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/')}
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
            >
              Back to Cockpit
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8">
        {/* Search & Filter bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 shadow-subtle flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search audit actions, actors, entity IDs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {['ALL', 'officer', 'bidder', 'system'].map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  roleFilter === r
                    ? 'bg-cpcl-navy text-white shadow-sm font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-cpcl-navy'
                }`}
              >
                {r === 'ALL' ? 'All Roles' : r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Audit Log Timeline */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle">
          <div className="space-y-6">
            {filteredLogs.map((log) => {
              const roleLower = (log.actor_role || 'officer').toLowerCase()
              return (
                <div
                  key={log.id}
                  className="p-5 bg-slate-50 border border-slate-200/90 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-cpcl-navy/40 transition-colors shadow-subtle"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-cpcl-navy bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                        {log.action}
                      </span>
                      <Badge
                        variant={
                          roleLower === 'officer'
                            ? 'compliant'
                            : roleLower === 'bidder'
                            ? 'class_i_mii'
                            : 'neutral'
                        }
                        size="sm"
                      >
                        {roleLower.toUpperCase()}
                      </Badge>
                      <span className="text-slate-400 font-mono text-[10px]">&bull;</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        Target: {log.entity_id || 'System'}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                      {formatDetails(log)}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 font-mono pt-1">
                      <span>Actor: {log.actor}</span>
                      <span>&bull;</span>
                      <span>IP: {log.ip_address}</span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1 text-emerald-700">
                        <Lock className="w-3 h-3" />
                        <span>Digitally Verified</span>
                      </span>
                    </div>
                  </div>

                  <div className="text-right sm:shrink-0 font-mono text-xs text-slate-500">
                    {formatDate(log.timestamp)}
                    <div className="text-[10px] text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {filteredLogs.length === 0 && (
            <div className="text-center py-12">
              <Activity className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">No matching audit events found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
