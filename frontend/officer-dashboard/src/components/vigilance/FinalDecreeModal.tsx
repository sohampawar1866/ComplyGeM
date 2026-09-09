import React, { useState } from 'react'
import { X, Gavel, ShieldX, CheckCircle2, AlertOctagon, CheckSquare } from 'lucide-react'
import { Button } from '../common/Button'

interface FinalDecreeModalProps {
  isOpen: boolean
  escalationId: string
  vendorName: string
  vendorGstin: string
  onClose: () => void
  onSuccess?: () => void
}

export const FinalDecreeModal: React.FC<FinalDecreeModalProps> = ({
  isOpen,
  escalationId,
  vendorName,
  vendorGstin,
  onClose,
  onSuccess,
}) => {
  const [decreeType, setDecreeType] = useState<'DEBARRED' | 'CLEARED' | 'CAUTIONED'>('DEBARRED')
  const [severityCode, setSeverityCode] = useState<'CODE_A' | 'CODE_B' | 'CODE_C' | 'CODE_D'>('CODE_C')
  const [decreeNotes, setDecreeNotes] = useState('')
  const [digitalSealChecked, setDigitalSealChecked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const getDurationText = (code: string) => {
    switch (code) {
      case 'CODE_A':
        return '24 Months (2 Years) — Forged / Tampered Document Submission'
      case 'CODE_B':
        return '12 Months (1 Year) — False Make-in-India / Local Content Declaration'
      case 'CODE_C':
        return '36 Months (3 Years) — Rule 144(xi) Land Border Non-Disclosure'
      case 'CODE_D':
        return '0 Months (Warning Notice) — Minor Discrepancy'
      default:
        return ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!decreeNotes.trim()) {
      setError('Please provide decree rationale notes.')
      return
    }
    if (!digitalSealChecked) {
      setError('You must confirm digital seal verification to issue a binding decree.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `http://localhost:8000/api/v1/vigilance/escalations/${escalationId}/decree`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            decreeType,
            severityCode: decreeType === 'DEBARRED' ? severityCode : undefined,
            decreeNotes,
          }),
        }
      )

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to issue final decree')
      }

      if (onSuccess) onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'An error occurred while issuing decree')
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
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400">
              <Gavel className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">Issue Final CVO Decree</h3>
              <p className="text-xs text-slate-300 font-mono">Vendor: {vendorName} ({vendorGstin})</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Verdict Outcome */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Final Decree Verdict</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDecreeType('DEBARRED')}
                className={`px-3 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                  decreeType === 'DEBARRED'
                    ? 'bg-red-50 border-red-500 text-red-700 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ShieldX className="w-4 h-4 text-red-600" />
                <span>Debar (GFR 151)</span>
              </button>

              <button
                type="button"
                onClick={() => setDecreeType('CLEARED')}
                className={`px-3 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                  decreeType === 'CLEARED'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Clear Dossier</span>
              </button>

              <button
                type="button"
                onClick={() => setDecreeType('CAUTIONED')}
                className={`px-3 py-2 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                  decreeType === 'CAUTIONED'
                    ? 'bg-amber-50 border-amber-500 text-amber-700 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <AlertOctagon className="w-4 h-4 text-amber-600" />
                <span>Issue Caution</span>
              </button>
            </div>
          </div>

          {/* Severity Code Selection (Only if Debarred) */}
          {decreeType === 'DEBARRED' && (
            <div className="p-3.5 bg-red-50/70 border border-red-200 rounded-xl space-y-2">
              <label className="block text-xs font-bold text-red-900">
                GFR 151 Severity Code &amp; Mandatory Duration
              </label>
              <select
                value={severityCode}
                onChange={(e: any) => setSeverityCode(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-red-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none bg-white font-medium"
              >
                <option value="CODE_C">Code C: 3-Year Debarment (Rule 144xi Land Border Failure)</option>
                <option value="CODE_A">Code A: 2-Year Debarment (Forged / Tampered Document)</option>
                <option value="CODE_B">Code B: 1-Year Debarment (Make-in-India False Declaration)</option>
                <option value="CODE_D">Code D: 0-Month Caution Notice (Minor Discrepancy)</option>
              </select>
              <p className="text-[11px] text-red-800 font-mono">
                {getDurationText(severityCode)}
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Official CVO Decree Order Rationale *
            </label>
            <textarea
              rows={4}
              value={decreeNotes}
              onChange={(e) => setDecreeNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-cpcl-blue focus:outline-none"
              placeholder="Record final findings, committee consensus, and official GFR 151 order citation..."
              required
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="sealCheck"
              checked={digitalSealChecked}
              onChange={(e) => setDigitalSealChecked(e.target.checked)}
              className="w-4 h-4 rounded text-cpcl-blue focus:ring-cpcl-blue border-slate-300"
            />
            <label htmlFor="sealCheck" className="text-xs text-slate-700 font-medium select-none cursor-pointer">
              Apply Official CVO Digital Seal &amp; Publish Order to GeM Registry
            </label>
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
              leftIcon={<Gavel className="w-3.5 h-3.5" />}
            >
              Execute Binding Decree
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
