import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Tender } from '../api/types'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { FileSpreadsheet, Plus, ChevronRight, AlertCircle } from 'lucide-react'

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
  const [isLoading, setIsLoading] = useState(true)
  const [closingId, setClosingId] = useState<string | null>(null)
  const [confirmClose, setConfirmClose] = useState<Tender | null>(null)

  useEffect(() => {
    apiClient.getTenders().then((t: Tender[]) => {
      setTenders(t)
      setIsLoading(false)
    })
  }, [])

  const filtered = tenders.filter(t => {
    if (filter === 'ALL') return true
    if (filter === 'OPEN') return t.status === 'OPEN'
    if (filter === 'CLOSED') return t.status === 'CLOSED' || t.status === 'EVALUATION' || t.status === 'AWARDED'
    return true
  })

  const handleClose = async (tender: Tender) => {
    setConfirmClose(null)
    setClosingId(tender.id)
    await apiClient.closeTender(tender.id)
    setTenders(prev => prev.map(t => t.id === tender.id ? { ...t, status: 'CLOSED' } : t))
    setClosingId(null)
  }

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
            <p className="text-sm text-slate-500 mt-1">View, manage, and close all tender notices.</p>
          </div>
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

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8">
        {/* Filter Tabs */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-full w-fit mb-6">
          {(['ALL', 'OPEN', 'CLOSED'] as StatusFilter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                filter === f
                  ? 'bg-cpcl-navy text-white shadow-sm'
                  : 'text-slate-600 hover:text-cpcl-navy'
              }`}
            >
              {f === 'ALL' ? 'All Tenders' : f === 'OPEN' ? 'Active' : 'Closed'}
            </button>
          ))}
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-20 rounded-3xl bg-white border border-slate-200 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-16 text-center">
            <FileSpreadsheet className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-base font-semibold text-slate-600 mb-1">No tenders found</p>
            <p className="text-sm text-slate-400">Create your first tender to get started.</p>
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
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-mono text-[11px] uppercase">
                    <th className="px-6 py-4 font-semibold">Tender Number</th>
                    <th className="px-6 py-4 font-semibold">Title / Category</th>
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
                          <p className="font-mono text-xs text-slate-500">{tender.tender_number}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800 line-clamp-1">{tender.title}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{tender.category}</p>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={sb.variant} size="sm" dot>{sb.label}</Badge>
                        </td>
                        <td className="px-6 py-4 text-slate-600 font-mono text-xs">
                          {new Date(tender.closing_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/tenders/${tender.id}/bids`}
                              className="text-xs font-semibold text-cpcl-navy hover:underline flex items-center gap-1"
                            >
                              View Bids <ChevronRight className="w-3 h-3" />
                            </Link>
                            {tender.status === 'OPEN' && (
                              <button
                                onClick={() => setConfirmClose(tender)}
                                disabled={isClosing}
                                className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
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
