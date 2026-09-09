import React, { useState } from 'react'
import { Clock, FileText, Send, CheckCircle2, AlertTriangle, X } from 'lucide-react'
import { useDebarment } from '../../context/DebarmentContext'

export const ShowCauseResponseCard: React.FC = () => {
  const { showCauseNotices, submitShowCauseResponse } = useDebarment()
  const [selectedNotice, setSelectedNotice] = useState<any | null>(null)
  const [responseText, setResponseText] = useState('')
  const [evidenceDocs, setEvidenceDocs] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  if (!showCauseNotices || showCauseNotices.length === 0) return null

  const handleOpenModal = (notice: any) => {
    setSelectedNotice(notice)
    setResponseText(notice.showCauseDetails?.bidderResponseText || '')
    setSuccess(false)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!responseText.trim()) {
      setError('Response text is required.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const docsArray = evidenceDocs
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)

      await submitShowCauseResponse(selectedNotice._id, responseText, docsArray)
      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'An error occurred while submitting response')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4 my-6">
      {showCauseNotices.map((notice) => {
        const details = notice.showCauseDetails || {}
        const deadline = details.responseDeadline ? new Date(details.responseDeadline) : null
        const hasResponded = !!details.bidderResponseText

        return (
          <div
            key={notice._id}
            className="p-5 bg-amber-50/90 border border-amber-300 rounded-2xl shadow-sm space-y-3 relative"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-800 flex items-center justify-center font-bold shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-amber-950">
                    Active Vigilance Show Cause Notice Issued
                  </h4>
                  <p className="text-xs text-amber-800 font-mono">
                    Deadline: {deadline ? deadline.toLocaleDateString() : '7 Days'} (Mandatory GFR Response Window)
                  </p>
                </div>
              </div>

              {hasResponded ? (
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold rounded-full inline-flex items-center gap-1.5 self-start sm:self-auto">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Response Submitted
                </span>
              ) : (
                <button
                  onClick={() => handleOpenModal(notice)}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Explanation Response
                </button>
              )}
            </div>

            <div className="p-3 bg-white/80 rounded-xl border border-amber-200 text-xs font-mono text-amber-950">
              <p className="font-semibold text-amber-900 mb-1">Notice Details:</p>
              <p className="whitespace-pre-wrap">{details.noticeText}</p>
            </div>
          </div>
        )
      })}

      {/* Response Modal */}
      {selectedNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-amber-600 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5" />
                <div>
                  <h3 className="text-base font-bold">Submit Show Cause Explanation</h3>
                  <p className="text-xs text-amber-100 font-mono">CPCL Vigilance Directorate</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedNotice(null)}
                className="text-amber-100 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {success ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">Explanation Response Submitted</h4>
                <p className="text-xs text-slate-600">
                  Your formal response has been logged into the CVO dossier.
                </p>
                <button
                  onClick={() => setSelectedNotice(null)}
                  className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl w-full"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {error && (
                  <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Formal Explanation &amp; Rebuttal Text *
                  </label>
                  <textarea
                    rows={5}
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    placeholder="State full justification, statutory references, and supporting evidence..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Supporting Document URLs (1 per line)
                  </label>
                  <textarea
                    rows={2}
                    value={evidenceDocs}
                    onChange={(e) => setEvidenceDocs(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    placeholder="https://drive.google.com/doc_ref.pdf"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedNotice(null)}
                    className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-all"
                  >
                    {loading ? 'Submitting...' : 'Transmit Formal Response'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
