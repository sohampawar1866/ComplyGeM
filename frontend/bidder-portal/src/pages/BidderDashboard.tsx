import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiClient } from '../api/client'
import { Bid } from '../api/types'

interface DashboardStats {
  totalSubmitted: number
  shortlisted: number
  rejected: number
}

const statusLabel: Record<string, { label: string; color: string }> = {
  SUBMITTED: { label: 'Submitted', color: 'bg-blue-100 text-blue-700' },
  UNDER_REVIEW: { label: 'Under Review', color: 'bg-amber-100 text-amber-700' },
  QUALIFIED: { label: 'Shortlisted', color: 'bg-emerald-100 text-emerald-700' },
  DISQUALIFIED: { label: 'Not Selected', color: 'bg-slate-100 text-slate-500' },
}

export const BidderDashboard: React.FC = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentBids, setRecentBids] = useState<Bid[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [s, bids] = await Promise.all([
          apiClient.getBidderDashboardStats(),
          apiClient.getMyBids(),
        ])
        setStats(s)
        setRecentBids(bids.slice(0, 4))
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const displayName = user?.company_name || user?.name || 'Vendor'

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#f7f9fb] px-4 py-10">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Welcome header */}
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-1">Your Dashboard</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy tracking-tight">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-slate-500 mt-1">Here's an overview of your tender applications.</p>
        </div>

        {/* Stats cards */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="rounded-3xl border border-slate-200 bg-white p-6 animate-pulse h-28" />
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-3xl font-extrabold text-cpcl-navy tracking-tight">{stats.totalSubmitted}</p>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Applications Submitted</p>
              </div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-3xl font-extrabold text-emerald-600 tracking-tight">{stats.shortlisted}</p>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Shortlisted</p>
              </div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-slate-500" />
              </div>
              <div>
                <p className="text-3xl font-extrabold text-slate-600 tracking-tight">{stats.rejected}</p>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Not Selected</p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Recent Applications */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-extrabold text-cpcl-navy tracking-tight">Recent Applications</h2>
            <Link to="/my-bids" className="text-xs font-mono text-cpcl-navy hover:underline font-semibold">
              View All
            </Link>
          </div>

          {recentBids.length === 0 ? (
            <div className="text-center py-10">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">You haven't submitted any applications yet.</p>
              <Link
                to="/tenders"
                className="mt-4 inline-block bg-cpcl-navy text-white text-xs font-semibold py-2.5 px-6 rounded-full hover:opacity-90 transition-opacity"
              >
                Browse Tenders
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentBids.map(bid => {
                const st = statusLabel[bid.status] || { label: bid.status, color: 'bg-slate-100 text-slate-500' }
                return (
                  <div key={bid.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-slate-200 transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 truncate">{bid.tender_title || 'Tender Application'}</p>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">{bid.tender_number}</p>
                    </div>
                    <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${st.color}`}>
                        {st.label}
                      </span>
                      <Link to={`/bids/${bid.id}`} className="text-xs text-cpcl-navy font-semibold hover:underline">
                        Track
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Browse Tenders CTA */}
        <div className="rounded-3xl border border-slate-200 bg-cpcl-navy p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-cpcl-saffron" />
              <span className="text-xs font-mono text-cpcl-saffron uppercase tracking-widest">Open Opportunities</span>
            </div>
            <h2 className="text-lg font-extrabold text-white tracking-tight">Browse Active Tenders</h2>
            <p className="text-sm text-slate-300 mt-1">New procurement opportunities from CPCL Manali Refinery.</p>
          </div>
          <Link
            to="/tenders"
            className="flex-shrink-0 bg-white text-cpcl-navy text-sm font-bold py-3 px-7 rounded-full hover:bg-slate-100 transition-colors"
          >
            View Tenders
          </Link>
        </div>

      </div>
    </div>
  )
}
