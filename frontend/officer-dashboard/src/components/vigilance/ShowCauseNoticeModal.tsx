import React, { useState } from 'react'
import { X, AlertCircle, FileText, Send, Calendar, Clock } from 'lucide-react'
import { Button } from '../common/Button'

interface ShowCauseNoticeModalProps {
  isOpen: boolean
  escalationId: string
  vendorName: string
  vendorGstin: string
  onClose: () => void
  onSuccess?: () => void
}

export const ShowCauseNoticeModal: React.FC<ShowCauseNoticeModalProps> = ({
  isOpen,
  escalationId,
  vendorName,
  vendorGstin,
  onClose,
  onSuccess,
}) => {
  const [noticeText, setNoticeText] = useState(
    `OFFICIAL SHOW CAUSE NOTICE UNDER GFR RULE 151\n\nTake notice that based on technical evaluation by the Procurement & Vigilance Directorate, reasonable grounds exist regarding suspected document discrepancy / non-compliance in your proposal submission.\n\nYou are hereby directed to SHOW CAUSE within SEVEN (7) DAYS from the date of issuance of this notice as to why your firm should not be debarred under GFR 151 rules from participating in public procurement tenders.`
  )
  const [evidenceDocs, setEvidenceDocs] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  // Compute 7 day deadline for preview
  const now = new Date()
  const deadline = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!noticeText.trim()) {
      setError('Notice text cannot be empty.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const docsArray = evidenceDocs
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)

      const response = await fetch(
        `http://localhost:8000/api/v1/vigilance/escalations/${escalationId}/show-cause`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            noticeText,
            evidenceDocs: docsArray,
          }),
        }
      )

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to issue Show Cause Notice')
      }

      if (onSuccess) onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'An error occurred while dispatching notice')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-amber-600 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">Issue Official Show Cause Notice</h3>
              <p className="text-xs text-amber-100 font-mono">Target Vendor: {vendorName} ({vendorGstin})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-amber-100 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Timeline Callout */}
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-amber-900 text-xs">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Mandatory GFR Response Window:</span>
            </div>
            <div className="flex items-center gap-1.5 font-bold font-mono text-amber-950">
              <Calendar className="w-3.5 h-3.5" />
              <span>7 Days (Expires {deadline.toLocaleDateString()})</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Show Cause Notice Content *
            </label>
            <textarea
              rows={6}
              value={noticeText}
              onChange={(e) => setNoticeText(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono text-slate-800 leading-relaxed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Evidence Document Links (1 per line)
            </label>
            <textarea
              rows={2}
              value={evidenceDocs}
              onChange={(e) => setEvidenceDocs(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono"
              placeholder="/uploads/inspection_report_8821.pdf"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="bg-amber-600 hover:bg-amber-700 text-white"
              isLoading={loading}
              leftIcon={<Send className="w-3.5 h-3.5" />}
            >
              Dispatch Official Notice
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
