import React, { useState, useEffect } from 'react'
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
  FileText,
  Sparkles,
  BookmarkPlus,
  UploadCloud,
  FileUp,
  Loader2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  FileCheck,
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  SelectSeparator,
} from '../components/ui/select'

// Standard Sovereign & CPCL Statutory Document Templates
const DEFAULT_KNOWN_DOCS: string[] = [
  'GST Registration Certificate (Active State GSTN)',
  'Permanent Account Number (PAN) Card',
  'Audited Balance Sheets (Last 3 FY with UDIN)',
  'Make in India Class-I Local Content Declaration',
  'GFR Rule 144(xi) Land Border Compliance Affidavit',
  'Udyam MSME Registration Certificate',
  'EPFO Compliance & Monthly Contribution Slips (Last 6 Months)',
  'ESIC Registration Certificate & Latest Challan',
  'Similar Past Work Orders & Completion Certificates',
  'Bank Solvency Certificate from Scheduled Commercial Bank',
  'ISO 9001:2015 Quality Management System Certificate',
  'ISO 14001:2015 Environmental Management Certificate',
  'Power of Attorney / Board Resolution for Authorized Signatory',
  'Integrity Pact & Code of Conduct Undertaking',
  'Earnest Money Deposit (EMD) Bank Guarantee / Exemption Certificate',
  'Certificate of Incorporation / Partnership Deed & RoC Filings',
  'Net Worth Certificate certified by Practicing Chartered Accountant',
  'Safety & HSE Compliance Track Record & Zero LTI Declaration',
]

const STORAGE_KEY_KNOWN_DOCS = 'complygem_known_docs_catalog_v1'

const getInitialKnownDocs = (): string[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_KNOWN_DOCS)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return Array.from(new Set([...DEFAULT_KNOWN_DOCS, ...parsed]))
      }
    }
  } catch (e) {
    console.error('Failed to load known docs from localStorage', e)
  }
  return DEFAULT_KNOWN_DOCS
}

