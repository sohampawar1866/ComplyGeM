import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { formatINR } from '../lib/utils'
import { Button } from '../components/common/Button'
import { ColorBlock } from '../components/common/ColorBlock'
import {
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react'

export const TenderCreate: React.FC = () => {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form Fields
  const [tenderNumber, setTenderNumber] = useState(
    `CPCL/MR/2026/MECH/${Math.floor(1000 + Math.random() * 9000)}`
  )
  const [title, setTitle] = useState('Overhaul of High-Pressure Hydrogen Recycle Gas Compressors')
  const [description, setDescription] = useState(
    'Turnkey maintenance, precision dynamic balancing, seal replacement, and API-617 vibration testing for Hydrogen Recycle Compressors at Manali Refinery.'
  )
  const [category, setCategory] = useState('Mechanical & Turnaround')
  const [estimatedValue, setEstimatedValue] = useState<number>(24000000) // ₹2.4 Cr
  const [minTurnover, setMinTurnover] = useState<number>(7500000) // ₹75 Lakh
  const [minMiiPct, setMinMiiPct] = useState<number>(50)
  const [refineryUnit, setRefineryUnit] = useState('Hydrocracker Unit (HCU-III)')
  const [msePreference, setMsePreference] = useState(true)
  const [landBorderCompliance, setLandBorderCompliance] = useState(true)

  const [requiredDocs, setRequiredDocs] = useState<string[]>([
    'GST Registration Certificate (Active State GSTN)',
    'Permanent Account Number (PAN) Card',
    'Audited Balance Sheets (Last 3 FY with UDIN)',
    'Make in India Class-I Local Content Declaration',
    'GFR Rule 144(xi) Land Border Compliance Affidavit',
  ])
  const [newDocText, setNewDocText] = useState('')

  const handleAddDoc = () => {
    if (newDocText.trim()) {
      setRequiredDocs([...requiredDocs, newDocText.trim()])
      setNewDocText('')
    }
  }

  const handleRemoveDoc = (index: number) => {
    setRequiredDocs(requiredDocs.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const created = await apiClient.createTender({
        tender_number: tenderNumber,
        title,
        description,
        category,
        estimated_value: estimatedValue,
        min_turnover: minTurnover,
        min_make_in_india_pct: minMiiPct,
        refinery_unit: refineryUnit,
        mse_preference: msePreference,
        land_border_compliance: landBorderCompliance,
        required_documents: requiredDocs,
        closing_date: new Date(Date.now() + 15 * 86400000).toISOString(),
      })
      navigate(`/tenders/${created.id}/bids`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 py-6 px-4 sm:px-8 shadow-subtle">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/tenders')}
              className="p-2 text-slate-600 hover:text-cpcl-navy hover:bg-slate-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy/70 font-semibold">
                Procurement Officer Authoring Desk
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-cpcl-navy-dark">
                Publish New Refinery Tender
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Basic Information */}
          <ColorBlock
            variant="white"
            eyebrow="Tender Specification"
            title="General Tender Metadata"
            description="Define the administrative reference number, scope of work, and targeted CPCL refinery installation."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                    Tender Reference Number (NIT)
                  </label>
                  <input
                    type="text"
                    required
                    value={tenderNumber}
                    onChange={(e) => setTenderNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                    Procurement Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  >
                    <option value="Mechanical & Turnaround">Mechanical & Turnaround</option>
                    <option value="Instrumentation & IoT">Instrumentation & IoT</option>
                    <option value="Chemicals & Catalysts">Chemicals & Catalysts</option>
                    <option value="Civil Infrastructure">Civil Infrastructure</option>
                    <option value="Electrical & Automation">Electrical & Automation</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                  Tender Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                  Scope of Work & Technical Specification
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                    Operating Refinery Unit Complex
                  </label>
                  <select
                    value={refineryUnit}
                    onChange={(e) => setRefineryUnit(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  >
                    <option value="Hydrocracker Unit (HCU-III)">Hydrocracker Unit (HCU-III)</option>
                    <option value="Crude Distillation Unit (CDU-I)">Crude Distillation Unit (CDU-I)</option>
                    <option value="DHDT & Sulfur Recovery Unit (SRU)">DHDT & Sulfur Recovery Unit (SRU)</option>
                    <option value="Crude Tank Farm (CTF)">Crude Tank Farm (CTF)</option>
                    <option value="Effluent Treatment Plant (ETP)">Effluent Treatment Plant (ETP)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                    Estimated Tender Budget (INR)
                  </label>
                  <input
                    type="number"
                    required
                    value={estimatedValue}
                    onChange={(e) => setEstimatedValue(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Equivalent: {formatINR(estimatedValue)}
                  </span>
                </div>
              </div>
            </div>
          </ColorBlock>

          {/* Section 2: Statutory & Eligibility Thresholds */}
          <ColorBlock
            variant="white"
            eyebrow="Evaluation Matrix"
            title="Statutory Thresholds & Policy Directives"
            description="Configure automated verification gate parameters."
            accentBar="saffron"
          >
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                    Mandatory Minimum Turnover Threshold
                  </label>
                  <input
                    type="number"
                    required
                    value={minTurnover}
                    onChange={(e) => setMinTurnover(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Minimum required: {formatINR(minTurnover)}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-mono uppercase font-semibold text-slate-700">
                      Minimum Make in India Local Content %
                    </label>
                    <span className="text-xs font-mono font-bold text-cpcl-saffron">
                      {minMiiPct}% Minimum
                    </span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="90"
                    step="5"
                    value={minMiiPct}
                    onChange={(e) => setMinMiiPct(Number(e.target.value))}
                    className="w-full accent-cpcl-saffron cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                    <span>20% (Class-II)</span>
                    <span className="font-bold text-cpcl-navy">50% (Class-I Standard)</span>
                    <span>80%+ (High)</span>
                  </div>
                </div>
              </div>

              {/* Policy Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="mse_pref"
                    checked={msePreference}
                    onChange={(e) => setMsePreference(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded text-cpcl-navy focus:ring-cpcl-navy"
                  />
                  <label htmlFor="mse_pref" className="text-xs text-slate-700">
                    <strong className="block text-cpcl-navy">MSE Sambandh Preference</strong>
                    Apply 25% procurement purchase preference and EMD exemption for registered Micro & Small Enterprises.
                  </label>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="land_rule"
                    checked={landBorderCompliance}
                    onChange={(e) => setLandBorderCompliance(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded text-cpcl-navy focus:ring-cpcl-navy"
                  />
                  <label htmlFor="land_rule" className="text-xs text-slate-700">
                    <strong className="block text-cpcl-navy">Rule 144(xi) Land Border Check</strong>
                    Mandate DPIIT registration verification and beneficial ownership screening under MoF OM F.18/37/2020.
                  </label>
                </div>
              </div>
            </div>
          </ColorBlock>

          {/* Section 3: Dynamic Required Documents Checklist */}
          <ColorBlock
            variant="white"
            eyebrow="Dossier Requirements"
            title="Mandatory Bidder Upload Checklist"
            description="Define mandatory statutory certificates required for bidder technical qualification."
          >
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Add custom certificate or requirement..."
                  value={newDocText}
                  onChange={(e) => setNewDocText(e.target.value)}
                  className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={handleAddDoc}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add Document
                </Button>
              </div>

              <div className="space-y-2">
                {requiredDocs.map((doc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-cpcl-navy text-white font-bold text-[10px] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-medium text-slate-800">{doc}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveDoc(idx)}
                      className="p-1 text-slate-400 hover:text-cpcl-red transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </ColorBlock>

          {/* Action Row */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => navigate('/tenders')}
            >
              Discard Draft
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="w-full sm:w-auto"
              isLoading={isSubmitting}
              rightIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              Publish Tender to GeM Portal
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
