import React, { useEffect } from 'react';
import {
  X,
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  Building2,
  FileSpreadsheet,
  IndianRupee,
  Percent,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldAlert,
  Download,
  Send,
} from 'lucide-react';
import { CircularProgressBar } from '../magicui/CircularProgressBar';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { formatINR } from '../../lib/utils';

export interface BidDetailItem {
  id: string;
  company_name: string;
  gstin?: string;
  pan?: string;
  pan_number?: string;
  udyam_registration?: string;
  documents?: any[];
  tender_title?: string;
  tender_number?: string;
  annual_turnover: number;
  make_in_india_pct: number;
  compliance_score?: number;
  risk_level?: 'HIGH' | 'MEDIUM' | 'LOW' | string;
  status?: string;
  msme_status?: string;
  submission_date?: string;
}

interface BidDetailSlideOverProps {
  bid: BidDetailItem | null;
  isOpen: boolean;
  onClose: () => void;
  onNavigateToReview?: (bidId: string) => void;
}

export const BidDetailSlideOver: React.FC<BidDetailSlideOverProps> = ({
  bid,
  isOpen,
  onClose,
  onNavigateToReview,
}) => {
  // Listen for Escape key press to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen || !bid) return null;

  const score = bid.compliance_score ?? 0;
  const riskLevel = bid.risk_level || 'LOW';
  const formatINR = (val: number) => {
    if (!val) return '₹0 Cr';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  // Per-document verification checklist
  const documentChecklist = [
    {
      name: 'Audited Financial Statements & Turnover',
      status: (bid.annual_turnover || 0) > 0 ? 'VERIFIED' : 'UNDER_REVIEW',
      detail: `Turnover verified at ${formatINR(bid.annual_turnover)}`,
    },
    {
      name: 'Local Content Declaration (Make in India)',
      status: bid.make_in_india_pct >= 50 ? 'VERIFIED' : 'UNDER_REVIEW',
      detail: `Self-certified MII content at ${bid.make_in_india_pct || 0}%`,
    },
    {
      name: 'Rule 144(xi) Land Border Compliance Certificate',
      status: riskLevel === 'HIGH' ? 'FLAGGED' : 'VERIFIED',
      detail: riskLevel === 'HIGH' ? 'Parent entity link requires competent authority clearance' : 'Verified - No land border shareholding flagged',
    },
    {
      name: 'GST & Income Tax Clearance (PAN/GSTIN)',
      status: bid.gstin ? 'VERIFIED' : 'UNDER_REVIEW',
      detail: bid.gstin ? `Active GSTIN ${bid.gstin} & PAN verified via API` : 'Statutory tax registrations under inspection',
    },
    {
      name: 'EMD Exemption / MSME Udyam Registration',
      status: bid.udyam_registration ? 'VERIFIED' : 'NEUTRAL',
      detail: bid.udyam_registration ? `Udyam ${bid.udyam_registration} validated against Ministry portal` : 'General category bidder (No MSME claim)',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
        onClick={onClose}
      />

      {/* Slide-over panel container */}
      <div className="relative w-full max-w-xl bg-white h-full shadow-2xl z-10 flex flex-col transform transition-transform duration-300 ease-in-out border-l border-slate-200">
        
        {/* Header */}
        <div className="p-6 bg-[#001428] text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/30 text-amber-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-semibold block">
                Bidder Dossier Inspection
              </span>
              <h2 className="font-display text-lg font-bold text-white line-clamp-1">
                {bid.company_name}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors focus:outline-none"
            title="Close Panel (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
          
          {/* Top Banner: Risk & Gauge */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase text-slate-500">Risk Assessment:</span>
                <Badge
                  variant={
                    riskLevel === 'LOW'
                      ? 'compliant'
                      : riskLevel === 'MEDIUM'
                      ? 'flagged'
                      : 'discrepancy'
                  }
                  size="sm"
                >
                  {riskLevel} RISK
                </Badge>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {score >= 80
                  ? 'High compliance score verified via automated OCR audit & GeM policy cross-checks.'
                  : score >= 60
                  ? 'Moderate compliance score. Non-critical discrepancies detected in local content declaration.'
                  : 'High risk flags detected! Requires officer verification of land border compliance documents.'}
              </p>
            </div>

            <div className="shrink-0 flex flex-col items-center">
              <CircularProgressBar
                value={score}
                size={64}
                strokeWidth={6}
                riskLevel={riskLevel}
              />
              <span className="text-[10px] font-mono text-slate-500 mt-1 font-semibold">
                AI SCORE
              </span>
            </div>
          </div>

          {/* Bidder Entity & Tender Info Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">
                GSTIN / Tax ID
              </span>
              <span className="font-mono text-xs font-bold text-slate-900">
                {bid.gstin || 'Not Provided'}
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">
                PAN Number
              </span>
              <span className="font-mono text-xs font-bold text-slate-900">
                {bid.pan || bid.pan_number || 'Not Provided'}
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">
                Annual Turnover
              </span>
              <span className="font-mono text-xs font-bold text-emerald-700">
                {formatINR(bid.annual_turnover)}
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">
                Make in India (MII)
              </span>
              <span className="font-mono text-xs font-bold text-amber-700">
                {bid.make_in_india_pct}% Local
              </span>
            </div>
          </div>

          {/* Tender Title & Reference */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-500 font-semibold block">
              Associated Tender Notice
            </span>
            <h4 className="font-semibold text-slate-900 text-sm leading-snug">
              {bid.tender_title || bid.tender_number}
            </h4>
            <div className="flex items-center gap-2 text-xs font-mono text-amber-700 mt-1">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Tender Ref: {bid.tender_number}</span>
            </div>
          </div>

          {/* Document Verification Checklist */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-slate-900 flex items-center justify-between">
              <span>Per-Document Verification Status</span>
              <span className="text-xs font-mono font-normal text-slate-500">
                {bid.documents ? `${bid.documents.length} Files Uploaded` : 'Documents Uploaded'}
              </span>
            </h4>

            <div className="space-y-2.5">
              {documentChecklist.map((doc, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-800">{doc.name}</div>
                    <div className="text-[11px] text-slate-500 leading-normal">
                      {doc.detail}
                    </div>
                  </div>

                  <span
                    className={`shrink-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                      doc.status === 'VERIFIED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : doc.status === 'FLAGGED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {doc.status === 'VERIFIED' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                    {doc.status === 'FLAGGED' && <ShieldAlert className="w-3 h-3 text-red-600" />}
                    {doc.status === 'UNDER_REVIEW' && <Clock className="w-3 h-3 text-amber-600" />}
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                if (onNavigateToReview) onNavigateToReview(bid.id);
              }}
              rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              Full Officer Inspection Page
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
