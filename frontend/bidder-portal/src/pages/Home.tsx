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
} from 'lucide-react';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [tenders, setTenders] = useState<Tender[]>([]);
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
    const fetchTenders = async () => {
      try {
        const data = await apiClient.getTenders();
        setTenders(data);
      } catch (err) {
        console.warn('Could not fetch tenders:', err);
      }
    };
    fetchTenders();
  }, []);

  const filteredTenders = tenders.filter((t) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'mechanical') return t.category.toLowerCase().includes('mech');
    if (activeTab === 'chemical') return t.category.toLowerCase().includes('chem');
    return true;
  });

  const marqueeNotices = [
    "Tender #CPCL-2026-8842: Hydrocracker Unit Turnaround Open for Bidding",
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
    <div className="snap-container min-h-screen bg-paper text-ink selection:bg-navy selection:text-paper relative">
      <ScrollProgressRail panels={panels} />

      {/* Marquee Ticker Banner at Top */}
      <Marquee items={marqueeNotices} />

      {/* Panel 1: Hero Section */}
      <section id="panel-hero" className="snap-panel relative bg-navy text-paper flex flex-col justify-center px-4 sm:px-8 py-12 border-b border-amber-accent/20">
        {/* Ambient Overlay Texture */}
        <div className="absolute inset-0 bg-[radial-gradient(#C8850F_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-amber-accent/30 text-amber-accent text-xs font-mono font-semibold">
              <Building2 className="w-3.5 h-3.5" />
              <span>Sovereign PSU Procurement &bull; CPCL Manali Refinery</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
              Institutional GeM Portal &amp;{' '}
              <span className="text-amber-accent">AI Compliance Verification.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl font-sans">
              Discover active government and PSU procurement solicitations. Submit bid proposals with instant, automated cross-validation of GSTIN, PAN, MSME Udyam, and Rule 144(xi) compliance certificates.
            </p>

            {/* Quick Search Box */}
            <div className="pt-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  navigate(searchQuery ? `/tenders?q=${encodeURIComponent(searchQuery)}` : '/tenders');
                }}
                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-full p-1.5 shadow-elevated flex items-center gap-2 max-w-xl focus-within:border-amber-accent transition-all"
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
                className="border-white/30 text-paper hover:bg-white/10"
              >
                Bidder Sign-In
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="rounded-3xl overflow-hidden border border-amber-accent/30 shadow-elevated bg-navy-deep relative group">
              <img
                src="/assets/banners/cpcl-achieving-goals.jpg"
                alt="CPCL Manali Refinery"
                className="w-full h-80 sm:h-96 object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/40 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="bg-amber-accent text-navy font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2 inline-block">
                  Class-I Local &ge; 50% MII
                </span>
                <h3 className="font-display text-lg font-bold text-white">CPCL Manali Refinery Complex</h3>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                  Automated compliance verification portal for turnaround, instrumentation, and alloy piping procurement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Panel 2: Live Platform Stats (Rich Dark Navy Texture) */}
      <section id="panel-stats" className="snap-panel relative bg-navy-deep text-paper flex flex-col justify-center px-4 sm:px-8 py-16 border-b border-amber-accent/20">
        <div className="absolute inset-0 bg-[radial-gradient(#0F766E_1px,transparent_1px)] [background-size:32px_32px] opacity-15 pointer-events-none" />

        <div className="max-w-7xl mx-auto w-full relative z-10 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold px-3.5 py-1 bg-navy/80 rounded-full border border-amber-accent/30">
              Real-Time Integrity Metrics
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Institutional Procurement at Scale
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-sans">
              Live statistics from the CPCL procurement registry &amp; automated compliance engine
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-navy p-8 rounded-3xl border border-amber-accent/30 shadow-card hover:border-amber-accent hover:scale-[1.02] transition-all text-center group">
              <span className="text-xs font-mono uppercase text-amber-accent font-semibold block mb-2">Tenders Published</span>
              <div className="text-4xl sm:text-5xl font-bold text-white font-mono my-2">
                <NumberTicker value={142} />
              </div>
              <p className="text-xs text-slate-400">Active GeM &amp; PSU solicitations</p>
            </div>

            <div className="bg-navy p-8 rounded-3xl border border-amber-accent/30 shadow-card hover:border-amber-accent hover:scale-[1.02] transition-all text-center group">
              <span className="text-xs font-mono uppercase text-amber-accent font-semibold block mb-2">Active Bids Processed</span>
              <div className="text-4xl sm:text-5xl font-bold text-amber-accent font-mono my-2">
                <NumberTicker value={1280} />
              </div>
              <p className="text-xs text-slate-400">Contractor proposals evaluated</p>
            </div>

            <div className="bg-navy p-8 rounded-3xl border border-amber-accent/30 shadow-card hover:border-amber-accent hover:scale-[1.02] transition-all text-center group">
              <span className="text-xs font-mono uppercase text-amber-accent font-semibold block mb-2">Avg. Verification Speed</span>
              <div className="text-4xl sm:text-5xl font-bold text-verified font-mono my-2">&lt; 45s</div>
              <p className="text-xs text-slate-400">OCR &amp; AI cross-validation latency</p>
            </div>

            <div className="bg-navy p-8 rounded-3xl border border-amber-accent/30 shadow-card hover:border-amber-accent hover:scale-[1.02] transition-all text-center group">
              <span className="text-xs font-mono uppercase text-amber-accent font-semibold block mb-2">₹ Value Processed</span>
              <div className="text-4xl sm:text-5xl font-bold text-white font-mono my-2">
                ₹<NumberTicker value={850} suffix=" Cr" />
              </div>
              <p className="text-xs text-slate-400">Procurement value screened</p>
            </div>
          </div>
        </div>
      </section>

      {/* Panel 3: Verification Pipeline */}
      <section id="panel-pipeline" className="snap-panel relative bg-paper flex flex-col justify-center px-4 sm:px-8 py-16 border-b border-hairline">
        <AnimatedBeam />
      </section>

      {/* Panel 4: Integrated Government Sources */}
      <section id="panel-sources" className="snap-panel relative bg-navy flex flex-col justify-center px-4 sm:px-8 py-16">
        <OrbitingCircles />
      </section>

      {/* Panel 5: Active Solicitations Carousel */}
      <section id="panel-tenders" className="snap-panel relative bg-paper flex flex-col justify-center px-4 sm:px-8 py-16 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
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
          {filteredTenders.slice(0, 4).map((tender) => (
            <div key={tender.id} className="bg-white rounded-3xl border border-hairline p-6 sm:p-7 shadow-subtle hover:shadow-card hover:border-amber-accent/60 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden">
              {/* Subtle top accent line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-accent/20 via-amber-accent to-amber-accent/20 opacity-0 group-hover:opacity-100 transition-opacity" />

              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <span className="font-mono text-xs font-bold text-navy px-3 py-1 bg-paper rounded-full border border-hairline">
                    {tender.tender_number}
                  </span>
                  <Badge variant="compliant" size="sm" dot>
                    {tender.status}
                  </Badge>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-ink mb-2 group-hover:text-amber-accent transition-colors leading-snug">
                  {tender.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed font-sans">
                  {tender.description}
                </p>

                {/* Statutory Badges Row */}
                <div className="flex flex-wrap gap-1.5 mb-4">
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

              <div className="pt-4 border-t border-hairline flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 block uppercase font-semibold">Estimated Value</span>
                  <span className="font-mono text-base font-bold text-navy">{formatINR(tender.estimated_value)}</span>
                </div>
                <Button size="sm" variant="primary" onClick={() => handleSubmitBidClick(tender)} className="bg-navy text-paper hover:bg-navy-deep font-semibold shadow-sm">
                  Submit Proposal
                </Button>
              </div>
            </div>
          ))}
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
