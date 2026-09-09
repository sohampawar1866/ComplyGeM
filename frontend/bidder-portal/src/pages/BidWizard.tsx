import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Tender, BidDocument } from '../api/types'
import { formatINR } from '../lib/utils'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { ColorBlock } from '../components/common/ColorBlock'
import {
  CheckCircle2,
  Sparkles,
  UploadCloud,
  ArrowRight,
  ArrowLeft,
  X,
  Lock,
  AlertCircle,
} from 'lucide-react'

export const BidWizard: React.FC = () => {
  const { tenderId } = useParams<{ tenderId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tender, setTender] = useState<Tender | null>(null)
  const [currentStep, setCurrentStep] = useState<number>(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionSuccess, setSubmissionSuccess] = useState(false)
  const [createdBidId, setCreatedBidId] = useState<string>('')
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null)
  const [dragOverDocType, setDragOverDocType] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Form States - dynamically initialized from logged-in user profile
  const [companyName, setCompanyName] = useState(user?.company_name || '')
  const [contactPerson, setContactPerson] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [gstin, setGstin] = useState(user?.gstin || '')
  const [pan, setPan] = useState(user?.pan_number || '')
  const [udyam, setUdyam] = useState('')
  const [gstStatus, setGstStatus] = useState<'IDLE' | 'VERIFYING' | 'VERIFIED' | 'FAILED'>('IDLE')

  // Step 2: Financial & Statutory Declarations
  const [declaredTurnover, setDeclaredTurnover] = useState<number>(0)
  const [miiPct, setMiiPct] = useState<number>(0)
  const [landBorderDeclaration, setLandBorderDeclaration] = useState<boolean>(false)
  const [acceptTerms, setAcceptTerms] = useState<boolean>(false)

  // Step 3: Documents
  const [documents, setDocuments] = useState<BidDocument[]>([])

  useEffect(() => {
    if (user) {
      if (!companyName && user.company_name) setCompanyName(user.company_name)
      if (!contactPerson && user.name) setContactPerson(user.name)
      if (!email && user.email) setEmail(user.email)
      if (!phone && user.phone) setPhone(user.phone)
      if (!gstin && user.gstin) setGstin(user.gstin)
      if (!pan && user.pan_number) setPan(user.pan_number)
    }
  }, [user])

  useEffect(() => {
    const fetchTender = async () => {
      if (!tenderId) return
      const t = await apiClient.getTenderById(tenderId)
      setTender(t)
    }
    fetchTender()
  }, [tenderId])

  const verifyGstnLive = async () => {
    if (!gstin.trim()) return
    setGstStatus('VERIFYING')
    setErrorMessage(null)
    try {
      const res = await apiClient.verifyGstn(gstin.trim())
      const gstData = (res && (res as any).data) ? (res as any).data : res
      const isSuccess = res && (res as any).status !== 'not_found' && ((res as any).status === 'success' || (res as any).status === 'Active' || gstData?.gstin_status === 'Active' || gstData?.legal_name)
      if (isSuccess && gstData) {
        setGstStatus('VERIFIED')
        if (gstData.legal_name && !companyName) {
          setCompanyName(gstData.legal_name)
        }
        const extractedPan = gstData.pan || (gstin.trim().length >= 12 ? gstin.trim().substring(2, 12) : null)
        if (extractedPan && !pan) {
          setPan(extractedPan)
        }
      } else {
        setGstStatus('FAILED')
      }
    } catch {
      setGstStatus('FAILED')
    }
  }

  const processFile = async (file: File, docType: string) => {
    setErrorMessage(null)
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setErrorMessage('Statutory requirement: only PDF documents (.pdf) are permitted for submission.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('File size exceeds the 10 MB statutory limit per document.')
      return
    }
    setUploadingDocType(docType)
    try {
      const uploadedDocs = await apiClient.uploadFiles([file], { tenderId: tender?.id })
      const uploaded = uploadedDocs?.[0]
      const newDoc: BidDocument = {
        document_id: uploaded?._id || uploaded?.id || uploaded?.document_id || `doc_${Date.now()}`,
        doc_type: docType,
        file_name: file.name,
        file_url: uploaded?.fileUrl || uploaded?.url,
        file_size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        uploaded_at: new Date().toISOString(),
      }
      setDocuments((prev) => [...prev.filter((d) => d.doc_type !== docType), newDoc])
    } catch (err: any) {
      console.error('File upload failed:', err)
      setErrorMessage(err?.response?.data?.message || err?.message || 'File upload failed. Please ensure the backend service is running and try again.')
    } finally {
      setUploadingDocType(null)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const file = e.target.files?.[0]
    if (file) {
      processFile(file, docType)
    }
    e.target.value = ''
  }

  const handleDragOver = (e: React.DragEvent, docType: string) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverDocType(docType)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverDocType(null)
  }

  const handleDrop = (e: React.DragEvent, docType: string) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverDocType(null)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      processFile(file, docType)
    }
  }

  const handleRemoveDoc = (docType: string) => {
    setDocuments((prev) => prev.filter((d) => d.doc_type !== docType))
  }

  const handleFinalSubmit = async () => {
    if (!tender) {
      setErrorMessage('Tender information could not be loaded. Please return to the tenders list.')
      return
    }
    setIsSubmitting(true)
    setErrorMessage(null)
    try {
      const bid = await apiClient.submitBid({
        tender_id: tender.id,
        tender_title: tender.title,
        tender_number: tender.tender_number,
        company_name: companyName,
        contact_person: contactPerson,
        email: email,
        phone: phone,
        gstin: gstin,
        pan: pan,
        udyam_registration: udyam,
        annual_turnover: declaredTurnover,
        make_in_india_pct: miiPct,
        land_border_declaration: landBorderDeclaration,
        documents: documents.map((d) => ({
          document_id: d.document_id,
          doc_type: d.doc_type,
          file_name: d.file_name,
          file_url: d.file_url,
          file_size: d.file_size,
        })),
      })
      setCreatedBidId(bid.id)
      setSubmissionSuccess(true)
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.message || 'Submission failed. Please verify your entries.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const steps = [
    { number: 1, label: 'Statutory Registry' },
    { number: 2, label: 'Commercial & Declarations' },
    { number: 3, label: 'Dossier Upload' },
    { number: 4, label: 'Review & Submit' },
  ]

  if (submissionSuccess) {
    return (
      <div className="min-h-screen bg-cpcl-surface py-16 px-4 sm:px-8 flex items-center justify-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 max-w-xl text-center shadow-elevated">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <Badge variant="compliant" size="sm" className="mb-3">
            Submission Received
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-cpcl-navy-dark mb-2">
            Bid Proposal Successfully Submitted!
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
            Your bid submission has been registered with reference ID{' '}
            <strong className="font-mono text-cpcl-navy">{createdBidId}</strong>. The evaluation committee has received your submission and will verify your statutory eligibility.
          </p>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left space-y-2 mb-8 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-500">Tender:</span>
              <span className="text-slate-800 font-semibold">{tender?.tender_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Company:</span>
              <span className="text-slate-800 font-semibold">{companyName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Submission Time:</span>
              <span className="text-slate-800 font-semibold">
                {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} IST
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              variant="primary"
              onClick={() => navigate('/my-bids')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Track in My Submissions
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/tenders')}
            >
              Explore Open Tenders
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Header Bar */}
      <div className="bg-white border-b border-slate-200 py-6 px-4 sm:px-8 shadow-subtle">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy/70 font-semibold">
              Official e-Tender Application - CPCL Manali Refinery
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-cpcl-navy-dark mt-0.5">
              Bid Submission Wizard
            </h1>
            <p className="text-xs text-slate-500 font-mono mt-0.5">
              Tender Ref: {tender ? tender.tender_number : 'Loading tender details...'}
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/tenders')}
          >
            Cancel Application
          </Button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-8">
        {/* Mobile Stepper: < 640px */}
        <div className="sm:hidden mb-6 bg-white p-4 rounded-2xl border border-slate-200 shadow-subtle space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-slate-500 font-semibold uppercase">Step {currentStep} of {steps.length}</span>
            <span className="font-bold text-cpcl-navy">{steps[currentStep - 1]?.label}</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-cpcl-navy transition-all duration-300"
              style={{ width: `${(currentStep / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Desktop Stepper: >= 640px */}
        <div className="hidden sm:block mb-8">
          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {steps.map((step) => {
              const isPassed = currentStep > step.number
              const isCurrent = currentStep === step.number
              return (
                <div
                  key={step.number}
                  className={`p-2 sm:p-4 rounded-2xl border transition-all text-center sm:text-left ${
                    isCurrent
                      ? 'bg-white border-cpcl-navy shadow-sm'
                      : isPassed
                      ? 'bg-emerald-50/60 border-emerald-200 text-slate-700'
                      : 'bg-slate-100/70 border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-center sm:justify-start gap-1 sm:gap-2 mb-1">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] sm:text-[11px] font-bold shrink-0 ${
                        isPassed
                          ? 'bg-emerald-600 text-white'
                          : isCurrent
                          ? 'bg-cpcl-navy text-white'
                          : 'bg-slate-300 text-slate-700'
                      }`}
                    >
                      {isPassed ? '✓' : step.number}
                    </span>
                    <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold hidden min-[360px]:inline">
                      Step {step.number}
                    </span>
                  </div>
                  <p
                    className={`text-xs font-semibold tracking-tight hidden sm:block ${
                      isCurrent ? 'text-cpcl-navy-dark' : 'text-slate-600'
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Global Error Banner */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between shadow-subtle animate-in fade-in duration-200">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="p-1 text-rose-500 hover:text-rose-800 rounded-lg hover:bg-rose-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* STEP 1: Identification & Statutory Registry */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 1 && (
          <ColorBlock
            variant="white"
            eyebrow="Step 1 of 4 - Identification"
            title="Entity Identification & Statutory Registry"
            description="Provide contact details, then upload statutory certificates. GSTIN, PAN and MSME/Udyam identifiers are extracted from those documents and verified automatically."
          >
            <div className="space-y-6 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                    Legal Enterprise Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                    Authorized Signatory
                  </label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                    Official Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                    Direct Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  />
                </div>
              </div>

              {/* Active AI Statutory Presets Preview */}
              {tender?.selected_legal_preset_ids && tender.selected_legal_preset_ids.length > 0 && (
                <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-mono text-xs uppercase font-bold text-cpcl-navy">
                      <Sparkles className="w-3.5 h-3.5 text-cpcl-saffron" />
                      <span>Enforced AI Statutory Rules ({tender.selected_legal_preset_ids.length} Presets)</span>
                    </div>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white text-cpcl-navy font-bold border border-blue-200">
                      Live Registry Verification
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tender.selected_legal_preset_ids.map((preset) => (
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
              )}

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600">
                <strong className="block text-cpcl-navy mb-1">Statutory identifiers are document-derived</strong>
                Upload the GST certificate, PAN card and Udyam/MSME certificate in the dossier step. The OCR and AI verification pipeline will extract their identifiers and cross-check them against the relevant sovereign registries automatically.
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-end">
                <Button
                  variant="primary"
                  className="w-full sm:w-auto"
                  onClick={() => setCurrentStep(2)}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Continue to Declarations
                </Button>
              </div>
            </div>
          </ColorBlock>
        )}

        {/* ------------------------------------------------------------- */}
        {/* STEP 2: Commercial & Statutory Declarations */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 2 && (
          <ColorBlock
            variant="white"
            eyebrow="Step 2 of 4 - Regulatory Clauses"
            title="Commercial Parameters & Statutory Undertakings"
            description="Declare your audited annual turnover, Make in India local content percentage, and Rule 144(xi) Land Border compliance."
          >
            <div className="space-y-6 max-w-2xl">
              {/* Turnover */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700">
                    Average Annual Turnover (Last 3 Audited FY)
                  </label>
                  <span className="text-xs font-mono text-slate-500">
                    Tender Requirement: {tender ? formatINR(tender.min_turnover) : 'As per tender terms'}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-sm">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={declaredTurnover}
                    onChange={(e) => setDeclaredTurnover(Number(e.target.value))}
                    className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-cpcl-navy"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Expressed as: {formatINR(declaredTurnover)}
                </p>
              </div>

              {/* MII Local Content % */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-mono uppercase font-semibold text-slate-700">
                    Make in India (MII) Local Content %
                  </label>
                  <span className="text-xs font-mono text-cpcl-saffron font-bold">
                    {miiPct}% Declared
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={miiPct}
                  onChange={(e) => setMiiPct(Number(e.target.value))}
                  className="w-full accent-cpcl-saffron cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                  <span>Non-Local (&lt;20%)</span>
                  <span>Class-II (&ge;20%)</span>
                  <span className="text-cpcl-navy font-bold">Class-I (&ge;50% Required)</span>
                </div>
              </div>

              {/* Rule 144(xi) Land Border Declaration */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="land_border"
                    checked={landBorderDeclaration}
                    onChange={(e) => setLandBorderDeclaration(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded text-cpcl-navy focus:ring-cpcl-navy"
                  />
                  <label htmlFor="land_border" className="text-xs text-slate-700 leading-relaxed">
                    <strong className="text-cpcl-navy block mb-0.5">
                      Statutory Undertaking under GFR 2017 Rule 144(xi)
                    </strong>
                    I/we hereby certify that our company is not from a country sharing a land border with India, or if from such country, is registered with the Competent Authority (DPIIT), and no beneficial owner is from such nation.
                  </label>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => setCurrentStep(1)}
                  leftIcon={<ArrowLeft className="w-4 h-4" />}
                >
                  Previous
                </Button>
                <Button
                  variant="primary"
                  className="w-full sm:w-auto"
                  onClick={() => setCurrentStep(3)}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Continue to Documents
                </Button>
              </div>
            </div>
          </ColorBlock>
        )}

        {/* ------------------------------------------------------------- */}
        {/* STEP 3: Dossier Document Uploads */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 3 && (
          <ColorBlock
            variant="white"
            eyebrow="Step 3 of 4 - Dossier Upload"
            title="Upload Statutory & Financial Verification Files"
            description="Drag and drop scanned PDFs. Files will be analyzed for CA UDINs, PAN match, and financial table validation."
          >
            <div className="space-y-6">
              {/* Document Slots */}
              <div className="space-y-4">
                {(() => {
                  const presets = new Set(tender?.selected_legal_preset_ids || []);
                  const reqDocs = tender?.required_documents || [];
                  const hasCustomConfig = presets.size > 0 || reqDocs.length > 0;

                  const rawSlots: Array<{
                    type: string
                    title: string
                    desc: string
                    enabled: boolean
                  }> = [
                    {
                      type: 'GST_CERTIFICATE',
                      title: 'GST Registration Certificate',
                      desc: 'Form GST REG-06 showing principal place of business and active status.',
                      enabled: !hasCustomConfig || presets.has('LEG_GST') || reqDocs.some((d: string) => d.toLowerCase().includes('gst')),
                    },
                    {
                      type: 'PAN_CARD',
                      title: 'Permanent Account Number (PAN) Card',
                      desc: 'Corporate or entity PAN issued by Income Tax Department.',
                      enabled: !hasCustomConfig || presets.has('LEG_PAN') || reqDocs.some((d: string) => d.toLowerCase().includes('pan')),
                    },
                    {
                      type: 'UDYAM_CERTIFICATE',
                      title: 'Udyam / MSME Registration Certificate',
                      desc: 'Ministry of MSME certificate for purchase preference eligibility (if applicable).',
                      enabled: !hasCustomConfig || presets.has('LEG_UDYAM') || Boolean(tender?.mse_preference) || reqDocs.some((d: string) => d.toLowerCase().includes('udyam') || d.toLowerCase().includes('msme')),
                    },
                    {
                      type: 'AUDITED_BALANCE_SHEET',
                      title: 'Audited Financial Statements (with UDIN)',
                      desc: 'Full balance sheet signed by CA with 18-digit ICAI UDIN.',
                      enabled: !hasCustomConfig || presets.has('FIN_TURNOVER') || presets.has('LEG_ITR') || Boolean(tender?.min_turnover && tender.min_turnover > 0) || reqDocs.some((d: string) => d.toLowerCase().includes('balance') || d.toLowerCase().includes('turnover') || d.toLowerCase().includes('financial') || d.toLowerCase().includes('audited')),
                    },
                    {
                      type: 'MII_DECLARATION',
                      title: 'Make in India Local Content Declaration',
                      desc: 'Annexure specifying percentage of domestic value addition.',
                      enabled: !hasCustomConfig || presets.has('MII_LOCAL_CONTENT') || Boolean(tender?.min_make_in_india_pct && tender.min_make_in_india_pct > 0) || reqDocs.some((d: string) => d.toLowerCase().includes('mii') || d.toLowerCase().includes('local content') || d.toLowerCase().includes('make in india')),
                    },
                    {
                      type: 'LAND_BORDER_UNDERTAKING',
                      title: 'Rule 144(xi) Land Border Undertaking',
                      desc: 'Self-certification affidavit on corporate letterhead.',
                      enabled: !hasCustomConfig || presets.has('LEG_LAND_BORDER') || Boolean(tender?.land_border_compliance) || reqDocs.some((d: string) => d.toLowerCase().includes('border') || d.toLowerCase().includes('144(xi)')),
                    },
                  ];

                  const slots = rawSlots.filter(s => s.enabled).map(({ enabled, ...rest }) => rest);

                  // MCA21 / Certificate of Incorporation
                  const hasMca = presets.has('LEG_MCA21') || reqDocs.some((d: string) => {
                    const s = d.toLowerCase();
                    return s.includes('incorporation') || s.includes('mca') || s.includes('roc') || s.includes('cin');
                  });
                  if (hasMca && !slots.some(s => s.type === 'CERTIFICATE_OF_INCORPORATION')) {
                    slots.push({
                      type: 'CERTIFICATE_OF_INCORPORATION',
                      title: 'Certificate of Incorporation / MCA21 Filing',
                      desc: 'RoC Certificate of Incorporation with active Corporate Identification Number (CIN).',
                    });
                  }

                  // EPFO Compliance
                  const hasEpfo = presets.has('LEG_EPFO') || reqDocs.some((d: string) => {
                    const s = d.toLowerCase();
                    return s.includes('epfo') || s.includes('provident');
                  });
                  if (hasEpfo && !slots.some(s => s.type === 'EPFO')) {
                    slots.push({
                      type: 'EPFO',
                      title: 'EPFO Compliance & Monthly Contribution Slips',
                      desc: 'Employees’ Provident Fund Organization registration & recent contribution receipts.',
                    });
                  }

                  // ESIC Registration
                  const hasEsic = presets.has('LEG_ESIC') || reqDocs.some((d: string) => {
                    const s = d.toLowerCase();
                    return s.includes('esic') || s.includes('insurance');
                  });
                  if (hasEsic && !slots.some(s => s.type === 'ESIC')) {
                    slots.push({
                      type: 'ESIC',
                      title: 'ESIC Registration Certificate & Latest Challan',
                      desc: 'Employees’ State Insurance Corporation registration and payment challan.',
                    });
                  }

                  // ISO 9001 / Technical Certification
                  const hasIso = presets.has('TECH_ISO') || reqDocs.some((d: string) => {
                    const s = d.toLowerCase();
                    return s.includes('iso 9001') || s.includes('iso 14001') || s.includes('iso');
                  });
                  if (hasIso && !slots.some(s => s.type === 'ISO_CERTIFICATE')) {
                    slots.push({
                      type: 'ISO_CERTIFICATE',
                      title: 'ISO 9001:2015 Quality Management Certificate',
                      desc: 'Accredited quality management system certification.',
                    });
                  }

                  // Past Work Orders / Experience
                  const hasWorkOrders = reqDocs.some((d: string) => {
                    const s = d.toLowerCase();
                    return s.includes('work order') || s.includes('completion') || s.includes('experience');
                  });
                  if (hasWorkOrders && !slots.some(s => s.type === 'WORK_ORDER')) {
                    slots.push({
                      type: 'WORK_ORDER',
                      title: 'Similar Past Work Orders & Completion Certificates',
                      desc: 'Client-certified completion certificates for past engineering / refinery projects.',
                    });
                  }

                  // Bank Solvency Certificate
                  const hasSolvency = presets.has('FIN_SOLVENCY') || reqDocs.some((d: string) => {
                    const s = d.toLowerCase();
                    return s.includes('solvency') || s.includes('bank');
                  });
                  if (hasSolvency && !slots.some(s => s.type === 'FIN_SOLVENCY')) {
                    slots.push({
                      type: 'FIN_SOLVENCY',
                      title: 'Bank Solvency Certificate',
                      desc: 'Solvency certificate from Scheduled Commercial Bank.',
                    });
                  }

                  // Any custom documents from officer checklist not already matched
                  reqDocs.forEach((docTitle: string, idx: number) => {
                    const s = docTitle.toLowerCase();
                    const alreadyCovered = 
                      (s.includes('gst') && slots.some(x => x.type === 'GST_CERTIFICATE')) ||
                      (s.includes('pan') && slots.some(x => x.type === 'PAN_CARD')) ||
                      ((s.includes('udyam') || s.includes('msme')) && slots.some(x => x.type === 'UDYAM_CERTIFICATE')) ||
                      ((s.includes('balance') || s.includes('financial') || s.includes('turnover') || s.includes('udin') || s.includes('itr')) && slots.some(x => x.type === 'AUDITED_BALANCE_SHEET')) ||
                      ((s.includes('india') || s.includes('mii') || s.includes('local content')) && slots.some(x => x.type === 'MII_DECLARATION')) ||
                      ((s.includes('border') || s.includes('144(xi)')) && slots.some(x => x.type === 'LAND_BORDER_UNDERTAKING')) ||
                      ((s.includes('incorporation') || s.includes('mca') || s.includes('roc') || s.includes('cin')) && slots.some(x => x.type === 'CERTIFICATE_OF_INCORPORATION')) ||
                      ((s.includes('epfo') || s.includes('provident')) && slots.some(x => x.type === 'EPFO')) ||
                      ((s.includes('esic') || s.includes('insurance')) && slots.some(x => x.type === 'ESIC')) ||
                      (s.includes('iso') && slots.some(x => x.type === 'ISO_CERTIFICATE')) ||
                      ((s.includes('work order') || s.includes('completion') || s.includes('experience')) && slots.some(x => x.type === 'WORK_ORDER')) ||
                      (s.includes('solvency') && slots.some(x => x.type === 'FIN_SOLVENCY'));

                    if (!alreadyCovered) {
                      slots.push({
                        type: `CUSTOM_DOC_${idx + 1}`,
                        title: docTitle,
                        desc: 'Mandatory statutory document required by CPCL tender specification.',
                      });
                    }
                  });

                  return slots;
                })().map((slot) => {
                  const uploaded = documents.find((d) => d.doc_type === slot.type)
                  const isDraggingOver = dragOverDocType === slot.type
                  return (
                    <div
                      key={slot.type}
                      onDragOver={(e) => handleDragOver(e, slot.type)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, slot.type)}
                      className={`p-4 rounded-2xl border transition-all ${
                        isDraggingOver
                          ? 'border-2 border-dashed border-amber-accent bg-amber-50/80 shadow-md scale-[1.01]'
                          : uploaded
                          ? 'bg-emerald-50/40 border-emerald-200'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs text-cpcl-navy">
                              {slot.title}
                            </span>
                            {uploaded && (
                              <Badge variant="compliant" size="sm">
                                Attached
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">{slot.desc}</p>
                          {!uploaded && (
                            <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                              Drag &amp; drop .PDF file here (up to 10 MB) or browse
                            </p>
                          )}
                        </div>

                        <div>
                          {uploaded ? (
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono text-slate-700 bg-white px-3 py-1 rounded-full border border-slate-200 truncate max-w-[200px]">
                                {uploaded.file_name} ({uploaded.file_size})
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveDoc(slot.type)}
                                className="p-1 text-slate-400 hover:text-cpcl-red rounded-full hover:bg-red-50"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <label className={`cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-full text-xs font-semibold text-cpcl-navy transition-all shadow-subtle ${
                              uploadingDocType === slot.type ? 'opacity-60 pointer-events-none' : ''
                            }`}>
                              <UploadCloud className="w-3.5 h-3.5" />
                              <span>{uploadingDocType === slot.type ? 'Uploading...' : 'Browse PDF'}</span>
                              <input
                                type="file"
                                accept=".pdf,application/pdf"
                                className="hidden"
                                disabled={uploadingDocType === slot.type}
                                onChange={(e) => handleFileUpload(e, slot.type)}
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="pt-6 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => setCurrentStep(2)}
                  leftIcon={<ArrowLeft className="w-4 h-4" />}
                >
                  Previous
                </Button>
                <Button
                  variant="primary"
                  className="w-full sm:w-auto"
                  onClick={() => setCurrentStep(4)}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Review & Final Submission
                </Button>
              </div>
            </div>
          </ColorBlock>
        )}

        {/* ------------------------------------------------------------- */}
        {/* STEP 4: Review & Final Submission */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 4 && (
          <ColorBlock
            variant="white"
            eyebrow="Step 4 of 4 - Final Review & Submit"
            title="Review & Confirm Bid Submission"
            description="Please review your enterprise details, statutory declarations, and uploaded dossier before submitting."
          >
            <div className="space-y-6 max-w-3xl">
              {/* Summary table */}
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">
                      Target Tender
                    </span>
                    <span className="font-bold text-slate-800">
                      {tender?.tender_number} - {tender?.title}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">
                      Bidding Enterprise
                    </span>
                    <span className="font-bold text-slate-800">{companyName}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">
                      GSTIN
                    </span>
                    <span className="font-mono font-semibold text-cpcl-navy">{gstin || 'Auto-Extracted from PDF'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">
                      PAN
                    </span>
                    <span className="font-mono font-semibold text-cpcl-navy">{pan || 'Auto-Extracted from PDF'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">
                      Udyam MSE
                    </span>
                    <span className="font-mono font-semibold text-cpcl-navy">{udyam || 'N/A / As Uploaded'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">
                      Turnover Declared
                    </span>
                    <span className="font-bold font-mono text-emerald-700">
                      {formatINR(declaredTurnover)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">
                      Local Content
                    </span>
                    <span className="font-bold font-mono text-cpcl-saffron">{miiPct}% MII</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] uppercase block">
                      Rule 144(xi) Status
                    </span>
                    <Badge variant="compliant" size="sm">
                      Declared Compliant
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Accept Terms */}
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="accept"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded text-cpcl-navy focus:ring-cpcl-navy"
                />
                <label htmlFor="accept" className="text-xs text-slate-600">
                  I hereby solemnly affirm that all uploaded certifications and financial statements are authentic and can be verified on official Ministry & ICAI portals. Any discrepancy will lead to immediate disqualification and blacklisting.
                </label>
              </div>

              <div className="pt-6 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => setCurrentStep(3)}
                  leftIcon={<ArrowLeft className="w-4 h-4" />}
                >
                  Previous
                </Button>
                <Button
                  variant="primary"
                  className="w-full sm:w-auto"
                  disabled={!acceptTerms || documents.length === 0}
                  isLoading={isSubmitting}
                  onClick={handleFinalSubmit}
                  rightIcon={<CheckCircle2 className="w-4 h-4" />}
                >
                  Sign & Submit Bid Proposal
                </Button>
              </div>
            </div>
          </ColorBlock>
        )}
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 py-3.5 px-4 sm:px-8 shadow-elevated mt-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="text-xs text-slate-500 font-mono hidden sm:block">
            Step {currentStep} of {steps.length}: <span className="font-semibold text-cpcl-navy">{steps[currentStep - 1]?.label}</span>
          </div>
          <div className="flex items-center gap-3 ml-auto w-full sm:w-auto justify-end">
            {currentStep > 1 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
                leftIcon={<ArrowLeft className="w-4 h-4" />}
              >
                Previous
              </Button>
            )}
            {currentStep < 4 ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setCurrentStep((prev) => Math.min(4, prev + 1))}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {currentStep === 1 ? 'Continue to Declarations' : currentStep === 2 ? 'Continue to Documents' : 'Review & Final Submit'}
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                disabled={!acceptTerms || documents.length === 0}
                isLoading={isSubmitting}
                onClick={handleFinalSubmit}
                rightIcon={<CheckCircle2 className="w-4 h-4" />}
              >
                Sign & Submit Bid Proposal
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
