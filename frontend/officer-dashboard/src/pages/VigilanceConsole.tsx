import React, { useState, useEffect } from 'react'
import {
  ShieldAlert,
  Gavel,
  FileText,
  AlertTriangle,
  Search,
  RefreshCw,
  Plus,
  Clock,
  ExternalLink,
  ShieldX,
  History,
  Building2,
  FileSpreadsheet,
} from 'lucide-react'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { EscalateModal } from '../components/vigilance/EscalateModal'
import { ShowCauseNoticeModal } from '../components/vigilance/ShowCauseNoticeModal'
import { FinalDecreeModal } from '../components/vigilance/FinalDecreeModal'

export const VigilanceConsole: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ESCALATIONS' | 'SHOW_CAUSE' | 'DEBARMENTS' | 'AUDIT'>('ESCALATIONS')
  const [escalations, setEscalations] = useState<any[]>([])
  const [debarments, setDebarments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  // Modal triggers
  const [showEscalateModal, setShowEscalateModal] = useState(false)
  const [selectedEscalationForShowCause, setSelectedEscalationForShowCause] = useState<any | null>(null)
  const [selectedEscalationForDecree, setSelectedEscalationForDecree] = useState<any | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [escRes, debRes] = await Promise.all([
        fetch('http://localhost:8000/api/v1/vigilance/escalations', { credentials: 'include' }),
        fetch('http://localhost:8000/api/v1/vigilance/debarments', { credentials: 'include' }),
      ])

      const escData = await escRes.json()
      const debData = await debRes.json()

      if (escData.success) setEscalations(escData.data || [])
      if (debData.success) setDebarments(debData.data || [])
    } catch (err) {
      console.error('Failed to fetch vigilance data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Calculate Metrics
  const activeEscalationsCount = escalations.filter((e) => e.status === 'ESCALATED').length
  const showCauseCount = escalations.filter((e) => e.status === 'SHOW_CAUSE_ISSUED').length
  const activeDebarmentsCount = debarments.filter((d) => d.status === 'ACTIVE').length
  const clearedCount = escalations.filter(
    (e) => e.status === 'FINAL_DECREE' && e.finalDecree?.decreeType === 'CLEARED'
  ).length

  // Filtered Lists
  const filteredEscalations = escalations.filter(
    (e) =>
      e.status === 'ESCALATED' &&
      (e.vendorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.vendorGstin?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.reason?.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const filteredShowCause = escalations.filter(
    (e) =>
      e.status === 'SHOW_CAUSE_ISSUED' &&
      (e.vendorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.vendorGstin?.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const filteredDebarments = debarments.filter(
    (d) =>
      d.vendorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.vendorGstin?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.gfrRuleCitation?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const auditLogEntries = escalations.flatMap((e) =>
    (e.auditTrail || []).map((a: any) => ({
      ...a,
      vendorName: e.vendorName,
      vendorGstin: e.vendorGstin,
    }))
  ).sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

  const getSeverityBadge = (code: string) => {
    switch (code) {
      case 'CODE_A':
        return <Badge variant="flagged">Code A (2Y Forgery)</Badge>
      case 'CODE_B':
        return <Badge variant="discrepancy">Code B (1Y Local Content)</Badge>
      case 'CODE_C':
        return <Badge variant="flagged" className="bg-purple-100 text-purple-800 border-purple-300">Code C (3Y Land Border)</Badge>
      case 'CODE_D':
        return <Badge variant="compliant" className="bg-amber-100 text-amber-800 border-amber-300">Code D (Caution)</Badge>
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Banner Header */}
      <div className="bg-[#001428] rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-red-600/10 to-transparent pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight">Chief Vigilance Officer Console</h1>
                <Badge variant="flagged" className="bg-red-500/20 text-red-300 border-red-500/40 text-[10px]">
                  GFR 151 Registry Active
                </Badge>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                CPCL Procurement &amp; Anti-Fraud Directorate — Track high-risk dossier escalations, issue binding 7-day Show Cause notices, and enforce institutional GFR 151 debarments.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={fetchData}
              className="border-slate-700 text-slate-200 hover:bg-slate-800"
              leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
            >
              Refresh Data
            </Button>

            <Button
              size="sm"
              variant="primary"
              onClick={() => setShowEscalateModal(true)}
              className="bg-[#de2d26] hover:bg-red-700 text-white"
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Escalate Vendor
            </Button>
          </div>
        </div>

        {/* 4 Metric Ticker Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">Open Escalations</span>
            <span className="text-xl font-bold text-amber-400 flex items-center gap-2 mt-0.5">
              {activeEscalationsCount}
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            </span>
          </div>

          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">Show Cause Pending</span>
            <span className="text-xl font-bold text-yellow-300 mt-0.5 block">{showCauseCount}</span>
          </div>

          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">Active GFR 151 Debarments</span>
            <span className="text-xl font-bold text-red-400 mt-0.5 block">{activeDebarmentsCount}</span>
          </div>

          <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium block">Cleared Dossiers</span>
            <span className="text-xl font-bold text-emerald-400 mt-0.5 block">{clearedCount}</span>
          </div>
        </div>
      </div>

      {/* Filter and Navigation Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto">
          <button
            onClick={() => setActiveTab('ESCALATIONS')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'ESCALATIONS'
                ? 'bg-cpcl-navy text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Escalation Queue</span>
            {activeEscalationsCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] bg-amber-500 text-white rounded-full">
                {activeEscalationsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('SHOW_CAUSE')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'SHOW_CAUSE'
                ? 'bg-cpcl-navy text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Show Cause Tracker</span>
            {showCauseCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] bg-yellow-500 text-slate-950 rounded-full font-bold">
                {showCauseCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('DEBARMENTS')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'DEBARMENTS'
                ? 'bg-cpcl-navy text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldX className="w-3.5 h-3.5 text-red-400" />
            <span>Debarment Registry (GFR 151)</span>
          </button>

          <button
            onClick={() => setActiveTab('AUDIT')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'AUDIT'
                ? 'bg-cpcl-navy text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Vigilance Audit Log</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search GSTIN, vendor..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cpcl-blue focus:outline-none"
          />
        </div>
      </div>

      {/* Tab 1: Escalations Queue */}
      {activeTab === 'ESCALATIONS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Open Vigilance Dossiers Requiring CVO Action ({filteredEscalations.length})
            </h3>
          </div>

          {filteredEscalations.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <ShieldAlert className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-medium">No open escalations in queue.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredEscalations.map((esc) => (
                <div key={esc._id} className="p-5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-bold text-slate-900">{esc.vendorName}</span>
                      <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {esc.vendorGstin}
                      </span>
                      <Badge variant="flagged" className="bg-amber-50 text-amber-800 border-amber-300">
                        {esc.triggerType || 'MANUAL_OFFICER'}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2">{esc.reason}</p>

                    <div className="flex items-center gap-4 text-[11px] text-slate-400 font-mono pt-1">
                      <span>Escalated By: {esc.escalatedByName || 'Procurement Officer'}</span>
                      <span>•</span>
                      <span>Date: {new Date(esc.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-amber-300 text-amber-800 hover:bg-amber-50"
                      leftIcon={<FileText className="w-3.5 h-3.5" />}
                      onClick={() => setSelectedEscalationForShowCause(esc)}
                    >
                      Issue Show Cause
                    </Button>

                    <Button
                      size="sm"
                      variant="primary"
                      className="bg-[#de2d26] hover:bg-red-700 text-white"
                      leftIcon={<Gavel className="w-3.5 h-3.5" />}
                      onClick={() => setSelectedEscalationForDecree(esc)}
                    >
                      Final Decree
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Show Cause Tracker */}
      {activeTab === 'SHOW_CAUSE' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-amber-50/60 border-b border-amber-200 flex items-center justify-between text-amber-900">
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Pending 7-Day Show Cause Response Tracker ({filteredShowCause.length})
            </h3>
          </div>

          {filteredShowCause.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <Clock className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-medium">No pending Show Cause notices.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredShowCause.map((esc) => {
                const details = esc.showCauseDetails || {}
                const deadline = details.responseDeadline ? new Date(details.responseDeadline) : null
                const hasResponded = !!details.bidderResponseText

                return (
                  <div key={esc._id} className="p-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">{esc.vendorName}</span>
                          <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {esc.vendorGstin}
                          </span>
                          {hasResponded ? (
                            <Badge variant="compliant" className="bg-emerald-100 text-emerald-800 border-emerald-300">
                              Response Received
                            </Badge>
                          ) : (
                            <Badge variant="discrepancy" className="bg-yellow-100 text-yellow-900 border-yellow-300">
                              Pending Response
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 font-mono mt-1">
                          Notice Issued: {details.issuedAt ? new Date(details.issuedAt).toLocaleDateString() : 'N/A'} | Deadline: {deadline ? deadline.toLocaleDateString() : '7 Days'}
                        </p>
                      </div>

                      <Button
                        size="sm"
                        variant="primary"
                        className="bg-[#de2d26] hover:bg-red-700 text-white shrink-0"
                        leftIcon={<Gavel className="w-3.5 h-3.5" />}
                        onClick={() => setSelectedEscalationForDecree(esc)}
                      >
                        Issue Final Decree
                      </Button>
                    </div>

                    {/* Notice Text Box */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-mono text-slate-700">
                      <p className="font-semibold text-slate-900 mb-1">Dispatched Notice Text:</p>
                      <p className="whitespace-pre-wrap">{details.noticeText || 'No notice text recorded.'}</p>
                    </div>

                    {/* Bidder Response if Available */}
                    {hasResponded && (
                      <div className="p-3 bg-emerald-50/80 rounded-xl border border-emerald-200 text-xs font-mono text-emerald-950">
                        <p className="font-semibold text-emerald-900 mb-1">Bidder Formal Explanation Response:</p>
                        <p className="whitespace-pre-wrap">{details.bidderResponseText}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Debarment Registry (GFR 151) */}
      {activeTab === 'DEBARMENTS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldX className="w-4 h-4 text-red-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider">
                Official GFR 151 Internal Debarment &amp; Blacklist Registry ({filteredDebarments.length})
              </h3>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Vendor &amp; GSTIN</th>
                  <th className="py-3 px-4">GFR 151 Citation</th>
                  <th className="py-3 px-4">Severity Code</th>
                  <th className="py-3 px-4">Effective Dates</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Order Document</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredDebarments.map((deb) => (
                  <tr key={deb._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{deb.vendorName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{deb.vendorGstin}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-xs truncate font-medium">
                      {deb.gfrRuleCitation || 'GFR 151 Rules'}
                    </td>
                    <td className="py-3.5 px-4">
                      {getSeverityBadge(deb.debarmentCode)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600 text-[11px]">
                      <p>From: {new Date(deb.effectiveFrom).toLocaleDateString()}</p>
                      <p>Until: {new Date(deb.effectiveUntil).toLocaleDateString()}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      {deb.status === 'ACTIVE' ? (
                        <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-red-100 text-red-800 border border-red-300 inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                          ACTIVE DEBARRED
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-slate-100 text-slate-600">
                          {deb.status}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <a
                        href={deb.decreeDocumentUrl || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-cpcl-blue hover:underline"
                      >
                        <span>View PDF</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Vigilance Audit Log */}
      {activeTab === 'AUDIT' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Immutable Vigilance Action Log Trail ({auditLogEntries.length})
            </h3>
          </div>

          <div className="divide-y divide-slate-100">
            {auditLogEntries.map((log: any, idx: number) => (
              <div key={idx} className="p-4 text-xs flex items-start justify-between gap-4 font-mono">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{log.action}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-700 font-semibold">{log.vendorName}</span>
                    <span className="text-slate-400">({log.vendorGstin})</span>
                  </div>
                  <p className="text-slate-600 text-[11px]">{log.notes}</p>
                </div>
                <div className="text-right shrink-0 text-[10px] text-slate-500">
                  <p>{new Date(log.timestamp).toLocaleDateString()}</p>
                  <p>{new Date(log.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <EscalateModal
        isOpen={showEscalateModal}
        onClose={() => setShowEscalateModal(false)}
        onSuccess={fetchData}
      />

      {selectedEscalationForShowCause && (
        <ShowCauseNoticeModal
          isOpen={!!selectedEscalationForShowCause}
          escalationId={selectedEscalationForShowCause._id}
          vendorName={selectedEscalationForShowCause.vendorName}
          vendorGstin={selectedEscalationForShowCause.vendorGstin}
          onClose={() => setSelectedEscalationForShowCause(null)}
          onSuccess={fetchData}
        />
      )}

      {selectedEscalationForDecree && (
        <FinalDecreeModal
          isOpen={!!selectedEscalationForDecree}
          escalationId={selectedEscalationForDecree._id}
          vendorName={selectedEscalationForDecree.vendorName}
          vendorGstin={selectedEscalationForDecree.vendorGstin}
          onClose={() => setSelectedEscalationForDecree(null)}
          onSuccess={fetchData}
        />
      )}
    </div>
  )
}
