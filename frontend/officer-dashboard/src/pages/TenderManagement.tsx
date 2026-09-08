import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Tender } from '../api/types'
import { formatINR } from '../lib/utils'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { FileSpreadsheet, Plus, ChevronRight, AlertCircle, Search, RotateCcw, Building2 } from 'lucide-react'

type StatusFilter = 'ALL' | 'OPEN' | 'CLOSED'

const statusBadge: Record<string, { variant: 'compliant' | 'discrepancy' | 'flagged' | 'under_review'; label: string }> = {
  OPEN:       { variant: 'compliant', label: 'Active' },
  CLOSED:     { variant: 'under_review', label: 'Closed' },
  EVALUATION: { variant: 'flagged', label: 'In Evaluation' },
  AWARDED:    { variant: 'compliant', label: 'Awarded' },
  DRAFT:      { variant: 'under_review', label: 'Draft' },
}

export const TenderManagement: React.FC = () => {
  const navigate = useNavigate()
  const [tenders, setTenders] = useState<Tender[]>([])
  const [filter, setFilter] = useState<StatusFilter>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [closingId, setClosingId] = useState<string | null>(null)
  const [confirmClose, setConfirmClose] = useState<Tender | null>(null)

  const loadTenders = async () => {
    setIsLoading(true)
    try {
      const t = await apiClient.getTenders()
      setTenders(t)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadTenders()
  }, [])

  const filtered = tenders.filter(t => {
    const matchesFilter =
      filter === 'ALL'
        ? true
        : filter === 'OPEN'
        ? t.status === 'OPEN'
        : t.status === 'CLOSED' || t.status === 'EVALUATION' || t.status === 'AWARDED'

    const q = searchQuery.toLowerCase().trim()
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.tender_number.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.refinery_unit.toLowerCase().includes(q)

    return matchesFilter && matchesSearch
  })

  const handleClose = async (tender: Tender) => {
    setConfirmClose(null)
    setClosingId(tender.id)
    try {
      await apiClient.closeTender(tender.id)
      setTenders(prev => prev.map(t => t.id === tender.id ? { ...t, status: 'CLOSED' } : t))
    } finally {
      setClosingId(null)
    }
  }

  const totalActive = tenders.filter(t => t.status === 'OPEN').length
  const totalClosed = tenders.filter(t => t.status !== 'OPEN').length
  const totalBids = tenders.reduce((acc, t) => acc + (t.total_bids || 0), 0)

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200 py-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-1">Procurement Management</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-cpcl-navy">
              Tender Management
            </h1>
            <p className="text-sm text-slate-500 mt-1">Live tracking, proposal review, and lifecycle status for CPCL refinery tenders.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadTenders}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/create-tender')}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Create New Tender
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 space-y-6">
        {/* Dynamic Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-subtle">
            <span className="text-[11px] font-mono text-slate-400 uppercase block">Total Tenders</span>
            <span className="text-2xl font-bold font-mono text-cpcl-navy">{tenders.length}</span>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-subtle">
            <span className="text-[11px] font-mono text-emerald-600 uppercase block">Active / Open</span>
            <span className="text-2xl font-bold font-mono text-emerald-700">{totalActive}</span>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-subtle">
            <span className="text-[11px] font-mono text-slate-400 uppercase block">Closed / Archived</span>
            <span className="text-2xl font-bold font-mono text-slate-700">{totalClosed}</span>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-subtle">
            <span className="text-[11px] font-mono text-cpcl-saffron uppercase block">Proposals Received</span>
            <span className="text-2xl font-bold font-mono text-slate-800">{totalBids}</span>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Filter Tabs */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-full w-fit">
            {(['ALL', 'OPEN', 'CLOSED'] as StatusFilter[]).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold font-mono tracking-wider transition-all cursor-pointer ${
                  filter === f
                    ? 'bg-cpcl-navy text-white shadow-sm'
                    : 'text-slate-600 hover:text-cpcl-navy'
                }`}
              >
                {f === 'ALL' ? `All (${tenders.length})` : f === 'OPEN' ? `Active (${totalActive})` : `Closed (${totalClosed})`}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Filter by ref, title, category..."
              className="w-full bg-white border border-slate-200 rounded-full pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cpcl-navy/20"
            />
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-20 rounded-3xl bg-white border border-slate-200 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-16 text-center shadow-subtle">
            <FileSpreadsheet className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-base font-semibold text-slate-600 mb-1">No matching tenders found</p>
            <p className="text-sm text-slate-400">Try adjusting your search criteria or create a new tender.</p>
            <Button
              variant="primary"
              size="sm"
              className="mt-5"
              onClick={() => navigate('/create-tender')}
            >
              Create New Tender
            </Button>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-subtle">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-mono text-[11px] uppercase bg-slate-50/50">
                    <th className="px-6 py-4 font-semibold">Tender Reference</th>
                    <th className="px-6 py-4 font-semibold">Package Title &amp; Category</th>
                    <th className="px-6 py-4 font-semibold">Estimated Value</th>
                    <th className="px-6 py-4 font-semibold text-center">Proposals</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Closing Date</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map(tender => {
                    const sb = statusBadge[tender.status] || { variant: 'under_review' as const, label: tender.status }
                    const isClosing = closingId === tender.id
                    return (
                      <tr key={tender.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-mono text-xs font-bold text-cpcl-navy bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200/80">
                            {tender.tender_number}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800 line-clamp-1">{tender.title}</p>
                          <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                            <span>{tender.category}</span>
                            <span>&bull;</span>
                            <span className="text-slate-500 font-mono text-[11px]">{tender.refinery_unit}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs font-bold text-cpcl-navy">
                          {formatINR(tender.estimated_value)}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                            {tender.total_bids || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={sb.variant} size="sm" dot>{sb.label}</Badge>
                        </td>
                        <td className="px-6 py-4 text-slate-600 font-mono text-xs">
                          {new Date(tender.closing_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-3">
                            <Link
                              to={`/tenders/${tender.id}/bids`}
                              className="text-xs font-semibold text-cpcl-navy hover:underline flex items-center gap-1"
                            >
                              <span>View Bids</span>
                              <ChevronRight className="w-3 h-3" />
                            </Link>
                            {tender.status === 'OPEN' && (
                              <button
                                onClick={() => setConfirmClose(tender)}
                                disabled={isClosing}
                                className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50 cursor-pointer"
                              >
                                {isClosing ? 'Closing...' : 'Close'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmClose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full shadow-xl">
            <AlertCircle className="w-8 h-8 text-amber-500 mb-4" />
            <h3 className="text-lg font-extrabold text-cpcl-navy mb-2">Close this tender?</h3>
            <p className="text-sm text-slate-500 mb-2">
              <strong>{confirmClose.title}</strong>
            </p>
            <p className="text-sm text-slate-500 mb-6">
              Closing the tender will stop accepting new applications. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmClose(null)}
                className="flex-1 py-2.5 rounded-full border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleClose(confirmClose)}
                className="flex-1 py-2.5 rounded-full bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
              >
                Yes, Close Tender
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
