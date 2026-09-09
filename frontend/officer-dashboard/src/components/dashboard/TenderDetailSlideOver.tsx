import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  FileSpreadsheet,
  Building2,
  IndianRupee,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  FileCheck,
  Users,
  Percent,
  Clock,
} from 'lucide-react';
import { Tender, Bid } from '../../api/types';
import { apiClient } from '../../api/client';
import { formatINR } from '../../lib/utils';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

interface TenderDetailSlideOverProps {
  tender: Tender | null;
  isOpen: boolean;
  onClose: () => void;
  onRequestCloseTender: (tender: Tender) => void;
}

export const TenderDetailSlideOver: React.FC<TenderDetailSlideOverProps> = ({
  tender,
  isOpen,
  onClose,
  onRequestCloseTender,
}) => {
  const navigate = useNavigate();
  const [bids, setBids] = useState<Bid[]>([]);
  const [loadingBids, setLoadingBids] = useState<boolean>(false);

  // Close on Escape key press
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

  // Fetch bids associated with this tender
  useEffect(() => {
    if (tender && isOpen) {
      const fetchBids = async () => {
        setLoadingBids(true);
        try {
          const list = await apiClient.getBidsByTender(tender.id);
          setBids(list);
        } catch (err) {
          console.error('Failed to load bids for tender', err);
          setBids([]);
        } finally {
          setLoadingBids(false);
        }
      };
      fetchBids();
    }
  }, [tender, isOpen]);

  if (!isOpen || !tender) return null;

  const isActive = tender.status === 'OPEN';
  const formattedClosing = tender.closing_date
    ? new Date(tender.closing_date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Not Specified';

  const formattedPublished = tender.published_at
    ? new Date(tender.published_at).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Not Specified';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
        onClick={onClose}
      />

      {/* Slide-over panel container */}
      <div className="relative w-full max-w-2xl bg-white h-full shadow-2xl z-10 flex flex-col transform transition-transform duration-300 ease-in-out border-l border-slate-200">
        {/* Header */}
        <div className="p-6 bg-[#001428] text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/30 text-amber-400">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-semibold block">
                Tender Dossier &amp; Lifecycle Management
              </span>
              <h2 className="font-mono text-sm font-bold text-slate-200">
                {tender.tender_number}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors focus:outline-none cursor-pointer"
            title="Close Panel (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
          {/* Status & Package Title */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/90 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant={isActive ? 'compliant' : 'under_review'} size="sm" dot>
                {isActive ? 'Active Tender' : 'Closed Tender'}
              </Badge>
              <span className="text-xs font-mono text-slate-500">
                Published: {formattedPublished}
              </span>
            </div>

            <h3 className="font-display text-xl font-bold text-slate-900 leading-snug">
              {tender.title}
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {tender.description || 'No detailed scope description provided.'}
            </p>

            <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
              <span>Category: <strong className="text-slate-800">{tender.category}</strong></span>
              <span>Unit: <strong className="text-slate-800">{tender.refinery_unit}</strong></span>
            </div>
          </div>

          {/* Key Tender Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
                Estimated Value
              </span>
              <span className="font-mono text-xs font-bold text-emerald-700">
                {formatINR(tender.estimated_value)}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
                Closing Date
              </span>
              <span className="font-mono text-xs font-bold text-slate-900">
                {formattedClosing}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
                Min Turnover
              </span>
              <span className="font-mono text-xs font-bold text-slate-900">
                {formatINR(tender.min_turnover || 20000000)}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-mono text-slate-400 uppercase block mb-1">
                Min MII Local %
              </span>
              <span className="font-mono text-xs font-bold text-amber-700">
                {tender.min_make_in_india_pct || 50}%
              </span>
            </div>
          </div>

          {/* Mandatory Eligibility & Compliance Rules */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-slate-900 flex items-center justify-between">
              <span>Mandatory Eligibility &amp; Compliance Rules</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <span className="text-slate-600">MSE Purchase Preference</span>
                <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {tender.mse_preference !== false ? 'APPLICABLE' : 'N/A'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <span className="text-slate-600">Rule 144(xi) Land Border</span>
                <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {tender.land_border_compliance !== false ? 'MANDATORY' : 'EXEMPT'}
                </span>
              </div>
            </div>
          </div>

          {/* Required Documents List */}
          {tender.required_documents && tender.required_documents.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-display text-sm font-bold text-slate-900">
                Required Bid Documents ({tender.required_documents.length})
              </h4>
              <div className="space-y-2">
                {tender.required_documents.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200 bg-white flex items-start gap-2 text-xs text-slate-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{doc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submitted Bid Proposals Received */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-600" />
                <span>Submitted Proposals Received ({bids.length})</span>
              </h4>
              <button
                onClick={() => {
                  onClose();
                  navigate(`/tenders/${tender.id}/bids`);
                }}
                className="text-xs font-semibold text-[#001428] hover:underline flex items-center gap-1"
              >
                <span>View Full List</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {loadingBids ? (
              <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-400 animate-pulse">
                Loading proposals...
              </div>
            ) : bids.length === 0 ? (
              <div className="p-5 bg-slate-50 rounded-xl text-center text-xs text-slate-500 border border-slate-200">
                No contractor bid proposals have been submitted for this tender yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {bids.map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs transition-colors"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{b.company_name}</div>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        GSTIN: {b.gstin || 'N/A'} &bull; MII: {b.make_in_india_pct}%
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Badge
                        variant={
                          b.risk_level === 'HIGH'
                            ? 'discrepancy'
                            : b.risk_level === 'MEDIUM'
                            ? 'flagged'
                            : 'compliant'
                        }
                        size="sm"
                      >
                        Score {b.compliance_score || 85}
                      </Badge>

                      <Button
                        size="sm"
                        variant="outline"
                        className="text-[11px] h-7 px-2.5 font-semibold"
                        onClick={() => {
                          onClose();
                          navigate(`/review/${b.id}`);
                        }}
                      >
                        Inspect
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>

          <div className="flex items-center gap-2">
            {isActive && (
              <button
                type="button"
                onClick={() => onRequestCloseTender(tender)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-sm cursor-pointer"
              >
                Close Tender
              </button>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                navigate(`/tenders/${tender.id}/bids`);
              }}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Manage Bids Page
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
