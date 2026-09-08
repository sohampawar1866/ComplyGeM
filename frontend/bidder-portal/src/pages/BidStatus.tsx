import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, FileCheck, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { apiClient } from '../api/client'
import { Bid } from '../api/types'

type BidStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'QUALIFIED' | 'DISQUALIFIED'

const TIMELINE_STEPS = [
  { key: 'SUBMITTED', label: 'Submitted', desc: 'Application received' },
  { key: 'UNDER_REVIEW', label: 'Under Review', desc: 'Documents being verified' },
  { key: 'VERIFIED', label: 'Evaluated', desc: 'Evaluation complete' },
  { key: 'DECISION', label: 'Decision', desc: 'Final outcome' },
]

function getStepIndex(status: BidStatus): number {
  if (status === 'SUBMITTED') return 0
  if (status === 'UNDER_REVIEW') return 1
  if (status === 'QUALIFIED' || status === 'DISQUALIFIED') return 3
  return 1
}

const docVerifLabel: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  pending: { label: 'Being Reviewed', icon: <Clock className="w-4 h-4" />, color: 'text-amber-600 bg-amber-50' },
  verified: { label: 'Verified', icon: <CheckCircle className="w-4 h-4" />, color: 'text-emerald-600 bg-emerald-50' },
  mismatch: { label: 'Needs Attention', icon: <AlertCircle className="w-4 h-4" />, color: 'text-red-600 bg-red-50' },
  missing: { label: 'Not Uploaded', icon: <XCircle className="w-4 h-4" />, color: 'text-slate-500 bg-slate-100' },
  invalid: { label: 'Not Valid', icon: <XCircle className="w-4 h-4" />, color: 'text-red-600 bg-red-50' },
}

const docTypeLabel: Record<string, string> = {
  GST_CERTIFICATE: 'GST Registration Certificate',
  PAN_CARD: 'PAN Card',
  UDYAM_CERTIFICATE: 'Udyam / MSME Certificate',
  ITR: 'ITR Acknowledgement',
  EPFO: 'EPFO Registration',
  ESIC: 'ESIC Certificate',
  AUDITED_BALANCE_SHEET: 'Audited Financial Statements',
  MII_DECLARATION: 'Make in India Declaration',
  LAND_BORDER_UNDERTAKING: 'Land Border Compliance Undertaking',
  OEM_AUTHORIZATION: 'OEM Authorization Letter',
  BIS_LICENSE: 'BIS License',
  MCA_CERTIFICATE: 'Certificate of Incorporation (MCA)',
}

