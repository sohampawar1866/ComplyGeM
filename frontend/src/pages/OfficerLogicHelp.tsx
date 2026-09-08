import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import {
  Calculator,
  Database,
  Lock,
  ArrowLeft,
  ChevronRight,
  Scale,
  FileCheck,
  FileText,
} from 'lucide-react'

export const OfficerLogicHelp: React.FC = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'all' | 'ocr' | 'udin' | 'registries' | 'statutory' | 'audit'>('all')

  // Interactive Simulator State
  const [simTurnoverReq, setSimTurnoverReq] = useState<number>(50)
  const [simTurnoverActual, setSimTurnoverActual] = useState<number>(68.5)
  const [simLocalContent, setSimLocalContent] = useState<number>(58)
  const [simLandBorder, setSimLandBorder] = useState<boolean>(false)
  const [simDpiitReg, setSimDpiitReg] = useState<boolean>(false)
  const [simUdin, setSimUdin] = useState<string>('24089123BK78945612')

  // Calculations
  const turnoverPass = simTurnoverActual >= simTurnoverReq
  const udinValid = /^\d{2}[A-Za-z0-9]{16}$/.test(simUdin.trim())
  const miiClass = simLocalContent >= 50 ? 'Class-I Local' : simLocalContent >= 20 ? 'Class-II Local' : 'Non-Local'
  const landBorderPass = !simLandBorder || (simLandBorder && simDpiitReg)
  const overallCompliant = turnoverPass && udinValid && landBorderPass && simLocalContent >= 20

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Officer Reference Header */}
      <div className="bg-white border-b border-slate-200 py-10 px-4 sm:px-8 shadow-subtle">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 mb-3">
            <button
              onClick={() => navigate('/officer')}
              className="hover:text-cpcl-navy font-semibold flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Officer Cockpit
            </button>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="text-cpcl-navy font-semibold">Verification Logic & System Architecture</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy/70 font-semibold block mb-1">
                ComplyGeM Algorithmic Specification - SIH 2026
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-cpcl-navy-dark">
                Statutory Verification Logic &amp; Rule Engine
              </h1>
              <p className="text-sm text-slate-600 mt-2 max-w-3xl leading-relaxed">
                Official documentation of automated compliance evaluation rules, multi-engine OCR parsing, ICAI UDIN checksum validation, live registry protocols (GSTN/MCA21/Udyam), and GFR Rule 144(xi) screening matrices.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/officer/audit')}
              >
                Inspect Audit Trail
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/officer')}
              >
                Return to Cockpit
              </Button>
            </div>
          </div>

          {/* Quick Filter Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-8 border-t border-slate-100 mt-8">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTab === 'all'
                  ? 'bg-cpcl-navy text-white font-semibold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Engines &amp; Matrices
            </button>
            <button
              onClick={() => setActiveTab('ocr')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTab === 'ocr'
                  ? 'bg-cpcl-navy text-white font-semibold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Engine 01: OCR &amp; Vision
            </button>
            <button
              onClick={() => setActiveTab('udin')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTab === 'udin'
                  ? 'bg-cpcl-navy text-white font-semibold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Engine 02: CA UDIN Protocol
            </button>
            <button
              onClick={() => setActiveTab('registries')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTab === 'registries'
                  ? 'bg-cpcl-navy text-white font-semibold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Engine 03: Registry Handshakes
            </button>
            <button
              onClick={() => setActiveTab('statutory')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTab === 'statutory'
                  ? 'bg-cpcl-navy text-white font-semibold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Engine 04: Rule 144(xi) &amp; MII
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTab === 'audit'
                  ? 'bg-cpcl-navy text-white font-semibold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Engine 05: SHA-256 Audit Seal
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 space-y-10">
        {/* ------------------------------------------------------------- */}
        {/* INTERACTIVE RULE EVALUATION SIMULATOR */}
        {/* ------------------------------------------------------------- */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-cpcl-navy flex items-center justify-center font-bold">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-cpcl-navy-dark tracking-tight">
                  Interactive Evaluation Rule Simulator
                </h2>
                <p className="text-xs text-slate-500">
                  Simulate tender requirement thresholds against bidder parameters to preview the exact automated decision logic.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant={overallCompliant ? 'compliant' : 'flagged'} size="md">
                {overallCompliant ? 'System Verdict: COMPLIANT' : 'System Verdict: DISCREPANCY DETECTED'}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Controls */}
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                    Tender Min Turnover (₹ Cr)
                  </label>
                  <input
                    type="number"
                    value={simTurnoverReq}
                    onChange={(e) => setSimTurnoverReq(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-mono text-slate-800 focus:outline-none focus:border-cpcl-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                    Bidder Audited Turnover (₹ Cr)
                  </label>
                  <input
                    type="number"
                    value={simTurnoverActual}
                    onChange={(e) => setSimTurnoverActual(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-mono text-slate-800 focus:outline-none focus:border-cpcl-navy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                    Make in India Local Content (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={simLocalContent}
                    onChange={(e) => setSimLocalContent(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-mono text-slate-800 focus:outline-none focus:border-cpcl-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold text-slate-700 mb-1">
                    18-Digit ICAI CA UDIN Code
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    value={simUdin}
                    onChange={(e) => setSimUdin(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-mono text-slate-800 focus:outline-none focus:border-cpcl-navy"
                  />
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <span className="text-xs font-mono font-bold text-slate-700 uppercase block">
                  GFR Rule 144(xi) Land Border Declaration
                </span>
                <div className="flex flex-col sm:flex-row gap-4 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simLandBorder}
                      onChange={(e) => setSimLandBorder(e.target.checked)}
                      className="rounded border-slate-300 text-cpcl-navy focus:ring-cpcl-navy"
                    />
                    <span className="text-slate-700">Shares Land Border with India</span>
                  </label>

                  {simLandBorder && (
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={simDpiitReg}
                        onChange={(e) => setSimDpiitReg(e.target.checked)}
                        className="rounded border-slate-300 text-cpcl-navy focus:ring-cpcl-navy"
                      />
                      <span className="text-slate-700">DPIIT Registration Verified</span>
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Calculated Output Matrix */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold block">
                Rule Engine Output Breakdown
              </span>

              <div className="space-y-3 text-xs">
                {/* Turnover */}
                <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-slate-600 font-medium">Turnover Criteria</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-800">
                      ₹{simTurnoverActual} Cr &ge; ₹{simTurnoverReq} Cr
                    </span>
                    <Badge variant={turnoverPass ? 'compliant' : 'flagged'} size="sm">
                      {turnoverPass ? 'Satisfied' : 'Deficit'}
                    </Badge>
                  </div>
                </div>

                {/* Local Content */}
                <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-slate-600 font-medium">MII Classification</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-800">{simLocalContent}%</span>
                    <Badge
                      variant={simLocalContent >= 50 ? 'class_i_mii' : simLocalContent >= 20 ? 'msme' : 'flagged'}
                      size="sm"
                    >
                      {miiClass}
                    </Badge>
                  </div>
                </div>

                {/* UDIN */}
                <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-slate-600 font-medium">CA UDIN Check</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-800">{simUdin.length}/18 Chars</span>
                    <Badge variant={udinValid ? 'compliant' : 'discrepancy'} size="sm">
                      {udinValid ? 'Format Valid' : 'Invalid Syntax'}
                    </Badge>
                  </div>
                </div>

                {/* Land Border */}
                <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200">
                  <span className="text-slate-600 font-medium">Rule 144(xi) Status</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={landBorderPass ? 'land_border' : 'flagged'} size="sm">
                      {landBorderPass ? 'Eligible' : 'Disqualified'}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-500">
                Rule logic formula: <code className="font-mono text-cpcl-navy">turnover &ge; req && udin_valid && land_border_cleared && mii &ge; 20%</code>
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* ENGINE 01: OCR & VISION PIPELINE */}
        {/* ------------------------------------------------------------- */}
        {(activeTab === 'all' || activeTab === 'ocr') && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-subtle space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy font-bold">
                  Engine 01 - Computer Vision &amp; Document Ingestion
                </span>
                <h3 className="text-2xl font-bold text-cpcl-navy-dark tracking-tight">
                  Multi-Engine Layout-Aware OCR Extraction
                </h3>
                <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                  Dual-pass layout analysis combining PaddleOCR (for multilingual Indic and alphanumeric text) with LayoutLM (for structural document bounding boxes, financial tables, and signature coordinates).
                </p>
              </div>
              <div className="p-3 bg-blue-50 text-cpcl-navy rounded-2xl hidden sm:block">
                <FileText className="w-6 h-6" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
                <div className="font-mono text-xs font-bold text-cpcl-navy">Pre-Processing &amp; Normalization</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Automatic de-skewing (&plusmn;15&deg;), 300 DPI upsampling, Otsu adaptive thresholding, and contrast stretching ensure blurry vendor scans are made machine-readable.
                </p>
                <div className="text-[11px] font-mono text-slate-500 pt-1">
                  Threshold: Blur Index &gt; 120.0
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
                <div className="font-mono text-xs font-bold text-cpcl-navy">Table Structure Extraction</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Detects row-column intersections in audited P&amp;L sheets. Normalizes numerical notations (Lakhs, Crores, Millions) into standard INR values.
                </p>
                <div className="text-[11px] font-mono text-slate-500 pt-1">
                  Entity: Turnover, Net Worth, Depreciation
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
                <div className="font-mono text-xs font-bold text-cpcl-navy">Confidence Score Gating</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Extracted values require an aggregate OCR confidence &ge; 85%. Any character score below 85% is highlighted in yellow on the officer's discrepancy workbench.
                </p>
                <div className="text-[11px] font-mono text-slate-500 pt-1">
                  Passing SLA: 99.4% field accuracy
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* ENGINE 02: ICAI CA UDIN VERIFICATION PROTOCOL */}
        {/* ------------------------------------------------------------- */}
        {(activeTab === 'all' || activeTab === 'udin') && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-subtle space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono text-xs uppercase tracking-widest text-[#de2d26] font-bold">
                  Engine 02 - Chartered Accountant Authentication
                </span>
                <h3 className="text-2xl font-bold text-cpcl-navy-dark tracking-tight">
                  ICAI Unique Document Identification Number (UDIN) Protocol
                </h3>
                <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                  Mandated by the Institute of Chartered Accountants of India (ICAI) to eliminate counterfeit balance sheets and net worth certificates in public procurement.
                </p>
              </div>
              <div className="p-3 bg-red-50 text-[#de2d26] rounded-2xl hidden sm:block">
                <FileCheck className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <div className="font-mono text-xs font-bold text-slate-700 uppercase mb-3">
                UDIN 18-Character Syntax Breakdown Specification
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <span className="text-[#de2d26] font-bold">Chars 1-2 (YY)</span>
                  <p className="text-slate-600 text-[11px] mt-1 font-sans">
                    Two-digit calendar year in which the UDIN was generated (e.g., 24 for 2024).
                  </p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <span className="text-cpcl-navy font-bold">Chars 3-8 (AABBBB)</span>
                  <p className="text-slate-600 text-[11px] mt-1 font-sans">
                    6-digit ICAI CA Membership Registration number of the certifying auditor.
                  </p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <span className="text-cpcl-saffron font-bold">Chars 9-18 (XXXXXXXXXX)</span>
                  <p className="text-slate-600 text-[11px] mt-1 font-sans">
                    10-digit cryptographic pseudo-random alphanumeric hash issued by ICAI central repository.
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-4 leading-relaxed font-sans">
                <strong>Verification Action:</strong> ComplyGeM extracts the UDIN, validates the 18-digit regex structure, and cross-checks the audited net worth value against the bidder's declared figures. Zero percentage deviation permitted on certified numbers.
              </p>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* ENGINE 03: LIVE STATUTORY REGISTRY API HANDSHAKES */}
        {/* ------------------------------------------------------------- */}
        {(activeTab === 'all' || activeTab === 'registries') && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-subtle space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono text-xs uppercase tracking-widest text-cpcl-saffron font-bold">
                  Engine 03 - Sovereign Database Integrations
                </span>
                <h3 className="text-2xl font-bold text-cpcl-navy-dark tracking-tight">
                  Direct Live Registry Handshakes
                </h3>
                <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                  Real-time query protocols connecting ComplyGeM directly with sovereign databases to verify enterprise status without human delay.
                </p>
              </div>
              <div className="p-3 bg-amber-50 text-cpcl-saffron rounded-2xl hidden sm:block">
                <Database className="w-6 h-6" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* GSTN */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cpcl-navy">GSTN Registry</span>
                  <Badge variant="compliant" size="sm">Active Handshake</Badge>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Validates 15-character GSTIN checksum, confirms taxpayer active status, verifies trade name match, and checks 12-month return filing regularity (GSTR-3B).
                </p>
                <div className="text-[11px] font-mono text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200">
                  State Code: 33 (Tamil Nadu)<br />
                  Status: Operative
                </div>
              </div>

              {/* MCA21 */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cpcl-navy">MCA21 / RoC</span>
                  <Badge variant="compliant" size="sm">Active Handshake</Badge>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Validates Corporate Identification Number (CIN) or LLPIN. Confirms company status as "Active / Normal", authorized share capital, and director credentials.
                </p>
                <div className="text-[11px] font-mono text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200">
                  Class: Public / Private Ltd<br />
                  Filing: Up-to-date
                </div>
              </div>

              {/* MSME Udyam */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cpcl-navy">MSME Udyam Portal</span>
                  <Badge variant="msme" size="sm">Sambandh Synced</Badge>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Validates 19-character UDYAM registration certificate. Confirms enterprise classification (Micro &lt; ₹5 Cr, Small &lt; ₹50 Cr, Medium &lt; ₹250 Cr) for statutory preference.
                </p>
                <div className="text-[11px] font-mono text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200">
                  Policy: 25% Allocation<br />
                  Exemption: EMD / Fee
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* ENGINE 04: STATUTORY DECISION TREES (RULE 144(xi) & MII) */}
        {/* ------------------------------------------------------------- */}
        {(activeTab === 'all' || activeTab === 'statutory') && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-subtle space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono text-xs uppercase tracking-widest text-emerald-700 font-bold">
                  Engine 04 - Statutory Decision Matrices
                </span>
                <h3 className="text-2xl font-bold text-cpcl-navy-dark tracking-tight">
                  GFR Rule 144(xi) &amp; Public Procurement (Make in India) Matrix
                </h3>
                <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                  Strict deterministic evaluation trees enforcing sovereign security directives and domestic content quotas.
                </p>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-2xl hidden sm:block">
                <Scale className="w-6 h-6" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Rule 144(xi) Land Border Tree */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#de2d26]" />
                  <h4 className="font-bold text-cpcl-navy-dark text-sm">
                    GFR Rule 144(xi) Land Border Decision Tree
                  </h4>
                </div>
                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3 bg-white rounded-xl border border-slate-200">
                    <span className="text-slate-500">Condition 1:</span> Does bidder / consortium / sub-contractor belong to a nation sharing a land border with India?
                    <div className="text-emerald-700 font-bold mt-1">&rarr; If NO: Compliant, proceed to technical evaluation.</div>
                    <div className="text-[#de2d26] font-bold mt-0.5">&rarr; If YES: Trigger mandatory scrutiny.</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-slate-200">
                    <span className="text-slate-500">Condition 2:</span> Is the bidder registered with the Competent Authority (DPIIT)?
                    <div className="text-emerald-700 font-bold mt-1">&rarr; If YES: Validate political clearance from MEA &amp; security from MHA.</div>
                    <div className="text-[#de2d26] font-bold mt-0.5">&rarr; If NO: IMMEDIATE DISQUALIFICATION under Rule 144(xi).</div>
                  </div>
                </div>
              </div>

              {/* Make in India (MII) Formula */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cpcl-saffron" />
                  <h4 className="font-bold text-cpcl-navy-dark text-sm">
                    Make in India (MII) Local Content Calculation
                  </h4>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200 font-mono text-xs space-y-2">
                  <div className="text-cpcl-navy font-bold">
                    Local Content % = [ (Total Value - Imported Content) / Total Value ] &times; 100
                  </div>
                  <div className="text-slate-600 text-[11px] font-sans pt-1">
                    Excludes customs duty, transportation, freight, and insurance from imported components.
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="font-medium text-slate-700">Class-I Local Supplier</span>
                    <Badge variant="class_i_mii" size="sm">&ge; 50% Local Content</Badge>
                  </div>
                  <div className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="font-medium text-slate-700">Class-II Local Supplier</span>
                    <Badge variant="msme" size="sm">20% to 50% Local Content</Badge>
                  </div>
                  <div className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="font-medium text-slate-700">Non-Local Supplier</span>
                    <Badge variant="flagged" size="sm">&lt; 20% (Ineligible)</Badge>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  <strong>Purchase Preference:</strong> Class-I suppliers within L1 + 20% margin are invited to match L1 price.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* ENGINE 05: CRYPTOGRAPHIC AUDIT SEAL & SHA-256 INTEGRITY */}
        {/* ------------------------------------------------------------- */}
        {(activeTab === 'all' || activeTab === 'audit') && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-subtle space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy font-bold">
                  Engine 05 - Tamper-Proof Cryptographic Trail
                </span>
                <h3 className="text-2xl font-bold text-cpcl-navy-dark tracking-tight">
                  SHA-256 Audit Integrity &amp; Immutable Logging
                </h3>
                <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                  Guarantees that no evaluation result, officer decision, or contractor submission can be repudiated or altered post-hoc.
                </p>
              </div>
              <div className="p-3 bg-purple-50 text-purple-700 rounded-2xl hidden sm:block">
                <Lock className="w-6 h-6" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
                <div className="font-mono text-xs font-bold text-cpcl-navy">Payload Hashing</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Every uploaded PDF generates a 256-bit hash upon upload. The hash is stamped in the audit ledger and cannot be swapped.
                </p>
                <div className="text-[10px] font-mono text-slate-400 truncate">
                  SHA-256: e3b0c44298fc1c149afbf4...
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
                <div className="font-mono text-xs font-bold text-cpcl-navy">Officer Non-Repudiation</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  All officer qualification orders, waiver notes, and rejection decrees require digital authentication recorded with timestamp and IP address.
                </p>
                <div className="text-[10px] font-mono text-slate-400">
                  Ledger: Immutable Append-Only
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
                <div className="font-mono text-xs font-bold text-cpcl-navy">SIH Judge Audit Mode</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  The Audit Trail page provides full visibility into chronological system events, rule executions, and decision logs for independent verification.
                </p>
                <div className="pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate('/officer/audit')}
                  >
                    View Live Audit Trail
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
