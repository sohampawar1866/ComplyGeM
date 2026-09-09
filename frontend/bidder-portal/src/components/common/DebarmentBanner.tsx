import React from 'react'
import { AlertOctagon, ShieldAlert, FileText, ArrowRight, ExternalLink } from 'lucide-react'
import { useDebarment } from '../../context/DebarmentContext'

export const DebarmentBanner: React.FC = () => {
  const { isDebarred, debarmentRecord } = useDebarment()

  if (!isDebarred || !debarmentRecord) return null

  const formattedUntil = new Date(debarmentRecord.effectiveUntil).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="bg-[#800b08] text-white border-b-2 border-red-500 shadow-xl relative overflow-hidden animate-fade-in">
      {/* Animated Subtle Pulse Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-red-600/20 via-transparent to-red-600/20 pointer-events-none animate-pulse" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 relative z-10">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-red-200 shrink-0 mt-0.5 sm:mt-0">
            <ShieldAlert className="w-5 h-5 text-red-300" />
          </div>

          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-red-950 text-red-200 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-red-800 tracking-wider">
                DEBARRED UNDER GFR 151
              </span>
              <span className="text-xs font-bold tracking-tight text-white">
                Restriction Code: {debarmentRecord.debarmentCode}
              </span>
            </div>

            <p className="text-xs text-red-100 font-medium">
              <span className="font-semibold text-white">{debarmentRecord.vendorName}</span> ({debarmentRecord.vendorGstin}) is restricted from participating in public procurement tenders until{' '}
              <span className="font-bold underline decoration-red-400 decoration-2">{formattedUntil}</span>.
            </p>

            <p className="text-[11px] text-red-200 font-mono italic">
              Citation: {debarmentRecord.gfrRuleCitation}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center pt-1 sm:pt-0">
          <a
            href={debarmentRecord.decreeDocumentUrl || '#'}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-1.5 bg-white text-[#800b08] hover:bg-red-50 text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Official Decree Order</span>
            <ExternalLink className="w-3 h-3 ml-0.5" />
          </a>
        </div>
      </div>
    </div>
  )
}