export const TenderCreate: React.FC = () => {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Form Fields
  const [tenderNumber, setTenderNumber] = useState(
    `CPCL/MR/2026/PROC/${Math.floor(1000 + Math.random() * 9000)}`
  )
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Mechanical & Turnaround')
  const [estimatedValue, setEstimatedValue] = useState<number>(0)
  const [minTurnover, setMinTurnover] = useState<number>(0)
  const [minMiiPct, setMinMiiPct] = useState<number>(50)
  const [refineryUnit, setRefineryUnit] = useState('Hydrocracker Unit (HCU-III)')
  const [msePreference, setMsePreference] = useState(true)
  const [landBorderCompliance, setLandBorderCompliance] = useState(true)
  const [closingDate, setClosingDate] = useState<string>(
    new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10)
  )

  // Active Checklist for This Tender
  const [requiredDocs, setRequiredDocs] = useState<string[]>([
    'GST Registration Certificate (Active State GSTN)',
    'Permanent Account Number (PAN) Card',
    'Audited Balance Sheets (Last 3 FY with UDIN)',
    'Make in India Class-I Local Content Declaration',
    'GFR Rule 144(xi) Land Border Compliance Affidavit',
  ])

  // Catalog Dropdown & Custom Document States
  const [knownDocs, setKnownDocs] = useState<string[]>(getInitialKnownDocs)
  const [selectedKnownDoc, setSelectedKnownDoc] = useState<string>('')
  const [customDocText, setCustomDocText] = useState<string>('')
  const [docFeedback, setDocFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null)

  // Official Tender Document PDF / DOCX Ingestion State
  const [tenderFile, setTenderFile] = useState<File | null>(null)
  const [isParsingDoc, setIsParsingDoc] = useState(false)
  const [parseError, setParseError] = useState<string | null>(null)
  const [uploadedDocInfo, setUploadedDocInfo] = useState<{
    file_url: string
    file_name: string
    file_size: number
    page_count: number
    character_count: number
    full_text: string
  } | null>(null)
  const [showFullTextPreview, setShowFullTextPreview] = useState(false)

  const processSelectedFile = async (file: File) => {
    setTenderFile(file)
    setIsParsingDoc(true)
    setParseError(null)
    try {
      const res = await apiClient.uploadAndParseTenderDocument(file)
      setUploadedDocInfo({
        file_url: res.file_url,
        file_name: res.file_name,
        file_size: res.file_size,
        page_count: res.page_count,
        character_count: res.character_count,
        full_text: res.full_text,
      })

      // Auto-detect and populate empty/default fields if found in NIT
      if (res.auto_detected) {
        if (res.auto_detected.tender_number && (!tenderNumber || tenderNumber.startsWith('CPCL/MR/2026/PROC/'))) {
          setTenderNumber(res.auto_detected.tender_number)
        }
        if (res.auto_detected.title && !title) {
          setTitle(res.auto_detected.title)
        }
        if (res.auto_detected.estimated_value && estimatedValue === 0) {
          setEstimatedValue(res.auto_detected.estimated_value)
        }
        if (res.auto_detected.min_turnover && minTurnover === 0) {
          setMinTurnover(res.auto_detected.min_turnover)
        }
        if (res.auto_detected.min_make_in_india_pct && res.auto_detected.min_make_in_india_pct > 0) {
          setMinMiiPct(res.auto_detected.min_make_in_india_pct)
        }
      }

      // If description is empty or short, seed it from first ~350 chars of extracted text
      if (!description && res.full_text) {
        const cleanSnippet = res.full_text
          .replace(/\s+/g, ' ')
          .slice(0, 350)
          .trim()
        setDescription(cleanSnippet + '...')
      }
    } catch (err: any) {
      console.error('Failed to parse tender document', err)
      setParseError(err?.response?.data?.message || err.message || 'Failed to parse tender document. You can still publish manually.')
    } finally {
      setIsParsingDoc(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      processSelectedFile(file)
    }
  }

  const handleDropFile = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) {
      processSelectedFile(file)
    }
  }

  const handleRemoveUploadedDoc = () => {
    setTenderFile(null)
    setUploadedDocInfo(null)
    setParseError(null)
    setShowFullTextPreview(false)
  }

  const handleAddKnownDoc = () => {
    if (!selectedKnownDoc) return
    if (requiredDocs.includes(selectedKnownDoc)) {
      setDocFeedback({ type: 'error', message: `"${selectedKnownDoc}" is already added to this checklist.` })
      return
    }
    setRequiredDocs((prev) => [...prev, selectedKnownDoc])
    setDocFeedback({ type: 'success', message: `Added "${selectedKnownDoc}" to upload checklist.` })
    setSelectedKnownDoc('')
    setTimeout(() => setDocFeedback(null), 3000)
  }

  const handleAddCustomDoc = () => {
    const trimmed = customDocText.trim()
    if (!trimmed) return

    if (requiredDocs.includes(trimmed)) {
      setDocFeedback({ type: 'error', message: `"${trimmed}" is already in your checklist.` })
      return
    }

    // 1. Add to active checklist
    setRequiredDocs((prev) => [...prev, trimmed])

    // 2. Automatically save to catalog and dropdown for future tenders as well
    if (!knownDocs.includes(trimmed)) {
      const updated = [...knownDocs, trimmed]
      setKnownDocs(updated)
      try {
        localStorage.setItem(STORAGE_KEY_KNOWN_DOCS, JSON.stringify(updated))
      } catch (e) {
        console.error('Failed to persist custom doc to localStorage', e)
      }
      setDocFeedback({
        type: 'success',
        message: `Added "${trimmed}" to checklist and saved to catalog for future tenders!`,
      })
    } else {
      setDocFeedback({ type: 'success', message: `Added "${trimmed}" to checklist.` })
    }

    setCustomDocText('')
    setTimeout(() => setDocFeedback(null), 4000)
  }

  const handleRemoveDoc = (index: number) => {
    setRequiredDocs(requiredDocs.filter((_, i) => i !== index))
  }

  // Map selected statutory checklist documents to LangGraph Multi-Agent Preset IDs
  const mapDocsToPresetIds = (docs: string[], landBorder: boolean, mse: boolean): string[] => {
    const presets = new Set<string>()
    for (const doc of docs) {
      const d = doc.toLowerCase()
      if (d.includes('gst')) presets.add('LEG_GST')
      if (d.includes('pan')) presets.add('LEG_PAN')
      if (d.includes('udyam') || d.includes('msme')) presets.add('LEG_UDYAM')
      if (d.includes('balance') || d.includes('turnover') || d.includes('financial') || d.includes('udin') || d.includes('itr')) {
        presets.add('LEG_ITR')
        presets.add('FIN_TURNOVER')
      }
      if (d.includes('india') || d.includes('mii') || d.includes('local content')) presets.add('MII_LOCAL_CONTENT')
      if (d.includes('epfo') || d.includes('provident')) presets.add('LEG_EPFO')
      if (d.includes('esic') || d.includes('insurance')) presets.add('LEG_ESIC')
      if (d.includes('incorporation') || d.includes('mca') || d.includes('roc') || d.includes('cin')) presets.add('LEG_MCA21')
      if (d.includes('border') || d.includes('144(xi)')) presets.add('LEG_LAND_BORDER')
      if (d.includes('solvency') || d.includes('bank')) presets.add('FIN_SOLVENCY')
      if (d.includes('iso 9001') || d.includes('iso 14001')) presets.add('TECH_ISO')
      if (d.includes('oem')) presets.add('TECH_OEM')
    }
    if (landBorder) presets.add('LEG_LAND_BORDER')
    if (mse) presets.add('LEG_UDYAM')
    presets.add('LEG_BLACKLIST')
    return Array.from(presets)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const selectedPresets = mapDocsToPresetIds(requiredDocs, landBorderCompliance, msePreference)
      const created = await apiClient.createTender({
        tender_number: tenderNumber,
        title,
        description,
        full_text: uploadedDocInfo?.full_text || description,
        tender_document_url: uploadedDocInfo?.file_url,
        tender_document_name: uploadedDocInfo?.file_name,
        tender_document_size: uploadedDocInfo?.file_size,
        tender_document_pages: uploadedDocInfo?.page_count,
        category,
        estimated_value: estimatedValue,
        min_turnover: minTurnover,
        min_make_in_india_pct: minMiiPct,
        refinery_unit: refineryUnit,
        mse_preference: msePreference,
        land_border_compliance: landBorderCompliance,
        required_documents: requiredDocs,
        selected_legal_preset_ids: selectedPresets,
        closing_date: new Date(closingDate).toISOString(),
      })
      navigate(`/tenders/${created.id}/bids`)
    } catch (err: any) {
      console.error('Failed to publish tender', err)
      const status = err?.response?.status
      const msg = err?.response?.data?.message || err?.message || 'Failed to publish tender.'
      if (status === 403) {
        setSubmitError(
          'Access Denied (403 Forbidden): Your current session does not have CPCL Procurement Officer permissions. Please sign in with an authorized CPCL officer account (e.g. officer@cpcl.co.in) to publish tenders.'
        )
      } else if (status === 401) {
        setSubmitError('Authentication Required (401): Please sign in as a Procurement Officer to publish tenders.')
      } else {
        setSubmitError(`Error publishing tender: ${msg}`)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  // Filter out documents that are already added to the checklist
  const availableDefaultDocs = DEFAULT_KNOWN_DOCS.filter((d) => !requiredDocs.includes(d))
  const availableCustomDocs = knownDocs.filter(
    (d) => !DEFAULT_KNOWN_DOCS.includes(d) && !requiredDocs.includes(d)
  )
  const totalAvailableCount = availableDefaultDocs.length + availableCustomDocs.length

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
          {/* Section 0: Official Tender Document Ingestion (PDF / DOCX) */}
          <ColorBlock
            variant="white"
            eyebrow="Digital Document Ingestion"
            title="Official Tender Document (NIT / RFP PDF)"
            description="Upload the official tender notice. Our PyMuPDF digital parser extracts technical specifications, eligibility clauses, and criteria for automated AI compliance evaluation."
          >
            <div className="space-y-4">
              {!uploadedDocInfo && !isParsingDoc && (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDropFile}
                  className="border-2 border-dashed border-slate-300 hover:border-cpcl-navy bg-slate-50/70 hover:bg-slate-50 rounded-2xl p-8 text-center transition-all cursor-pointer group"
                  onClick={() => document.getElementById('tender-pdf-input')?.click()}
                >
                  <input
                    id="tender-pdf-input"
                    type="file"
                    accept=".pdf,.docx,.json"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-cpcl-navy/10 flex items-center justify-center text-cpcl-navy group-hover:scale-110 transition-transform">
                      <UploadCloud className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-cpcl-navy">
                        Click to upload or drag & drop Tender Document
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Supported formats: PDF (Recommended, parsed with PyMuPDF), DOCX, JSON • Up to 25 MB
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-cpcl-navy/5 text-cpcl-navy border border-cpcl-navy/20 mt-1">
                      <Sparkles className="w-3.5 h-3.5 text-cpcl-saffron" />
                      Auto-extracts criteria, turnover & technical specifications
                    </span>
                  </div>
                </div>
              )}

              {isParsingDoc && (
                <div className="border border-cpcl-navy/20 bg-cpcl-navy/5 rounded-2xl p-8 text-center animate-pulse">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <Loader2 className="w-8 h-8 text-cpcl-navy animate-spin" />
                    <div>
                      <p className="text-base font-semibold text-cpcl-navy">
                        Parsing Tender Document with PyMuPDF...
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        Extracting technical clauses, financial criteria, and indexing page chunks
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {parseError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold">Document Parsing Notice</p>
                    <p className="text-xs text-red-600 mt-0.5">{parseError}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setParseError(null)}
                    className="text-xs font-medium underline text-red-600 hover:text-red-800"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {uploadedDocInfo && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                        <FileCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-slate-800">
                            {uploadedDocInfo.file_name}
                          </p>
                          <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Parsed ✓
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {(uploadedDocInfo.file_size / (1024 * 1024)).toFixed(2)} MB • {uploadedDocInfo.page_count} Pages • {uploadedDocInfo.character_count.toLocaleString('en-IN')} characters extracted
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowFullTextPreview(!showFullTextPreview)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 transition-colors shadow-sm"
                      >
                        <FileText className="w-3.5 h-3.5 text-cpcl-navy" />
                        {showFullTextPreview ? 'Hide Text Preview' : 'Preview Extracted Text'}
                        {showFullTextPreview ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => document.getElementById('tender-pdf-replace-input')?.click()}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-medium bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 transition-colors shadow-sm"
                      >
                        <FileUp className="w-3.5 h-3.5 text-cpcl-navy" />
                        Replace
                      </button>
                      <input
                        id="tender-pdf-replace-input"
                        type="file"
                        accept=".pdf,.docx,.json"
                        className="hidden"
                        onChange={handleFileChange}
                      />

                      <button
                        type="button"
                        onClick={handleRemoveUploadedDoc}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        title="Remove Document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Collapsible Text Preview */}
                  {showFullTextPreview && (
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono font-semibold uppercase tracking-wider text-cpcl-navy">
                          Extracted Tender Specifications & Clauses (PyMuPDF Digital Text)
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">
                          Ingested directly by LangGraph RequirementUnderstandingAgent
                        </span>
                      </div>
                      <div className="max-h-60 overflow-y-auto p-4 bg-white rounded-xl text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed border border-slate-200 select-text">
                        {uploadedDocInfo.full_text || 'No text extracted.'}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </ColorBlock>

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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

                <div>
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                    Tender Closing Date
                  </label>
                  <input
                    type="date"
                    required
                    value={closingDate}
                    onChange={(e) => setClosingDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Submission deadline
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
            <div className="space-y-5">
              {/* Controls Container: Select from Catalog + Add Custom Field */}
              <div className="p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                {/* 1. Dropdown for Generally Known / Saved Documents (Shadcn UI) */}
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider font-semibold text-cpcl-navy mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-cpcl-navy" />
                      Select Standard Document from Catalog
                    </span>
                    <span className="text-[11px] text-slate-500 font-sans font-normal">
                      {totalAvailableCount} available to add
                    </span>
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="flex-1">
                      <Select
                        value={selectedKnownDoc}
                        onValueChange={(val) => {
                          setSelectedKnownDoc(val)
                          setDocFeedback(null)
                        }}
                        disabled={totalAvailableCount === 0}
                      >
                        <SelectTrigger className="bg-white">
                          <SelectValue
                            placeholder={
                              totalAvailableCount === 0
                                ? 'All catalog documents have been added to this tender'
                                : '-- Choose standard or saved document requirement --'
                            }
                          />
                        </SelectTrigger>
                        <SelectContent className="max-h-72">
                          {availableDefaultDocs.length > 0 && (
                            <SelectGroup>
                              <SelectLabel>Official Statutory & Sovereign Certificates</SelectLabel>
                              {availableDefaultDocs.map((doc) => (
                                <SelectItem key={doc} value={doc}>
                                  {doc}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          )}

                          {availableDefaultDocs.length > 0 && availableCustomDocs.length > 0 && (
                            <SelectSeparator />
                          )}

                          {availableCustomDocs.length > 0 && (
                            <SelectGroup>
                              <SelectLabel>Custom Saved Requirements</SelectLabel>
                              {availableCustomDocs.map((doc) => (
                                <SelectItem key={doc} value={doc}>
                                  ★ {doc}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!selectedKnownDoc}
                      className="w-full sm:w-auto shrink-0"
                      onClick={handleAddKnownDoc}
                      leftIcon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Add from Catalog
                    </Button>
                  </div>
                </div>

                {/* Subtle Divider */}
                <div className="relative flex items-center justify-center my-1">
                  <div className="border-t border-slate-200 w-full" />
                  <span className="bg-slate-50 px-3 text-[10px] font-mono uppercase text-slate-400 font-semibold absolute">
                    OR SPECIFY CUSTOM REQUIREMENT
                  </span>
                </div>

                {/* 2. Custom Document Input Field */}
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider font-semibold text-cpcl-navy mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cpcl-saffron" />
                      Add Custom Document Requirement
                    </span>
                    <span className="text-[11px] text-emerald-600 font-sans font-medium">
                      Auto-saves to dropdown for future tenders
                    </span>
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Petroleum Storage License (PESO Form XV), CSWIP 3.1 NDT Certificate..."
                      value={customDocText}
                      onChange={(e) => {
                        setCustomDocText(e.target.value)
                        setDocFeedback(null)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddCustomDoc()
                        }
                      }}
                      className="flex-1 px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cpcl-navy font-sans"
                    />
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={!customDocText.trim()}
                      className="w-full sm:w-auto"
                      onClick={handleAddCustomDoc}
                      leftIcon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Add &amp; Save
                    </Button>
                  </div>
                </div>

                {/* Feedback Notification */}
                {docFeedback && (
                  <div
                    className={`p-3 rounded-xl text-xs flex items-center gap-2 transition-all ${
                      docFeedback.type === 'error'
                        ? 'bg-red-50 text-red-700 border border-red-200'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    <span className="font-semibold">{docFeedback.type === 'error' ? 'Note:' : 'Success:'}</span>
                    <span>{docFeedback.message}</span>
                  </div>
                )}
              </div>

              {/* Header for Configured Checklist */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-bold text-cpcl-navy font-mono uppercase tracking-wide">
                  Configured Mandatory Uploads ({requiredDocs.length})
                </span>
                <span className="text-[11px] text-slate-500">
                  Bidders will be required to upload all listed items
                </span>
              </div>

              {/* Numbered Active Checklist */}
              <div className="space-y-2">
                {requiredDocs.map((doc, idx) => {
                  const isCustom = !DEFAULT_KNOWN_DOCS.includes(doc)
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs hover:border-slate-300 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-cpcl-navy text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-slate-800">{doc}</span>
                          {isCustom && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-mono font-medium">
                              Custom
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveDoc(idx)}
                        className="p-1.5 text-slate-400 hover:text-cpcl-red rounded-lg hover:bg-red-50 transition-colors"
                        title="Remove from checklist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )
                })}
              </div>

              {/* Dynamic AI Multi-Agent Presets Preview (Phase 2) */}
              <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-mono text-xs uppercase font-bold text-cpcl-navy">
                    <Sparkles className="w-3.5 h-3.5 text-cpcl-saffron" />
                    <span>Active AI Statutory Rules Enforced for this Tender</span>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white text-cpcl-navy font-bold border border-blue-200">
                    {mapDocsToPresetIds(requiredDocs, landBorderCompliance, msePreference).length} Presets Linked
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  The LangGraph multi-agent pipeline will automatically verify these statutory presets against sovereign APIs (GSTN, CBDT PAN, MSME Udyam, EPFO, ESIC, ICAI) during proposal submission.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {mapDocsToPresetIds(requiredDocs, landBorderCompliance, msePreference).map((preset) => (
                    <span
                      key={preset}
                      className="font-mono text-[10px] px-2.5 py-1 rounded-lg bg-white text-cpcl-navy border border-blue-200 shadow-2xs font-semibold flex items-center gap-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {preset}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </ColorBlock>

          {/* Submission Error Banner */}
          {submitError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-800 text-sm shadow-xs">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-red-900">Publishing Failed</p>
                <p className="mt-1 text-red-700 leading-relaxed">{submitError}</p>
              </div>
            </div>
          )}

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
