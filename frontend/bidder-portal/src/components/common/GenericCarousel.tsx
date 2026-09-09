import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface GenericCarouselProps<T> {
  items: T[];
  renderCard: (item: T, index: number) => React.ReactNode;
  getItemKey: (item: T, index: number) => string;
  emptyMessage?: React.ReactNode;
  itemCountLabel?: string;
  layoutMode?: 'grid-2x2' | 'row';
}

export function GenericCarousel<T>({
  items,
  renderCard,
  getItemKey,
  emptyMessage = 'No items found matching the selected filter.',
  itemCountLabel = 'Items in Deck',
  layoutMode = 'row',
}: GenericCarouselProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [currentCardsPerPage, setCurrentCardsPerPage] = useState<number>(2);

  useEffect(() => {
    const updatePages = () => {
      if (!containerRef.current) return;
      const width = window.innerWidth;

      if (layoutMode === 'grid-2x2') {
        const perPage = width >= 1024 ? 4 : 1;
        setCurrentCardsPerPage(perPage);
        const pages = Math.ceil(items.length / perPage);
        setTotalPages(pages || 1);
      } else {
        const perPage = width >= 640 ? 2 : 1;
        setCurrentCardsPerPage(perPage);
        const pages = Math.ceil(items.length / perPage);
        setTotalPages(pages || 1);
      }
    };

    updatePages();
    window.addEventListener('resize', updatePages);
    return () => window.removeEventListener('resize', updatePages);
  }, [items, layoutMode]);

  // Reset active page index if items count changes and current index is out of bounds
  useEffect(() => {
    if (activePageIndex >= totalPages && totalPages > 0) {
      setActivePageIndex(totalPages - 1);
    }
  }, [items, totalPages, activePageIndex]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollLeft, clientWidth } = containerRef.current;
    if (clientWidth === 0) return;
    const index = Math.round(scrollLeft / clientWidth);
    setActivePageIndex(index);
  };

  const scrollToPage = (pageIdx: number) => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const targetLeft = pageIdx * container.clientWidth;
    container.scrollTo({
      left: targetLeft,
      behavior: 'smooth',
    });
  };

  if (!items || items.length === 0) {
    return (
      <div className="p-10 text-center bg-white rounded-3xl border border-hairline text-slate-500 text-xs font-medium">
        {emptyMessage}
      </div>
    );
  }

  // Group items into page chunks if in grid-2x2 mode
  const pageChunks: T[][] = [];
  if (layoutMode === 'grid-2x2') {
    const perPage = currentCardsPerPage;
    for (let i = 0; i < items.length; i += perPage) {
      pageChunks.push(items.slice(i, i + perPage));
    }
  }

  return (
    <div className="space-y-4 relative group/carousel">
      {/* Top Carousel Nav Controls & Counter Header */}
      <div className="flex items-center justify-between px-1 mb-1">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
          <span className="font-bold text-navy">{items.length}</span> {itemCountLabel} &bull; Showing {currentCardsPerPage} Cards per View
        </div>

        <div className="flex items-center gap-2">
          {/* Arrow Left */}
          <button
            type="button"
            onClick={() => scrollToPage(Math.max(0, activePageIndex - 1))}
            disabled={activePageIndex === 0}
            className="w-8 h-8 rounded-full bg-navy text-white hover:bg-navy-deep disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-sm cursor-pointer"
            title="Previous Cards"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Page Indicator Pill */}
          <span className="text-[11px] font-mono font-semibold text-slate-600 px-2.5 py-1 bg-slate-100 rounded-full border border-slate-200">
            {activePageIndex + 1} / {totalPages}
          </span>

          {/* Arrow Right */}
          <button
            type="button"
            onClick={() => scrollToPage(Math.min(totalPages - 1, activePageIndex + 1))}
            disabled={activePageIndex >= totalPages - 1}
            className="w-8 h-8 rounded-full bg-navy text-white hover:bg-navy-deep disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-sm cursor-pointer"
            title="Next Cards"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Swipeable Snap Container */}
      {layoutMode === 'grid-2x2' ? (
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none scroll-smooth rounded-2xl"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {pageChunks.map((chunk, pageIdx) => (
            <div
              key={pageIdx}
              className="snap-start shrink-0 w-full min-w-full grid grid-cols-1 lg:grid-cols-2 gap-6 py-1 px-0.5 items-stretch"
              style={{ scrollSnapAlign: 'start', scrollSnapStop: 'always' }}
            >
              {chunk.map((item, itemIdx) => (
                <div key={getItemKey(item, pageIdx * currentCardsPerPage + itemIdx)} className="h-full flex flex-col">
                  {renderCard(item, pageIdx * currentCardsPerPage + itemIdx)}
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory gap-5 py-2 px-0.5 scrollbar-none scroll-smooth rounded-2xl items-stretch"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {items.map((item, index) => (
            <div
              key={getItemKey(item, index)}
              className="snap-start shrink-0 w-full sm:w-[calc(50%-10px)] lg:w-[calc(50%-10px)] flex flex-col"
              style={{ scrollSnapAlign: 'start', scrollSnapStop: 'always' }}
            >
              {renderCard(item, index)}
            </div>
          ))}
        </div>
      )}

      {/* Bottom Pagination Dots */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => scrollToPage(idx)}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                activePageIndex === idx
                  ? 'bg-navy w-6'
                  : 'bg-slate-300 hover:bg-slate-400 w-2.5'
              }`}
              title={`Go to slide page ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
