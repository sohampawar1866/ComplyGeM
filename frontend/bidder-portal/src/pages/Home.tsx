import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { apiClient } from '../api/client';
import { Tender } from '../api/types';
import { formatINR, formatDate } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/common/Modal';
import { ScrollProgressRail } from '../components/common/ScrollProgressRail';
import { NumberTicker } from '../components/magicui/NumberTicker';
import { AnimatedBeam } from '../components/magicui/AnimatedBeam';
import { OrbitingCircles } from '../components/magicui/OrbitingCircles';
import { Marquee } from '../components/magicui/Marquee';
import {
  ArrowRight,
  Search,
  Clock,
  ExternalLink,
  AlertTriangle,
  Send,
  Building2,
  CheckCircle2,
  FileCheck,
  TrendingUp,
  Activity,
  FileSearch,
} from 'lucide-react';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [platformStats, setPlatformStats] = useState<{ totalTenders: number; activeBids: number; avgSpeed: string; totalValueCr: number } | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'mechanical' | 'chemical'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTenderForAuth, setSelectedTenderForAuth] = useState<Tender | null>(null);

  const handleSubmitBidClick = (tender: Tender) => {
    if (!isAuthenticated) {
      setSelectedTenderForAuth(tender);
    } else {
      navigate(`/submit-bid/${tender.id}`);
    }
  };

  const handleProceedToLogin = () => {
    if (!selectedTenderForAuth) return;
    const targetUrl = `/submit-bid/${selectedTenderForAuth.id}`;
    navigate(`/login?redirect=${encodeURIComponent(targetUrl)}&tenderTitle=${encodeURIComponent(selectedTenderForAuth.title)}`);
  };

  useEffect(() => {
    document.documentElement.classList.add('home-snap');
    return () => {
      document.documentElement.classList.remove('home-snap');
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [data, stats] = await Promise.all([
          apiClient.getTenders(),
          apiClient.getPlatformStats(),
        ]);
        setTenders(data);
        if (stats) {
          setPlatformStats({
            totalTenders: stats.tendersPublished || data.length,
            activeBids: stats.activeBids || 0,
            avgSpeed: stats.avgSpeedSeconds ? `< ${stats.avgSpeedSeconds}s` : '< 45s',
            totalValueCr: Math.round((stats.totalValueInr || 0) / 10000000),
          });
        }
      } catch (err) {
        console.warn('Could not fetch home data:', err);
      }
    };
    fetchData();
  }, []);

  const filteredTenders = tenders.filter((t) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'mechanical') return t.category.toLowerCase().includes('mech');
    if (activeTab === 'chemical') return t.category.toLowerCase().includes('chem');
    return true;
  });

  const totalValueCr = platformStats?.totalValueCr ?? Math.round(tenders.reduce((sum, t) => sum + (t.estimated_value || 0), 0) / 10000000);
  const tendersCount = platformStats?.totalTenders ?? tenders.length;
  const bidsCount = platformStats?.activeBids ?? 0;

  const marqueeNotices = tenders.length > 0
    ? tenders.slice(0, 4).map(t => `Tender #${t.tender_number}: ${t.title} - Est. ${formatINR(t.estimated_value)}`)
    : [
        "Automated GFR Rule 144(xi) Land-Border Sharing Verification Active",
        "MSME Sambandh Preference Enabled for Class-I Local Suppliers (≥ 50% MII)",
        "Real-Time API Integration with GSTN, Income Tax & MSME Udyam Registries",
      ];

  const panels = [
    { id: 'panel-hero', label: 'Hero Overview' },
    { id: 'panel-stats', label: 'Platform Stats' },
    { id: 'panel-pipeline', label: 'Verification Pipeline' },
    { id: 'panel-sources', label: 'Gov Registries' },
    { id: 'panel-tenders', label: 'Active Solicitations' },
  ];

  return (
    <div className="min-h-screen bg-paper text-ink selection:bg-navy selection:text-paper relative">
      <ScrollProgressRail panels={panels} />

      {/* Marquee Ticker Banner at Top */}
      <Marquee items={marqueeNotices} />

      {/* Panel 1: Hero Section (Full-Bleed 50/50 Split & Light Theme) */}
      <section id="panel-hero" className="snap-start min-h-screen relative bg-paper flex flex-col lg:flex-row border-b border-hairline overflow-hidden">
        {/* Ambient Overlay Texture (Light theme) */}
        <div className="absolute inset-0 bg-[radial-gradient(#0B1F3A_1px,transparent_1px)] [background-size:24px_24px] opacity-5 pointer-events-none" />

        {/* Mobile: Image stacks on top with fixed height. Desktop: Absolute full-height right half. */}
        <div className="w-full h-[40vh] lg:h-full lg:w-1/2 lg:absolute lg:top-0 lg:right-0 lg:bottom-0 z-0">
          <img
            src="/assets/banners/cpcl-achieving-goals.jpg"
            alt="CPCL Manali Refinery"
            className="w-full h-full object-cover"
          />
          {/* Subtle gradient scrim at the bottom for caption text */}
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/20 to-transparent" />
          
          {/* Absolute Overlays on the Image */}
          <div className="absolute top-4 sm:top-6 right-4 sm:right-6 bg-white/95 backdrop-blur-md border border-hairline rounded-full px-3 py-1.5 flex items-center gap-2 shadow-lg text-navy">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-xs font-bold"><NumberTicker value={tendersCount} /></span>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Active</span>
          </div>

          <div className="absolute bottom-6 sm:bottom-10 left-6 sm:left-10 right-6 sm:right-10 text-white">
            <span className="bg-amber-accent text-navy font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2 inline-block">
              Class-I Local &ge; 50% MII
            </span>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white shadow-sm">CPCL Manali Refinery Complex</h3>
          </div>
        </div>

        {/* Content Half */}
        <div className="relative z-10 w-full flex-1 flex flex-col justify-center">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-8">
            <div className="w-full lg:w-1/2 py-16 lg:py-24">
              <div className="space-y-6 lg:pr-12 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/70 backdrop-blur-md border border-amber-accent/40 text-amber-accent text-xs font-mono font-semibold shadow-sm">
              <Building2 className="w-3.5 h-3.5" />
              <span>Sovereign PSU Procurement &bull; CPCL Manali Refinery</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-bold tracking-tight text-navy leading-[1.1]">
              Institutional GeM Portal<br />
              <span className="text-amber-accent">&amp; AI Compliance Verification.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-sans max-w-xl">
              Discover active government and PSU procurement solicitations. Submit bid proposals with instant, automated cross-validation of GSTIN, PAN, MSME Udyam, and Rule 144(xi) compliance certificates.
            </p>

            {/* Quick Search Box - Kept Dark for Contrast */}
            <div className="pt-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  navigate(searchQuery ? `/tenders?q=${encodeURIComponent(searchQuery)}` : '/tenders');
                }}
                className="bg-navy border border-navy-light rounded-full p-1.5 shadow-elevated flex items-center gap-2 max-w-lg focus-within:ring-2 focus-within:ring-amber-accent/50 transition-all"
              >
                <div className="pl-3.5 text-amber-accent">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search active tenders by ID, keyword..."
                  className="w-full text-xs sm:text-sm bg-transparent border-none focus:outline-none placeholder:text-slate-400 font-sans text-white"
                />
                <Button size="sm" variant="primary" type="submit" className="shrink-0 bg-amber-accent text-navy hover:bg-amber-accent/90">
                  Search
                </Button>
              </form>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <Button
                size="md"
                variant="primary"
                onClick={() => navigate('/tenders')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="bg-amber-accent text-navy hover:bg-amber-accent/90 font-semibold"
              >
                Browse Open Tenders
              </Button>
              <Button
                size="md"
                variant="outline"
                onClick={() => navigate('/auth')}
                className="border-slate-300 text-navy hover:bg-slate-100 font-semibold"
              >
                Bidder Sign-In
              </Button>
            </div>
          </div>
          </div>
          </div>
        </div>
      </section>

      {/* Panel 2: Live Platform Stats */}
      <section id="panel-stats" className="snap-start min-h-screen relative bg-paper text-ink flex flex-col justify-center items-center px-4 sm:px-8 py-24 border-b border-hairline">
        <div className="absolute inset-0 bg-[radial-gradient(#0B1F3A_1px,transparent_1px)] [background-size:24px_24px] opacity-5 pointer-events-none" />

        <div className="max-w-7xl mx-auto w-full relative z-10 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="font-mono text-xs uppercase tracking-widest text-amber-700 font-semibold px-3.5 py-1 bg-amber-50/80 rounded-full border border-amber-200">
              Real-Time Integrity Metrics
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-navy tracking-tight">
              Institutional Procurement at Scale
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-sans">
              Live statistics from the CPCL procurement registry &amp; automated compliance engine
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-hairline shadow-subtle hover:shadow-elevated hover:-translate-y-1 transition-all text-center group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-amber-accent" />
              <div className="mb-4 flex justify-center text-amber-600 opacity-80 group-hover:opacity-100 transition-opacity"><FileSearch className="w-6 h-6" /></div>
              <span className="text-xs font-mono uppercase text-navy font-semibold block mb-2">Tenders Published</span>
              <div className="text-4xl sm:text-5xl font-bold text-amber-600 font-mono my-2">
                <NumberTicker value={tendersCount} />
              </div>
              <div className="inline-flex items-center gap-1 mt-2 text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                <TrendingUp className="w-3 h-3" /> Active in database
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-hairline shadow-subtle hover:shadow-elevated hover:-translate-y-1 transition-all text-center group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-teal-500" />
              <div className="mb-4 flex justify-center text-teal-600 opacity-80 group-hover:opacity-100 transition-opacity"><FileCheck className="w-6 h-6" /></div>
              <span className="text-xs font-mono uppercase text-navy font-semibold block mb-2">Active Bids Processed</span>
              <div className="text-4xl sm:text-5xl font-bold text-amber-600 font-mono my-2">
                <NumberTicker value={bidsCount} />
              </div>
              <div className="inline-flex items-center gap-1 mt-2 text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                 <TrendingUp className="w-3 h-3" /> Real-time submissions
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-hairline shadow-subtle hover:shadow-elevated hover:-translate-y-1 transition-all text-center group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-indigo-400" />
              <div className="mb-4 flex justify-center text-indigo-600 opacity-80 group-hover:opacity-100 transition-opacity"><Activity className="w-6 h-6" /></div>
              <span className="text-xs font-mono uppercase text-navy font-semibold block mb-2">Avg. Verification Speed</span>
              <div className="text-4xl sm:text-5xl font-bold text-teal-600 font-mono my-2">{platformStats?.avgSpeed || '< 45s'}</div>
              <p className="text-xs text-slate-500 mt-2">OCR &amp; AI cross-validation latency</p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-hairline shadow-subtle hover:shadow-elevated hover:-translate-y-1 transition-all text-center group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-teal-500" />
              <div className="mb-4 flex justify-center text-teal-600 opacity-80 group-hover:opacity-100 transition-opacity"><Building2 className="w-6 h-6" /></div>
              <span className="text-xs font-mono uppercase text-navy font-semibold block mb-2">₹ Value Processed</span>
              <div className="text-4xl sm:text-5xl font-bold text-navy font-mono my-2">
                ₹<NumberTicker value={totalValueCr} suffix=" Cr" />
              </div>
              <p className="text-xs text-slate-500 mt-2">Procurement value screened</p>
            </div>
          </div>

          <div className="bg-white border border-hairline rounded-2xl p-4 flex items-center justify-center gap-3 w-full max-w-4xl mx-auto shadow-subtle">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span className="font-mono text-xs sm:text-sm text-slate-600">
              Live automated cross-validation across GSTN, Income Tax, and MSME Udyam registries.
            </span>
          </div>
        </div>
      </section>

      {/* Panel 3: Verification Pipeline */}
      <section id="panel-pipeline" className="snap-start min-h-screen relative bg-paper flex flex-col justify-center px-4 sm:px-8 py-24 border-b border-hairline">
        <AnimatedBeam />
      </section>

      {/* Panel 4: Integrated Government Sources */}
      <section id="panel-sources" className="snap-start min-h-screen relative bg-navy flex flex-col justify-center px-4 sm:px-8 py-24">
        <OrbitingCircles />
      </section>

      {/* Panel 5: Active Solicitations Carousel */}
      <section id="panel-tenders" className="snap-start min-h-screen relative bg-paper flex flex-col justify-center px-4 sm:px-8 py-24 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest font-semibold text-amber-accent block mb-1">
              Active Tenders Open for Bidding
            </span>
            <h2 className="font-display text-3xl font-bold text-ink">
              Featured CPCL Solicitations
            </h2>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/tenders')} rightIcon={<ArrowRight className="w-4 h-4" />}>
            View All Tenders
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTenders.slice(0, 4).map((tender) => {
             const isChem = tender.category.toLowerCase().includes('chem');
             const accentColor = isChem ? 'bg-amber-accent' : 'bg-teal-600';
             return (
            <div key={tender.id} className="bg-white rounded-3xl border border-hairline p-6 sm:p-7 shadow-subtle hover:shadow-elevated hover:-translate-y-1 transition-all duration-300 flex flex-col group relative overflow-hidden">
              {/* Dynamic Left Accent Line */}
              <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${accentColor}`} />

              <div className="flex-grow">
                <div className="flex items-center justify-between mb-3.5">
                  <span className="font-mono text-xs font-bold text-navy px-3 py-1 bg-paper rounded-full border border-hairline">
                    {tender.tender_number}
                  </span>
                  <Badge variant="compliant" size="sm" dot>
                    {tender.status}
                  </Badge>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-ink mb-2 group-hover:text-navy-light transition-colors leading-snug">
                  {tender.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed font-sans">
                  {tender.description}
                </p>

                {/* Statutory Badges Row */}
                <div className="flex flex-wrap gap-1.5 mb-6">
                  <Badge variant="class_i_mii" size="sm">
                    Class-I Local ({tender.min_make_in_india_pct}% MII)
                  </Badge>
                  <Badge variant="land_border" size="sm">
                    Rule 144(xi) Cleared
                  </Badge>
                  {tender.mse_preference && (
                    <Badge variant="msme" size="sm">
                      MSE Sambandh
                    </Badge>
                  )}
                </div>
              </div>

              {/* Fixed Bottom Row */}
              <div className="pt-4 border-t border-hairline flex items-center justify-between mt-auto">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 block uppercase font-semibold">Estimated Value</span>
                  <span className="font-mono text-base font-bold text-navy">{formatINR(tender.estimated_value)}</span>
                </div>
                <Button size="sm" variant="primary" onClick={() => handleSubmitBidClick(tender)} className="bg-navy text-paper hover:bg-navy-deep font-semibold shadow-sm">
                  Submit Proposal
                </Button>
              </div>
            </div>
          )})}
        </div>
      </section>

      {/* Sign In Required Modal */}
      <Modal
        isOpen={Boolean(selectedTenderForAuth)}
        onClose={() => setSelectedTenderForAuth(null)}
        title="Sign In Required to Submit Bid"
        eyebrow="Authentication Required"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-amber-800 text-sm">Authentication Required</p>
              <p className="text-amber-700 mt-1">
                To guarantee statutory compliance under GeM Rule 144(xi), every bidder must sign in before submitting proposals.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setSelectedTenderForAuth(null)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleProceedToLogin} rightIcon={<Send className="w-3.5 h-3.5" />}>
              Sign In to Proceed
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
