import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { Tender } from '../api/types';
import { Button } from '../components/common/Button';
import { TendersCarousel } from '../components/dashboard/TendersCarousel';
import { TenderDetailSlideOver } from '../components/dashboard/TenderDetailSlideOver';
import { Plus, RotateCcw, Search, AlertCircle } from 'lucide-react';

type StatusFilter = 'ALL' | 'OPEN' | 'CLOSED';

export const TenderManagement: React.FC = () => {
  const navigate = useNavigate();
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [filter, setFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [closingId, setClosingId] = useState<string | null>(null);
  const [confirmClose, setConfirmClose] = useState<Tender | null>(null);

  // Detail slide-over drawer state
  const [selectedTenderForDetail, setSelectedTenderForDetail] = useState<Tender | null>(null);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState<boolean>(false);

  const loadTenders = async () => {
    setIsLoading(true);
    try {
      const t = await apiClient.getTenders();
      setTenders(t);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTenders();
  }, []);

  const filtered = tenders.filter((t) => {
    const matchesFilter =
      filter === 'ALL'
        ? true
        : filter === 'OPEN'
        ? t.status === 'OPEN'
        : t.status !== 'OPEN';

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.tender_number.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      (t.refinery_unit && t.refinery_unit.toLowerCase().includes(q));

    return matchesFilter && matchesSearch;
  });

  const handleClose = async (tender: Tender) => {
    setConfirmClose(null);
    setClosingId(tender.id);
    try {
      await apiClient.closeTender(tender.id);
      setTenders((prev) =>
        prev.map((t) => (t.id === tender.id ? { ...t, status: 'CLOSED' } : t))
      );
      if (selectedTenderForDetail?.id === tender.id) {
        setSelectedTenderForDetail((prev) => (prev ? { ...prev, status: 'CLOSED' } : null));
      }
    } finally {
      setClosingId(null);
    }
  };

  const totalActive = tenders.filter((t) => t.status === 'OPEN').length;
  const totalClosed = tenders.filter((t) => t.status !== 'OPEN').length;
  const totalBids = tenders.reduce((acc, t) => acc + (t.total_bids || 0), 0);

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200 py-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-1">
              Procurement Management
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-cpcl-navy">
              Tender Management
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Live tracking, proposal review, and lifecycle status for CPCL refinery tenders.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadTenders}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/create-tender')}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Create New Tender
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 space-y-6">

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Filter Tabs */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-full w-fit">
            {(['ALL', 'OPEN', 'CLOSED'] as StatusFilter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold font-mono tracking-wider transition-all cursor-pointer ${
                  filter === f
                    ? 'bg-cpcl-navy text-white shadow-sm'
                    : 'text-slate-600 hover:text-cpcl-navy'
                }`}
              >
                {f === 'ALL'
                  ? `All (${tenders.length})`
                  : f === 'OPEN'
                  ? `Active (${totalActive})`
                  : `Closed (${totalClosed})`}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by ref, title, category..."
              className="w-full bg-white border border-slate-200 rounded-full pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cpcl-navy/20"
            />
          </div>
        </div>

        {/* Swipeable Mini-Card Carousel Section */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div key={i} className="h-56 rounded-2xl bg-white border border-slate-200 animate-pulse p-6" />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card border-t-4 border-t-[#001428]">
            <TendersCarousel
              tenders={filtered}
              closingId={closingId}
              onSelectTender={(tender) => {
                setSelectedTenderForDetail(tender);
                setIsSlideOverOpen(true);
              }}
              onRequestCloseTender={(tender) => setConfirmClose(tender)}
            />
          </div>
        )}
      </div>

      {/* Tender Detail Slide-Over Drawer */}
      <TenderDetailSlideOver
        tender={selectedTenderForDetail}
        isOpen={isSlideOverOpen}
        onClose={() => setIsSlideOverOpen(false)}
        onRequestCloseTender={(tender) => setConfirmClose(tender)}
      />

      {/* Confirmation Modal for Closing Tender */}
      {confirmClose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs px-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95">
            <AlertCircle className="w-8 h-8 text-amber-500 mb-4" />
            <h3 className="text-lg font-extrabold text-cpcl-navy mb-2">Close this tender?</h3>
            <p className="text-sm text-slate-700 font-medium mb-1">
              <strong>{confirmClose.title}</strong>
            </p>
            <p className="text-xs text-slate-500 font-mono mb-4">
              Ref: {confirmClose.tender_number}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed mb-6 bg-amber-50 p-3 rounded-xl border border-amber-200">
              Closing the tender will prevent contractors from submitting new bid proposals. This action is final and logged to the supervisory audit trail.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmClose(null)}
                className="flex-1 py-2.5 rounded-full border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleClose(confirmClose)}
                className="flex-1 py-2.5 rounded-full bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer shadow-sm"
              >
                Yes, Close Tender
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
