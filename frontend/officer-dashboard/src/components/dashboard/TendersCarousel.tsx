import React from 'react';
import { IndianRupee, Users, Calendar, ArrowRight, FileSpreadsheet } from 'lucide-react';
import { Tender } from '../../api/types';
import { formatINR } from '../../lib/utils';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { GenericCarousel } from '../common/GenericCarousel';

interface TendersCarouselProps {
  tenders: Tender[];
  onSelectTender: (tender: Tender) => void;
  onRequestCloseTender: (tender: Tender) => void;
  closingId?: string | null;
}

export const TendersCarousel: React.FC<TendersCarouselProps> = ({
  tenders,
  onSelectTender,
  onRequestCloseTender,
  closingId,
}) => {
  return (
    <GenericCarousel
      items={tenders}
      getItemKey={(tender) => tender.id}
      itemCountLabel="Tenders in Deck"
      layoutMode="grid-2x2"
      emptyMessage={
        <div className="py-6 flex flex-col items-center justify-center">
          <FileSpreadsheet className="w-8 h-8 text-slate-300 mb-2" />
          <span className="font-semibold text-slate-700">No matching tenders found</span>
          <span className="text-slate-400 text-xs mt-0.5">Try adjusting your search criteria or status filter.</span>
        </div>
      }
      renderCard={(tender) => {
        const isOpen = tender.status === 'OPEN';
        const isClosing = closingId === tender.id;

        const leftAccentBorder = isOpen
          ? 'border-l-4 border-l-[#001428]'
          : 'border-l-4 border-l-slate-300';

        const formattedClosingDate = tender.closing_date
          ? new Date(tender.closing_date).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : 'TBD';

        return (
          <div
            onClick={() => onSelectTender(tender)}
            className={`bg-white rounded-2xl border border-slate-200/90 p-5 shadow-subtle hover:shadow-card hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between cursor-pointer ${leftAccentBorder}`}
          >
            {/* Card Header & Title */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                {/* Top-Left: Tender Reference Badge */}
                <span className="font-mono text-xs font-bold text-[#001428] bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200/80">
                  {tender.tender_number}
                </span>

                {/* Top-Right: Status Badge */}
                <Badge
                  variant={isOpen ? 'compliant' : 'under_review'}
                  size="sm"
                  dot
                >
                  {isOpen ? 'Active' : 'Closed'}
                </Badge>
              </div>

              {/* Package Title */}
              <div>
                <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg leading-snug line-clamp-2">
                  {tender.title}
                </h3>
                {/* Category Breadcrumb Caption */}
                <p className="text-xs text-slate-500 font-medium mt-1 line-clamp-1">
                  {tender.category} &bull; <span className="text-slate-600 font-mono text-[11px]">{tender.refinery_unit || 'Procurement Directorate'}</span>
                </p>
              </div>

              {/* Icon Stat Row */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                {/* Estimated Value */}
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70 flex flex-col justify-center">
                  <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-400 font-semibold mb-0.5">
                    <IndianRupee className="w-3 h-3 text-emerald-600" />
                    <span>Est. Value</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-900 line-clamp-1">
                    {formatINR(tender.estimated_value)}
                  </span>
                </div>

                {/* Proposals Count */}
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70 flex flex-col justify-center">
                  <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-400 font-semibold mb-0.5">
                    <Users className="w-3 h-3 text-sky-600" />
                    <span>Proposals</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="inline-flex items-center justify-center font-mono text-[11px] font-bold px-2 py-0.2 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      {tender.total_bids || 0}
                    </span>
                  </div>
                </div>

                {/* Closing Date */}
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70 flex flex-col justify-center">
                  <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-400 font-semibold mb-0.5">
                    <Calendar className="w-3 h-3 text-amber-600" />
                    <span>Closing</span>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-slate-700 line-clamp-1">
                    {formattedClosingDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Actions Row */}
            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              {/* Primary Action Button */}
              <Button
                size="sm"
                variant="primary"
                className="justify-center bg-[#001428] hover:bg-slate-800 text-white font-bold text-xs rounded-xl h-9 px-4"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTender(tender);
                }}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                View Bids
              </Button>

              {/* Secondary Close Action (Only for Active Tenders) */}
              {isOpen && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRequestCloseTender(tender);
                  }}
                  disabled={isClosing}
                  className="text-xs font-semibold text-red-600 hover:text-red-800 hover:underline disabled:opacity-50 transition-colors cursor-pointer px-2 py-1"
                >
                  {isClosing ? 'Closing...' : 'Close Tender'}
                </button>
              )}
            </div>
          </div>
        );
      }}
    />
  );
};