export const BidStatus: React.FC = () => {
  const { bidId } = useParams<{ bidId: string }>()
  const [bid, setBid] = useState<Bid | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!bidId) return
    apiClient.getBidById(bidId).then(b => {
      setBid(b)
      setIsLoading(false)
    })
  }, [bidId])

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[#f7f9fb]">
        <p className="text-sm text-slate-500 font-mono animate-pulse">Loading application status...</p>
      </div>
    )
  }

  if (!bid) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[#f7f9fb] px-4">
        <div className="text-center">
          <p className="text-lg font-bold text-cpcl-navy mb-2">Application Not Found</p>
          <Link to="/my-bids" className="text-sm text-cpcl-navy hover:underline">Back to My Applications</Link>
        </div>
      </div>
    )
  }

  const stepIndex = getStepIndex(bid.status as BidStatus)
  const isQualified = bid.status === 'QUALIFIED'
  const isDisqualified = bid.status === 'DISQUALIFIED'
  const isPending = !isQualified && !isDisqualified

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#f7f9fb] px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Back + Title */}
        <div>
          <Link to="/my-bids" className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-mono hover:text-cpcl-navy mb-4">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to My Applications
          </Link>
          <h1 className="text-xl sm:text-2xl font-extrabold text-cpcl-navy tracking-tight leading-snug">
            {bid.tender_title || 'Application Status'}
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">{bid.tender_number}</p>
        </div>

        {/* Timeline */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-sm font-bold text-slate-700 mb-6 uppercase tracking-wider font-mono">Application Progress</h2>
          <div className="flex items-start gap-0">
            {TIMELINE_STEPS.map((step, idx) => {
              const isDone = idx < stepIndex
              const isCurrent = idx === stepIndex
              return (
                <div key={step.key} className="flex-1 flex flex-col items-center">
                  <div className="flex items-center w-full">
                    {idx > 0 && (
                      <div className={`flex-1 h-1 ${isDone || isCurrent ? 'bg-cpcl-navy' : 'bg-slate-200'} transition-colors`} />
                    )}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-colors ${
                      isDone ? 'bg-cpcl-navy border-cpcl-navy' :
                      isCurrent ? 'bg-white border-cpcl-navy' :
                      'bg-white border-slate-200'
                    }`}>
                      {isDone ? (
                        <CheckCircle className="w-4 h-4 text-white" />
                      ) : isCurrent ? (
                        <div className="w-3 h-3 rounded-full bg-cpcl-navy" />
                      ) : (
                        <div className="w-3 h-3 rounded-full bg-slate-200" />
                      )}
                    </div>
                    {idx < TIMELINE_STEPS.length - 1 && (
                      <div className={`flex-1 h-1 ${isDone ? 'bg-cpcl-navy' : 'bg-slate-200'} transition-colors`} />
                    )}
                  </div>
                  <div className="mt-2 text-center px-1">
                    <p className={`text-xs font-semibold ${isCurrent ? 'text-cpcl-navy' : isDone ? 'text-slate-700' : 'text-slate-400'}`}>
                      {step.label}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5 hidden sm:block">{step.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Decision Banner */}
        {isQualified && (
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 flex items-start gap-4">
            <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-emerald-800">Congratulations — Shortlisted!</p>
              <p className="text-sm text-emerald-700 mt-1">
                Your application has been shortlisted for this tender. You will be contacted by the CPCL Procurement team with next steps.
              </p>
            </div>
          </div>
        )}
        {isDisqualified && (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 flex items-start gap-4">
            <XCircle className="w-6 h-6 text-slate-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-700">Application Not Selected</p>
              <p className="text-sm text-slate-500 mt-1">
                Thank you for applying. Your application was reviewed but was not selected for this tender. You are encouraged to apply for future opportunities.
              </p>
            </div>
          </div>
        )}
        {isPending && bid.status === 'UNDER_REVIEW' && (
          <div className="rounded-3xl border border-blue-200 bg-blue-50 p-6 flex items-start gap-4">
            <Clock className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-blue-800">Application Under Review</p>
              <p className="text-sm text-blue-700 mt-1">
                Your documents are currently being reviewed by the CPCL Procurement team. You will receive a notification once a decision is made.
              </p>
            </div>
          </div>
        )}

        {/* Application Details */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider font-mono">Application Details</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <dt className="text-xs font-mono text-slate-400 uppercase tracking-wider">Company Name</dt>
              <dd className="text-sm font-semibold text-slate-800 mt-1">{bid.company_name}</dd>
            </div>
            <div>
              <dt className="text-xs font-mono text-slate-400 uppercase tracking-wider">Submitted On</dt>
              <dd className="text-sm font-semibold text-slate-800 mt-1">
                {new Date(bid.submitted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-mono text-slate-400 uppercase tracking-wider">Contact Person</dt>
              <dd className="text-sm font-semibold text-slate-800 mt-1">{bid.contact_person}</dd>
            </div>
            <div>
              <dt className="text-xs font-mono text-slate-400 uppercase tracking-wider">Documents Submitted</dt>
              <dd className="text-sm font-semibold text-slate-800 mt-1">{bid.documents.length} document{bid.documents.length !== 1 ? 's' : ''}</dd>
            </div>
          </dl>
        </div>

        {/* Uploaded Documents */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider font-mono">Uploaded Documents</h2>
          <div className="space-y-3">
            {bid.documents.map((doc, idx) => {
              const normalizedDocType = (doc.doc_type || '').toUpperCase()
              const label = docTypeLabel[normalizedDocType] || docTypeLabel[doc.doc_type] || doc.doc_type?.replace(/_/g, ' ')
              const statusKey = ((doc as any).verificationStatus || (doc as any).verification_status || 'pending').toLowerCase()
              const verif = docVerifLabel[statusKey] || docVerifLabel['pending']
              return (
                <div key={idx} className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileCheck className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{label}</p>
                      <p className="text-xs text-slate-400 font-mono truncate">{doc.file_name}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 flex-shrink-0 ${verif.color}`}>
                    {verif.icon}
                    {verif.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}
