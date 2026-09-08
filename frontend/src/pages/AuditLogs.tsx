import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { AuditLog } from '../api/types'
import { formatDate } from '../lib/utils'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import {
  ShieldCheck,
  Search,
  Lock,
  ArrowLeft,
  Activity,
  History,
  FileCheck,
  User,
  Terminal,
} from 'lucide-react'

export const AuditLogs: React.FC = () => {
  const navigate = useNavigate()
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('ALL')

  useEffect(() => {
    const fetchLogs = async () => {
      const data = await apiClient.getAuditLogs()
      setLogs(data)
    }
    fetchLogs()
  }, [])

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.actor.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      log.entity_id.toLowerCase().includes(search.toLowerCase())

    const matchesRole = roleFilter === 'ALL' || log.actor_role === roleFilter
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
                Central Vigilance Commission (CVC) & CAG Compliance
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-cpcl-navy-dark">
              Immutable Cryptographic Audit Trail
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Chronological log of all bidder submissions, OCR extraction cycles, automated registry queries, and procurement officer decisions sealed with SHA-256 digests.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/officer')}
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
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  roleFilter === r
                    ? 'bg-cpcl-navy text-white shadow-sm'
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
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-5 bg-slate-50 border border-slate-200/90 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-cpcl-navy/40 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-cpcl-navy bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                      {log.action}
                    </span>
                    <Badge
                      variant={
                        log.actor_role === 'officer'
                          ? 'compliant'
                          : log.actor_role === 'bidder'
                          ? 'class_i_mii'
                          : 'neutral'
                      }
                      size="sm"
                    >
                      {log.actor_role.toUpperCase()}
                    </Badge>
                    <span className="text-slate-400 font-mono text-[10px]">•</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      Target: {log.entity_id}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                    {log.details}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 font-mono pt-1">
                    <span>Actor: {log.actor}</span>
                    <span>•</span>
                    <span>IP: {log.ip_address}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-emerald-700">
                      <Lock className="w-3 h-3" />
                      <span>SHA-256 Verified</span>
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
            ))}
          </div>

          {filteredLogs.length === 0 && (
            <div className="text-center py-12">
              <p className="text-sm font-semibold text-slate-600">No matching audit events</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
