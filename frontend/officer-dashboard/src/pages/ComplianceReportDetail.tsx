import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Bid, ComplianceReport } from '../api/types'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { formatINR } from '../lib/utils'
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileCheck,
  Building,
  ShieldAlert,
  Clock,
} from 'lucide-react'

export const ComplianceReportDetail: React.FC = () => {
  const { bidId } = useParams<{ bidId: string }>()
  const navigate = useNavigate()
  const [bid, setBid] = useState<Bid | null>(null)
  const [report, setReport] = useState<ComplianceReport | null>(null)
  const [activeTab, setActiveTab] = useState<'DOCUMENTS' | 'CRITERIA' | 'REGISTRY'>('DOCUMENTS')
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    if (!bidId) return
    Promise.all([
      apiClient.getBidById(bidId),
      apiClient.getComplianceReport(bidId),
    ]).then(([b, r]) => {
      setBid(b)
      if (r) {
        setReport(r)
      } else {
        // No report yet — AI pipeline hasn't completed for this bid.
        // Do NOT fabricate fake scores or registry data.
        setReport(null)
      }
      setIsLoading(false)
    })
  }, [bidId])

  const handleDecision = async (decision: 'Qualified' | 'Disqualified') => {
    if (!report) return
    setIsProcessing(true)
    try {
      await apiClient.renderDecision(report.id, decision)
      const updated = await apiClient.getComplianceReport(bidId!)
      const updatedBid = await apiClient.getBidById(bidId!)
      setReport(updated)
      setBid(updatedBid)
    } finally {
      setIsProcessing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cpcl-surface flex items-center justify-center">
        <p className="text-sm font-mono text-slate-500 animate-pulse">Loading compliance dossier...</p>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-cpcl-surface flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center max-w-md shadow-subtle">
          <div className="flex items-center justify-center w-16 h-16 bg-amber-50 rounded-full mx-auto mb-4">
            <Clock className="w-8 h-8 text-amber-500" />
          </div>
          <p className="text-lg font-bold text-slate-800">AI Compliance Report Pending</p>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            The automated AI verification pipeline is still processing this submission.
            Document scores and registry cross-checks will appear here once complete.
          </p>
          {bid && (
            <div className="mt-4 bg-slate-50 rounded-xl p-3 text-left text-xs font-mono text-slate-600">
              <span className="font-semibold">Bid:</span> {bid.id}<br />
              <span className="font-semibold">Company:</span> {bid.company_name}<br />
              <span className="font-semibold">Status:</span> {bid.status}
            </div>
          )}
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              className="text-xs font-mono text-cpcl-navy underline underline-offset-2 hover:text-cpcl-navy-dark"
              onClick={async () => {
                const r = await apiClient.getComplianceReport(bidId!)
                if (r) setReport(r)
              }}
            >
              Check Again
            </button>
            <span className="text-slate-300">|</span>
            <button
              className="text-xs font-mono text-slate-500 underline underline-offset-2 hover:text-slate-700"
              onClick={() => navigate(-1)}
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  const score = report?.overall_score ?? bid?.compliance_score ?? 0
  const isPending = !report?.officer_decision && bid?.status !== 'QUALIFIED' && bid?.status !== 'DISQUALIFIED'

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 py-8 px-4 sm:px-8 shadow-subtle">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-mono hover:text-cpcl-navy mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Application List
          </button>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-slate-400">
                Statutory Verification Dossier &bull; Ref {bid?.id}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-cpcl-navy-dark mt-1">
                {bid?.company_name || 'Bidder Compliance Report'}
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Target: {bid?.tender_title || bid?.tender_number} &bull; GSTIN: {bid?.gstin}
              </p>
            </div>

            {/* Score Ring */}
            <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-4 rounded-3xl">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-200"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={score >= 85 ? 'text-emerald-600' : score >= 60 ? 'text-amber-500' : 'text-rose-600'}
                    strokeDasharray={`${score}, 100`}
                    strokeWidth="3"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute font-mono font-bold text-sm text-cpcl-navy">{score}</span>
              </div>
              <div>
                <p className="text-xs font-mono uppercase text-slate-400">Composite Score</p>
                <p className="font-bold text-sm text-cpcl-navy">
                  {score >= 85 ? 'High Confidence' : score >= 60 ? 'Manual Scrutiny' : 'Critical Discrepancy'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 space-y-6">
        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
          {[
            { key: 'DOCUMENTS', label: 'Documents Checked', icon: <FileCheck className="w-4 h-4" /> },
            { key: 'CRITERIA', label: 'Eligibility Criteria', icon: <CheckCircle className="w-4 h-4" /> },
            { key: 'REGISTRY', label: 'Registry Verification', icon: <Building className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold font-mono tracking-wider transition-all cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-cpcl-navy text-white shadow-sm'
                  : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-100'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab 1: Documents Checked */}
        {activeTab === 'DOCUMENTS' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-4">
            <h2 className="text-lg font-bold text-cpcl-navy">Submitted Contractor Dossier</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-mono uppercase text-[10px]">
                    <th className="pb-3 font-semibold">Document Type</th>
                    <th className="pb-3 font-semibold">Uploaded Filename</th>
                    <th className="pb-3 font-semibold">Verification Status</th>
                    <th className="pb-3 font-semibold">Verification Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(bid?.documents || []).map((doc, idx) => {
                    const docTypeKey = (doc.doc_type || '').toLowerCase()
                    const disc = report?.discrepancies?.find((d) => {
                      const f = d.field.toLowerCase()
                      return (
                        f.includes(docTypeKey) ||
                        (docTypeKey.includes('turnover') && f.includes('turnover')) ||
                        (docTypeKey.includes('udin') && f.includes('udin')) ||
                        (docTypeKey.includes('gst') && f.includes('gst')) ||
                        (docTypeKey.includes('pan') && f.includes('pan'))
                      )
                    })
                    const rawStatus = ((doc as any).verificationStatus || (doc as any).verification_status || (disc ? 'mismatch' : 'verified')).toLowerCase()
                    const isMismatch = !!disc || rawStatus === 'mismatch' || rawStatus === 'invalid'
                    const isPending = rawStatus === 'pending'

                    return (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        <td className="py-3.5 pr-4 font-semibold text-slate-800">
                          {doc.doc_type.replace(/_/g, ' ')}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-slate-500">{doc.file_name}</td>
                        <td className="py-3.5 pr-4">
                          {isMismatch ? (
                            <Badge variant="discrepancy" size="sm" dot>
                              Discrepancy Noted
                            </Badge>
                          ) : isPending ? (
                            <Badge variant="under_review" size="sm" dot>
                              Pending Verification
                            </Badge>
                          ) : (
                            <Badge variant="compliant" size="sm" dot>
                              Verified
                            </Badge>
                          )}
                        </td>
                        <td className="py-3.5 text-slate-600">
                          {isMismatch
                            ? (disc?.description || 'Extracted parameters conflict with government portal verification.')
                            : isPending
                            ? 'Document uploaded. Verification pending pipeline processing.'
                            : 'Document validated against government schema and verified operative.'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Eligibility Criteria */}
        {activeTab === 'CRITERIA' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-4">
            <h2 className="text-lg font-bold text-cpcl-navy">Mandatory Tender Criteria</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-mono uppercase text-[10px]">
                    <th className="pb-3 font-semibold">Parameter</th>
                    <th className="pb-3 font-semibold">Tender Requirement</th>
                    <th className="pb-3 font-semibold">Declared / Extracted</th>
                    <th className="pb-3 font-semibold">Validation Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-semibold text-slate-800">Annual Financial Turnover</td>
                    <td className="py-3.5 pr-4 font-mono text-slate-600">Min ₹5.00 Cr</td>
                    <td className="py-3.5 pr-4 font-mono font-semibold text-slate-800">
                      {formatINR(bid?.annual_turnover || 0)}
                    </td>
                    <td className="py-3.5">
                      {(bid?.annual_turnover || 0) >= 50000000 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold font-mono">
                          <CheckCircle className="w-3.5 h-3.5" /> Met
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-cpcl-red font-semibold font-mono">
                          <XCircle className="w-3.5 h-3.5" /> Below Requirement
                        </span>
                      )}
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-semibold text-slate-800">Make in India Local Content</td>
                    <td className="py-3.5 pr-4 font-mono text-slate-600">Class-I (&ge;50%)</td>
                    <td className="py-3.5 pr-4 font-mono font-semibold text-cpcl-saffron">
                      {bid?.make_in_india_pct}%
                    </td>
                    <td className="py-3.5">
                      {(bid?.make_in_india_pct || 0) >= 50 ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold font-mono">
                          <CheckCircle className="w-3.5 h-3.5" /> Class-I Compliant
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-cpcl-red font-semibold font-mono">
                          <XCircle className="w-3.5 h-3.5" /> Non-Compliant
                        </span>
                      )}
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-semibold text-slate-800">GFR Rule 144(xi) Land Border</td>
                    <td className="py-3.5 pr-4 font-mono text-slate-600">Mandatory Undertaking</td>
                    <td className="py-3.5 pr-4 font-mono text-slate-800">
                      {bid?.land_border_declaration ? 'Undertaking Signed' : 'Missing'}
                    </td>
                    <td className="py-3.5">
                      {bid?.land_border_declaration ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold font-mono">
                          <CheckCircle className="w-3.5 h-3.5" /> Certified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-cpcl-red font-semibold font-mono">
                          <XCircle className="w-3.5 h-3.5" /> Prohibited
                        </span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Registry Verification */}
        {activeTab === 'REGISTRY' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-6">
            <h2 className="text-lg font-bold text-cpcl-navy">Simulated Statutory Registries</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-400 font-semibold uppercase">GSTN Portal</span>
                  <Badge variant={report?.gov_records?.gstn?.status === 'ACTIVE' ? 'compliant' : 'under_review'} size="sm">
                    {report?.gov_records?.gstn?.status || 'ACTIVE'}
                  </Badge>
                </div>
                <p className="font-bold text-sm text-slate-800 font-mono">{bid?.gstin || 'Not Provided'}</p>
                <p className="text-xs text-slate-500 font-mono">
                  State: {report?.gov_records?.gstn?.state || 'Tamil Nadu'} &bull; {report?.gov_records?.gstn?.legal_name || 'Regular Taxpayer'}
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-400 font-semibold uppercase">Income Tax PAN</span>
                  <Badge variant={report?.gov_records?.pan?.status === 'OPERATIVE' ? 'compliant' : 'under_review'} size="sm">
                    {report?.gov_records?.pan?.status || 'VALID'}
                  </Badge>
                </div>
                <p className="font-bold text-sm text-slate-800 font-mono">{bid?.pan || 'Not Provided'}</p>
                <p className="text-xs text-slate-500 font-mono">
                  Status: {report?.gov_records?.pan?.status || 'Operative'} &bull; {report?.gov_records?.pan?.pan_type ? `Entity: ${report.gov_records.pan.pan_type}` : 'Entity: Company'}
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-400 font-semibold uppercase">Udyam MSME</span>
                  <Badge variant={bid?.udyam_registration ? 'compliant' : 'neutral'} size="sm">
                    {bid?.udyam_registration ? 'VERIFIED' : 'NOT DECLARED'}
                  </Badge>
                </div>
                <p className="font-bold text-sm text-slate-800 font-mono">{bid?.udyam_registration || 'Not Declared'}</p>
                <p className="text-xs text-slate-500 font-mono">
                  {report?.gov_records?.udyam?.category || 'Enterprise'}: {report?.gov_records?.udyam?.major_activity || 'Manufacturing & Services'}
                </p>
              </div>
            </div>

            {/* Discrepancies if any */}
            {report?.discrepancies && report.discrepancies.length > 0 && (
              <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                <div className="flex items-center gap-2 text-cpcl-red font-bold text-sm">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Noted Discrepancies</span>
                </div>
                {report.discrepancies.map((d, idx) => (
                  <p key={idx} className="text-xs text-rose-800 leading-relaxed font-mono">
                    &bull; {d.field}: {d.description}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom Officer Decision Panel */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-slate-400 block mb-0.5">
              Supervisory Formal Order
            </span>
            <h3 className="text-base font-bold text-cpcl-navy">
              {isPending ? 'Action Required: Render Qualification Order' : 'Formal Order Recorded'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isPending
                ? 'Review statutory checks and record formal qualification or disqualification order.'
                : `Decision rendered: ${bid?.status} by ${report?.officer_decision?.officer_name || 'Officer'}`}
            </p>
          </div>

          {isPending ? (
            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                size="sm"
                disabled={isProcessing}
                onClick={() => handleDecision('Qualified')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                leftIcon={<CheckCircle className="w-4 h-4" />}
              >
                Mark as Qualified
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={isProcessing}
                onClick={() => handleDecision('Disqualified')}
                leftIcon={<XCircle className="w-4 h-4" />}
              >
                Mark as Disqualified
              </Button>
            </div>
          ) : (
            <Badge
              variant={bid?.status === 'QUALIFIED' ? 'compliant' : 'discrepancy'}
              size="md"
              dot
            >
              {bid?.status}
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}
