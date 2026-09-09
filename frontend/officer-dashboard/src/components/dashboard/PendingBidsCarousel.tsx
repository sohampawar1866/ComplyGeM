import React from 'react';
import {
  IndianRupee,
  Percent,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { CircularProgressBar } from '../magicui/CircularProgressBar';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { BidDetailItem } from './BidDetailSlideOver';
import { GenericCarousel } from '../common/GenericCarousel';

interface PendingBidsCarouselProps {
  bids: BidDetailItem[];
  onSelectBid: (bid: BidDetailItem) => void;
}

export const PendingBidsCarousel: React.FC<PendingBidsCarouselProps> = ({
  bids,
  onSelectBid,
}) => {
  const formatINR = (val: number) => {
    if (!val) return '₹0 Cr';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  return (
    <GenericCarousel
      items={bids}
      getItemKey={(bid) => bid.id}
      itemCountLabel="Bids in Deck"
      emptyMessage="No pending bid proposals match the selected risk filter."
      renderCard={(bid) => {
        const riskLevel = bid.risk_level || 'LOW';
        const score = bid.compliance_score || 85;

        const leftAccentBorder =
          riskLevel === 'HIGH'
            ? 'border-l-4 border-l-red-600'
            : riskLevel === 'MEDIUM'
            ? 'border-l-4 border-l-amber-500'
            : 'border-l-4 border-l-emerald-600';

        return (
          <div
            onClick={() => onSelectBid(bid)}
            className={`bg-white rounded-2xl border border-slate-200/90 p-5 shadow-subtle hover:shadow-card hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between h-full cursor-pointer ${leftAccentBorder}`}
          >
            {/* Card Header: Entity Name, GSTIN, Risk Badge & Compliance Gauge Anchor */}
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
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

                  <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg leading-tight mt-2 line-clamp-1">
                    {bid.company_name}
                  </h3>
                  <p className="font-mono text-xs text-slate-500 mt-0.5">
                    GSTIN: <span className="font-semibold text-slate-700">{bid.gstin || '33AAACA1234F1Z5'}</span>
                  </p>
                </div>

                {/* Visual Anchor: Circular Compliance Gauge Top-Right */}
                <div className="shrink-0 flex flex-col items-center">
                  <CircularProgressBar
                    value={score}
                    size={52}
                    strokeWidth={5}
                    riskLevel={riskLevel}
                  />
                  <span className="text-[9px] font-mono font-bold text-slate-500 mt-1 uppercase">
                    Gauge
                  </span>
                </div>
              </div>

              {/* Target Tender Details */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1">
                <p className="text-xs font-semibold text-slate-800 line-clamp-2 leading-snug">
                  {bid.tender_title || bid.tender_number}
                </p>
                <span className="text-[11px] font-mono font-medium text-amber-700 hover:underline block">
                  Ref: {bid.tender_number}
                </span>
              </div>

              {/* Icon Stat Row: Turnover & MII % */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="flex items-center gap-2 bg-slate-100/70 p-2 rounded-lg border border-slate-200/60">
                  <div className="p-1.5 bg-emerald-100 rounded-md text-emerald-700">
                    <IndianRupee className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="text-[9px] font-mono uppercase text-slate-500 block leading-none">
                      Turnover
                    </span>
                    <strong className="text-xs font-mono font-bold text-slate-900 leading-tight">
                      {formatINR(bid.annual_turnover)}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-slate-100/70 p-2 rounded-lg border border-slate-200/60">
                  <div className="p-1.5 bg-amber-100 rounded-md text-amber-700">
                    <Percent className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="text-[9px] font-mono uppercase text-slate-500 block leading-none">
                      MII Content
                    </span>
                    <strong className="text-xs font-mono font-bold text-amber-800 leading-tight">
                      {bid.make_in_india_pct}%
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Pinned Bottom CTA Button */}
            <div className="pt-4 mt-4 border-t border-slate-100">
              <Button
                size="sm"
                variant="primary"
                className="w-full justify-center bg-[#001428] hover:bg-slate-800 text-white font-bold text-xs rounded-xl h-9"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectBid(bid);
                }}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Inspect Dossier
              </Button>
            </div>
          </div>
        );
      }}
    />
  );
};
