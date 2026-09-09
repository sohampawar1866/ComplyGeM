import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, CheckCircle, Clock, TrendingUp, ShieldCheck, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../api/client';
import { Bid } from '../api/types';
import { NumberTicker } from '../components/magicui/NumberTicker';
import { CircularProgressBar } from '../components/magicui/CircularProgressBar';

interface DashboardStats {
  totalSubmitted: number;
  shortlisted: number;
  rejected: number;
}

const statusLabel: Record<string, { label: string; color: string }> = {
  SUBMITTED: { label: 'Submitted', color: 'bg-blue-100 text-blue-700' },
  UNDER_REVIEW: { label: 'Under Review', color: 'bg-amber-100 text-amber-700' },
  QUALIFIED: { label: 'Shortlisted', color: 'bg-emerald-100 text-emerald-700' },
  DISQUALIFIED: { label: 'Not Selected', color: 'bg-slate-100 text-slate-500' },
};

export const BidderDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [allBids, setAllBids] = useState<Bid[]>([]);
  const [recentBids, setRecentBids] = useState<Bid[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, bids] = await Promise.all([
          apiClient.getBidderDashboardStats(),
          apiClient.getMyBids(),
        ]);
        setStats(s);
        setAllBids(bids);
        setRecentBids(bids.slice(0, 4));
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const displayName = user?.company_name || user?.name || 'Bidder Entity';

  // Dynamic calculations from real bids
  const evaluatedBids = allBids.filter((b) => (b.compliance_score || 0) > 0);
  const overallScore = evaluatedBids.length > 0
    ? Math.round(evaluatedBids.reduce((sum, b) => sum + (b.compliance_score || 0), 0) / evaluatedBids.length)
    : 0;
  const riskLevel = evaluatedBids.length === 0 ? 'Pending' : overallScore >= 75 ? 'Low' : overallScore >= 50 ? 'Medium' : 'High';

  const hasUdyam = Boolean((user as any)?.udyam_registration || allBids.some((b) => b.udyam_registration));

  const confidenceChips = [
    { label: user?.pan_number ? `PAN (${user.pan_number})` : 'PAN Card', confidence: user?.pan_number ? 100 : 0, status: user?.pan_number ? 'Verified' : 'Pending' },
    { label: user?.gstin ? `GSTIN (${user.gstin})` : 'GSTIN Registration', confidence: user?.gstin ? 100 : 0, status: user?.gstin ? 'Verified' : 'Pending' },
    { label: 'MSME / Udyam', confidence: hasUdyam ? 100 : 0, status: hasUdyam ? 'Active' : 'Unregistered' },
    { label: 'Email Verified', confidence: user?.is_verified ? 100 : 0, status: user?.is_verified ? 'Verified' : 'Unverified' },
    { label: 'GFR Rule 144(xi)', confidence: 100, status: 'Self-Certified' },
  ];

  const docCounts: Record<string, number> = {};
  allBids.forEach((b) => (b.documents || []).forEach((d) => {
    docCounts[d.doc_type] = (docCounts[d.doc_type] || 0) + 1;
  }));

  const vaultTiles = Object.keys(docCounts).length > 0
    ? Object.entries(docCounts).slice(0, 4).map(([title, reuseCount]) => ({
        title,
        status: 'Active',
        reuseCount,
        isWarning: false,
      }))
    : [
        { title: 'PAN Card', status: user?.pan_number ? 'Available' : 'Pending', reuseCount: 0, isWarning: !user?.pan_number },
        { title: 'GST Certificate', status: user?.gstin ? 'Available' : 'Pending', reuseCount: 0, isWarning: !user?.gstin },
        { title: 'Udyam Certificate', status: hasUdyam ? 'Available' : 'Pending', reuseCount: 0, isWarning: false },
        { title: 'Audited Financials', status: 'Pending', reuseCount: 0, isWarning: false },
      ];

  const totalSubmitted = stats?.totalSubmitted ?? allBids.length;
  const totalShortlisted = stats?.shortlisted ?? allBids.filter((b) => b.status === 'QUALIFIED' || b.status === 'SHORTLISTED').length;
  const totalUnderReview = allBids.filter((b) => b.status === 'UNDER_REVIEW' || b.status === 'SUBMITTED' || b.status === 'FLAGGED').length;
  const totalRejected = stats?.rejected ?? allBids.filter((b) => b.status === 'DISQUALIFIED' || b.status === 'REJECTED').length;

  return (
    <div className="min-h-screen bg-paper text-ink px-4 py-8 relative">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Part 1: Welcome Header, Stats Row & Compliance Snapshot */}
        <section id="dash-panel-overview" className="flex flex-col space-y-6 pt-2 border-b border-hairline pb-8">
          {/* Welcome Header */}
          <div className="bg-navy text-paper p-8 rounded-3xl border border-white/10 shadow-elevated flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-amber-accent font-semibold block mb-1">
                Registered Supplier Cockpit
              </span>
              <h1 className="font-display text-3xl font-bold tracking-tight text-white">
                Welcome back, {displayName}
              </h1>
              <p className="text-xs text-slate-300 mt-1">
                Statutory document status, active applications, and verification snapshot.
              </p>
            </div>
            <Link
              to="/tenders"
              className="px-6 py-2.5 bg-amber-accent text-navy font-semibold text-xs rounded-full hover:bg-amber-accent/90 transition-all text-center"
            >
              Browse Tenders
            </Link>
          </div>

          {/* Key Stats Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="rounded-3xl border border-hairline bg-white p-6 flex items-center gap-4 shadow-subtle">
              <div className="w-12 h-12 rounded-2xl bg-navy/10 flex items-center justify-center text-navy shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-3xl font-bold font-mono text-navy">
                  <NumberTicker value={totalSubmitted} />
                </p>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Applications Submitted</p>
              </div>
            </div>

            <div className="rounded-3xl border border-hairline bg-white p-6 flex items-center gap-4 shadow-subtle">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-verified shrink-0">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-3xl font-bold font-mono text-verified">
                  <NumberTicker value={totalShortlisted} />
                </p>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Shortlisted / Qualified</p>
              </div>
            </div>

            <div className="rounded-3xl border border-hairline bg-white p-6 flex items-center gap-4 shadow-subtle">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-3xl font-bold font-mono text-slate-700">
                  <NumberTicker value={totalUnderReview} />
                </p>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Under Evaluation</p>
              </div>
            </div>
          </div>

          {/* Hero Compliance Snapshot Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-hairline shadow-card flex flex-col items-center justify-center text-center">
              <span className="font-mono text-xs uppercase tracking-widest text-slate-500 font-semibold mb-3">
                My Overall Compliance Rating
              </span>
              <CircularProgressBar value={overallScore} size={140} strokeWidth={12} riskLevel={riskLevel} />
              <div className={`mt-4 flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full border ${
                evaluatedBids.length === 0
                  ? 'bg-slate-100 text-slate-600 border-slate-200'
                  : riskLevel === 'Low'
                  ? 'bg-emerald-50 text-verified border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                <ShieldCheck className="w-4 h-4" />
                <span>{evaluatedBids.length > 0 ? `${overallScore}/100 \u2022 ${riskLevel} Risk` : 'Evaluation Pending'}</span>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-hairline shadow-card flex flex-col justify-between">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold block mb-2">
                  Statutory Verification Status
                </span>
                <h3 className="font-display text-lg font-bold text-ink mb-4">
                  Official Registry Cross-Verification
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {confidenceChips.map((chip) => (
                    <div key={chip.label} className="p-3 rounded-2xl bg-paper border border-hairline flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <Check className="w-4 h-4 text-verified shrink-0" />
                        <span className="font-semibold text-slate-800 truncate">{chip.label}</span>
                      </div>
                      <span className="font-mono font-bold text-navy shrink-0">{chip.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">
                Your registered statutory credentials are cross-validated against GSTN, Income Tax, and MSME Udyam registries automatically upon every tender submission.
              </p>
            </div>
          </div>
        </section>

        {/* Part 2: Document Vault Health & Recent Applications */}
        <section id="dash-panel-vault" className="flex flex-col space-y-6 pt-2">
          {/* Document Vault Health Grid */}
          <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 shadow-card">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-hairline">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold block mb-1">
                  Upload Once, Reuse Everywhere
                </span>
                <h2 className="font-display text-xl font-bold text-ink">
                  Document Vault Health
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {vaultTiles.map((tile) => (
                <div key={tile.title} className="p-4 rounded-2xl bg-paper border border-hairline flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{tile.title}</span>
                    {tile.isWarning ? (
                      <AlertCircle className="w-4 h-4 text-risk-medium" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-verified" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={`font-semibold ${tile.isWarning ? 'text-risk-medium' : 'text-verified'}`}>
                      {tile.status}
                    </span>
                    <span className="font-mono text-slate-500 bg-white px-2 py-0.5 rounded-full border border-hairline">
                      Reused across {tile.reuseCount} bids
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Applications Container */}
          <div className="rounded-3xl border border-hairline bg-white p-6 sm:p-8 shadow-card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-xl font-bold text-ink">Recent Bid Applications</h2>
              <Link to="/my-bids" className="text-xs font-mono text-amber-accent hover:underline font-semibold">
                View All Applications &rarr;
              </Link>
            </div>

            {recentBids.length === 0 ? (
              <div className="text-center py-10">
                <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">You haven't submitted any applications yet.</p>
                <Link
                  to="/tenders"
                  className="mt-4 inline-block bg-navy text-paper text-xs font-semibold py-2.5 px-6 rounded-full hover:bg-navy/90"
                >
                  Browse Tenders
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentBids.map((bid) => {
                  const st = statusLabel[bid.status] || { label: bid.status, color: 'bg-slate-100 text-slate-600' };
                  return (
                    <div key={bid.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border border-hairline hover:bg-paper/50 transition-all gap-3 group">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900 group-hover:text-amber-accent transition-colors truncate">{bid.tender_title || 'Tender Application'}</p>
                          <span className="font-mono text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                            {bid.compliance_score ? `${bid.compliance_score}% Match` : 'Verified Fit'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">{bid.tender_number} &bull; Ref: {bid.id}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${st.color}`}>
                          {st.label}
                        </span>
                        <Link to={`/bids/${bid.id}`} className="text-xs text-navy font-semibold hover:text-amber-accent hover:underline flex items-center gap-1">
                          <span>Track Status</span>
                          <span>&rarr;</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
};
