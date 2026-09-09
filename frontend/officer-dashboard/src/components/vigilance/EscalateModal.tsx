import React, { useState } from 'react'
import { X, AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react'
import { Button } from '../common/Button'

interface EscalateModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
  initialData?: {
    tenderId?: string
    bidId?: string
    bidderId?: string
    vendorName?: string
    vendorGstin?: string
    vendorEmail?: string
  }
}

export const EscalateModal: React.FC<EscalateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialData,
}) => {
  const [vendorName, setVendorName] = useState(initialData?.vendorName || '')
  const [vendorGstin, setVendorGstin] = useState(initialData?.vendorGstin || '')
  const [vendorEmail, setVendorEmail] = useState(initialData?.vendorEmail || '')
  const [triggerType, setTriggerType] = useState('MANUAL_OFFICER')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!vendorName.trim() || !vendorGstin.trim() || !reason.trim()) {
      setError('Please fill in all mandatory fields.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('http://localhost:8000/api/v1/vigilance/escalate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          tenderId: initialData?.tenderId,
          bidId: initialData?.bidId,
          bidderId: initialData?.bidderId,
          vendorName,
          vendorGstin,
          vendorEmail,
          triggerType,
          reason,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to escalate dossier')
      }

      setSubmitted(true)
      if (onSuccess) onSuccess()
    } catch (err: any) {
      setError(err.message || 'An error occurred while dispatching escalation')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-[#001428] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">Escalate to Vigilance / CVO</h3>
              <p className="text-xs text-slate-300">CPCL Vigilance &amp; Fraud Investigation Unit</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">Dossier Escalated Successfully</h4>
            <p className="text-sm text-slate-600">
              The bid for <span className="font-semibold text-slate-900">{vendorName}</span> ({vendorGstin}) has been logged in the CVO Vigilance Queue.
            </p>
            <Button variant="primary" className="w-full mt-4" onClick={onClose}>
              Close &amp; Return
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vendor Name *</label>
                <input
                  type="text"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-cpcl-blue focus:outline-none"
                  placeholder="e.g. Bharat ElectroCorp"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vendor GSTIN *</label>
                <input
                  type="text"
                  value={vendorGstin}
                  onChange={(e) => setVendorGstin(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 text-xs font-mono uppercase border border-slate-300 rounded-xl focus:ring-2 focus:ring-cpcl-blue focus:outline-none"
                  placeholder="27AABCU9603R1ZM"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Escalation Trigger Type</label>
              <select
                value={triggerType}
                onChange={(e) => setTriggerType(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-cpcl-blue focus:outline-none bg-slate-50"
              >
                <option value="MANUAL_OFFICER">Manual Procurement Officer Inspection</option>
                <option value="AUTO_HIGH_RISK">Automated High Risk Score (&lt; 50)</option>
                <option value="AUTO_RULE144_FAIL">Rule 144(xi) Land Border Non-Disclosure</option>
                <option value="AUTO_FORGED_DOC">Forged / Tampered Document Alert</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Investigation Grounds &amp; Evidence Summary *</label>
              <textarea
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-cpcl-blue focus:outline-none"
                placeholder="Detail specific non-compliance findings, altered PDF layers, or Rule 144(xi) land border violations..."
                required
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
                className="bg-[#de2d26] hover:bg-red-700 text-white"
                isLoading={loading}
              >
                Dispatch to CVO
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
