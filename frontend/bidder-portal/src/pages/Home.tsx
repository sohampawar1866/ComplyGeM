import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { apiClient } from '../api/client';
import { Tender } from '../api/types';
import { formatINR } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/common/Modal';
import { ScrollProgressRail } from '../components/common/ScrollProgressRail';
import { NumberTicker } from '../components/magicui/NumberTicker';
import {
  ArrowRight,
  Search,
  CheckCircle2,
  FileCheck,
  TrendingUp,
  Activity,
  FileSearch,
  Building2,
  ShieldCheck,
  Layers,
  FileText,
  AlertTriangle,
  Send,
  ChevronDown,
  Database,
  Lock,
} from 'lucide-react';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [platformStats, setPlatformStats] = useState<{
    totalTenders: number;
    activeBids: number;
    avgSpeed: string;
    totalValueCr: number;
  } | null>(null);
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
    navigate(
      `/login?redirect=${encodeURIComponent(targetUrl)}&tenderTitle=${encodeURIComponent(
        selectedTenderForAuth.title
      )}`
    );
  };

  const scrollToAct = (actId: string) => {
    const el = document.getElementById(actId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    document.documentElement.classList.add('home-snap');
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return () => {
      document.documentElement.classList.remove('home-snap');
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'auto';
      }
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

  const totalValueCr =
    platformStats?.totalValueCr ??
    Math.round(tenders.reduce((sum, t) => sum + (t.estimated_value || 0), 0) / 10000000);
  const tendersCount = platformStats?.totalTenders ?? tenders.length;
  const bidsCount = platformStats?.activeBids ?? 0;

  const panels = [
    { id: 'act-mandate', label: '01: The Mandate' },
    { id: 'act-scale', label: '02: Sovereign Scale' },
    { id: 'act-engine', label: '03: Verification Engine' },
    { id: 'act-solicitations', label: '04: Active Solicitations' },
  ];

  return (
    <div className="min-h-screen bg-paper text-ink selection:bg-navy selection:text-paper relative">
      <ScrollProgressRail panels={panels} />

      {/* ========================================================================= */}
      {/* ACT 01: THE SOVEREIGN MANDATE (Hero Overview & Solicitation Discovery)     */}
      {/* ========================================================================= */}
      <section
        id="act-mandate"
        className="lg:snap-start min-h-[calc(100vh-88px)] lg:h-[calc(100vh-88px)] relative bg-paper flex flex-col lg:flex-row border-b border-hairline overflow-hidden"
      >
        {/* Ambient Subtle Radial Texture */}
        <div className="absolute inset-0 bg-[radial-gradient(#0B1F3A_1px,transparent_1px)] [background-size:24px_24px] opacity-5 pointer-events-none" />

        {/* Mobile: Top banner image. Desktop: Right half full-height visual window */}
        <div className="w-full h-[36vh] lg:h-full lg:w-1/2 lg:absolute lg:top-0 lg:right-0 lg:bottom-0 z-0">
          <img
            src="/assets/banners/cpcl-achieving-goals.jpg"
            alt="CPCL Manali Refinery"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/30 to-transparent" />

          {/* Active Registry Telemetry Chip */}
          <div className="absolute top-4 sm:top-6 right-4 sm:right-6 bg-white/95 backdrop-blur-md border border-hairline rounded-full px-3.5 py-1.5 flex items-center gap-2 shadow-lg text-navy">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-xs font-bold">
              <NumberTicker value={tendersCount} />
            </span>
            <span className="text-[10px] uppercase tracking-wider text-slate-600 font-semibold font-mono">
              Active Tenders
            </span>
          </div>

          {/* Refinery Identification Caption */}
          <div className="absolute bottom-6 sm:bottom-10 left-6 sm:left-10 right-6 sm:right-10 text-white">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-amber-accent text-navy font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block">
                Class-I Local &ge; 50% MII
              </span>
              <span className="bg-white/20 backdrop-blur-sm text-white font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block">
                10.5 MMTPA Capacity
              </span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight drop-shadow-sm">
              Chennai Petroleum Corporation Limited
            </h3>
            <p className="text-xs text-slate-200 mt-0.5 font-sans">
              Manali Refinery Complex • Ministry of Petroleum &amp; Natural Gas
            </p>
          </div>
        </div>

        {/* Narrative Content Half */}
        <div className="relative z-10 w-full flex-1 flex flex-col justify-center">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-8">
            <div className="w-full lg:w-1/2 py-6 lg:py-10">
              <div className="space-y-4 lg:space-y-4 lg:pr-8 max-w-2xl">
                {/* Chapter Eyebrow */}
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/25 rounded-full text-[11px] font-mono uppercase tracking-widest text-amber-800 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                  Act 01 / Sovereign Mandate &amp; Discovery
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-bold tracking-tight text-navy leading-[1.08]">
                  Institutional GeM Portal<br />
                  <span className="text-amber-accent">&amp; Statutory Verification Engine.</span>
                </h1>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans max-w-xl">
                  Official procurement gateway for CPCL Manali Refinery. Discover high-value PSU
                  solicitations and submit bid proposals backed by real-time statutory validation across
                  GSTN, Income Tax PAN, MSME Udyam, and GFR Rule 144(xi) security directives.
                </p>

                {/* Instant Search Bar */}
                <div className="pt-1">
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
                      placeholder="Search active CPCL tenders by ID, equipment, refinery unit..."
                      className="w-full text-xs sm:text-sm bg-transparent border-none focus:outline-none placeholder:text-slate-400 font-sans text-white"
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      type="submit"
                      className="shrink-0 bg-amber-accent text-navy hover:bg-amber-accent/90 font-semibold"
                    >
                      Search
                    </Button>
                  </form>
                </div>

                {/* Direct Action Pills */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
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

                {/* Statutory Directives Row */}
                <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px] font-mono text-slate-500">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Class-I Local &ge; 50%
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Rule 144(xi) Cleared
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    MSE Sambandh
                  </span>
                </div>

                {/* Scroll Down Story Cue */}
                <div className="pt-2">
                  <button
                    onClick={() => scrollToAct('act-scale')}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-navy transition-colors group cursor-pointer"
                  >
                    <span>Scroll to explore Act 02: Sovereign Scale</span>
                    <ChevronDown className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ACT 02: SOVEREIGN SCALE (Operational Footprint & Integrity Ledger)         */}
      {/* ========================================================================= */}
      <section
        id="act-scale"
        className="lg:snap-start min-h-[calc(100vh-88px)] lg:h-[calc(100vh-88px)] relative bg-paper flex flex-col justify-center px-4 sm:px-8 py-6 lg:py-8 border-b border-hairline overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(#0B1F3A_1px,transparent_1px)] [background-size:24px_24px] opacity-5 pointer-events-none" />

        <div className="max-w-7xl mx-auto w-full relative z-10 space-y-4 lg:space-y-5">
          {/* Chapter Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-hairline pb-3">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/25 rounded-full text-[11px] font-mono uppercase tracking-widest text-amber-800 font-semibold mb-1.5">
                Act 02 / Sovereign Scale &amp; Integrity Ledger
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-navy tracking-tight">
                Procurement at Sovereign Scale
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 font-sans max-w-md">
              Managing critical energy infrastructure requirements through live statutory screening, zero
              manual latency, and continuous public accountability.
            </p>
          </div>

          {/* Integrated Ledger: Operational Context + 4 Metric Tiles */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
            {/* Left Operational Context Dossier */}
            <div className="lg:col-span-4 bg-white rounded-3xl border border-hairline p-5 sm:p-6 shadow-subtle flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 bg-paper rounded-full text-navy border border-hairline">
                    Refinery Footprint
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
                <div className="text-3xl sm:text-4xl font-bold font-display text-navy mb-1">
                  10.5 <span className="text-amber-accent font-sans text-xl sm:text-2xl font-semibold">MMTPA</span>
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-slate-500 mb-3">
                  Annual Crude Refining Capacity
                </p>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  Chennai Petroleum Corporation Limited operates 35+ continuous catalytic distillation,
                  hydrocracking, and sulfur recovery units. Every industrial package is governed by
                  stringent statutory thresholds to ensure zero supply-chain disruption.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-hairline space-y-2 text-[11px] font-mono text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Statutory Checks / Bid:</span>
                  <span className="font-bold text-navy">350+ Rules</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Mandate Directive:</span>
                  <span className="font-bold text-emerald-700">MoPNG &amp; CVC</span>
                </div>
              </div>
            </div>

            {/* Right: 4 Institutional Metric Tiles */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {/* Tile 1: Tenders Published */}
              <div className="bg-white p-5 rounded-3xl border border-hairline shadow-subtle hover:border-amber-accent/40 transition-all flex flex-col justify-between group">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                    <FileSearch className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Live
                  </span>
                </div>
                <div>
                  <span className="text-xs font-mono uppercase text-navy font-semibold block mb-0.5">
                    Tenders Published
                  </span>
                  <div className="text-3xl sm:text-4xl font-bold text-navy font-mono">
                    <NumberTicker value={tendersCount} />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 font-sans">
                  Active solicitations currently open for contractor submission
                </p>
              </div>

              {/* Tile 2: Active Bids Processed */}
              <div className="bg-white p-5 rounded-3xl border border-hairline shadow-subtle hover:border-amber-accent/40 transition-all flex flex-col justify-between group">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Verified
                  </span>
                </div>
                <div>
                  <span className="text-xs font-mono uppercase text-navy font-semibold block mb-0.5">
                    Active Bids Screened
                  </span>
                  <div className="text-3xl sm:text-4xl font-bold text-amber-accent font-mono">
                    <NumberTicker value={bidsCount} />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 font-sans">
                  Contractor proposals validated through automated compliance
                </p>
              </div>

              {/* Tile 3: Avg. Speed */}
              <div className="bg-white p-5 rounded-3xl border border-hairline shadow-subtle hover:border-amber-accent/40 transition-all flex flex-col justify-between group">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <Activity className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                    Real-Time
                  </span>
                </div>
                <div>
                  <span className="text-xs font-mono uppercase text-navy font-semibold block mb-0.5">
                    Statutory Audit Speed
                  </span>
                  <div className="text-3xl sm:text-4xl font-bold text-teal-700 font-mono">
                    {platformStats?.avgSpeed || '< 45s'}
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 font-sans">
                  Average automated cross-validation latency per proposal
                </p>
              </div>

              {/* Tile 4: ₹ Total Value Processed */}
              <div className="bg-white p-5 rounded-3xl border border-hairline shadow-subtle hover:border-amber-accent/40 transition-all flex flex-col justify-between group">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-navy">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                    Sovereign Value
                  </span>
                </div>
                <div>
                  <span className="text-xs font-mono uppercase text-navy font-semibold block mb-0.5">
                    Procurement Value Audited
                  </span>
                  <div className="text-3xl sm:text-4xl font-bold text-navy font-mono">
                    ₹<NumberTicker value={totalValueCr} suffix=" Cr" />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 font-sans">
                  Statutory procurement budget monitored under GFR directives
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Live Cross-Validation Strip */}
          <div className="bg-white border border-hairline rounded-2xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-subtle">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-mono text-xs text-slate-700">
                Direct live synchronization across GSTN, Income Tax CBDT, and Ministry of MSME registries.
              </span>
            </div>
            <button
              onClick={() => scrollToAct('act-engine')}
              className="text-xs font-mono font-semibold text-amber-800 hover:text-navy flex items-center gap-1 shrink-0 group cursor-pointer"
            >
              <span>Explore Act 03: The Verification Engine</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ACT 03: THE VERIFICATION ENGINE (Automated Statutory Architecture Flow)    */}
      {/* ========================================================================= */}
      <section
        id="act-engine"
        className="lg:snap-start min-h-[calc(100vh-88px)] lg:h-[calc(100vh-88px)] relative bg-paper flex flex-col justify-center px-4 sm:px-8 py-6 lg:py-8 border-b border-hairline overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(#0B1F3A_1px,transparent_1px)] [background-size:24px_24px] opacity-5 pointer-events-none" />

        <div className="max-w-7xl mx-auto w-full relative z-10 space-y-4 lg:space-y-5">
          {/* Chapter Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-hairline pb-3">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/25 rounded-full text-[11px] font-mono uppercase tracking-widest text-amber-800 font-semibold mb-1.5">
                Act 03 / Statutory Verification Engine
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-navy tracking-tight">
                The 4-Stage Compliance Architecture
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 font-sans max-w-md">
              Demystifying how every bidder proposal is systematically authenticated in parallel across
              official Government of India databases.
            </p>
          </div>

          {/* 4-Stage Interconnected Architecture Flow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            {/* Stage 1: Submission Dossier */}
            <div className="bg-white rounded-3xl border border-hairline p-5 shadow-subtle flex flex-col justify-between relative overflow-hidden group hover:border-amber-accent/40 transition-all">
              <div className="absolute top-0 right-0 bg-paper text-navy font-mono text-[11px] font-bold px-3 py-1 rounded-bl-xl border-l border-b border-hairline">
                Stage 01
              </div>
              <div>
                <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 mb-3">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-navy mb-1">
                  Submission Dossier
                </h3>
                <p className="text-[11px] text-slate-500 mb-3 font-sans">
                  Contractor uploads technical proposal &amp; statutory certificates
                </p>
                <div className="space-y-1.5 text-xs font-mono text-slate-600 bg-paper/60 p-2.5 rounded-xl border border-hairline">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>GSTIN &amp; PAN Numbers</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>UDIN Balance Sheets</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Class-I MII Declaration</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase font-semibold">
                <span>Intake Layer</span>
                <span className="text-emerald-700">100% Encrypted</span>
              </div>
            </div>

            {/* Stage 2: Sovereign Registry Query */}
            <div className="bg-white rounded-3xl border border-hairline p-5 shadow-subtle flex flex-col justify-between relative overflow-hidden group hover:border-amber-accent/40 transition-all">
              <div className="absolute top-0 right-0 bg-paper text-navy font-mono text-[11px] font-bold px-3 py-1 rounded-bl-xl border-l border-b border-hairline">
                Stage 02
              </div>
              <div>
                <div className="w-10 h-10 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600 mb-3">
                  <Database className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-navy mb-1">
                  Registry Cross-Check
                </h3>
                <p className="text-[11px] text-slate-500 mb-3 font-sans">
                  Automated parallel queries across sovereign GOI portals
                </p>
                <div className="space-y-1.5 text-xs font-mono text-slate-600 bg-paper/60 p-2.5 rounded-xl border border-hairline">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                    <span>GSTN Active Status API</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                    <span>CBDT PAN Entity Match</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                    <span>MSME Udyam Verification</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase font-semibold">
                <span>Direct GOI Feeds</span>
                <span className="text-teal-700">&lt; 3.2s Latency</span>
              </div>
            </div>

            {/* Stage 3: Statutory Rules & Border Compliance */}
            <div className="bg-white rounded-3xl border border-hairline p-5 shadow-subtle flex flex-col justify-between relative overflow-hidden group hover:border-amber-accent/40 transition-all">
              <div className="absolute top-0 right-0 bg-paper text-navy font-mono text-[11px] font-bold px-3 py-1 rounded-bl-xl border-l border-b border-hairline">
                Stage 03
              </div>
              <div>
                <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-700 mb-3">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-navy mb-1">
                  Statutory Rule Screening
                </h3>
                <p className="text-[11px] text-slate-500 mb-3 font-sans">
                  Automated verification against GFR &amp; PSU guidelines
                </p>
                <div className="space-y-1.5 text-xs font-mono text-slate-600 bg-paper/60 p-2.5 rounded-xl border border-hairline">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                    <span>Rule 144(xi) Land Border</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                    <span>Class-I MII &ge; 50% Threshold</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                    <span>Debarment Registry Scan</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase font-semibold">
                <span>Integrity Engine</span>
                <span className="text-amber-700">0 Tolerance</span>
              </div>
            </div>

            {/* Stage 4: Certified Decision Dossier */}
            <div className="bg-white rounded-3xl border border-hairline p-5 shadow-subtle flex flex-col justify-between relative overflow-hidden group hover:border-amber-accent/40 transition-all">
              <div className="absolute top-0 right-0 bg-paper text-navy font-mono text-[11px] font-bold px-3 py-1 rounded-bl-xl border-l border-b border-hairline">
                Stage 04
              </div>
              <div>
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-700 mb-3">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-navy mb-1">
                  Auditable Scorecard
                </h3>
                <p className="text-[11px] text-slate-500 mb-3 font-sans">
                  Instant decision dossier compiled for procurement officers
                </p>
                <div className="space-y-1.5 text-xs font-mono text-slate-600 bg-paper/60 p-2.5 rounded-xl border border-hairline">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                    <span>Discrepancy Redlines</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                    <span>Immutable Audit Log</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                    <span>Officer Sign-Off Ready</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase font-semibold">
                <span>CVC Compliant</span>
                <span className="text-indigo-700">Legally Binding</span>
              </div>
            </div>
          </div>

          {/* Bottom Connective Action Bar */}
          <div className="bg-white border border-hairline rounded-2xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-subtle">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-600">
              <Lock className="w-3.5 h-3.5 text-navy" />
              <span>Full compliance automation guarantees equitable contractor access and zero corruption.</span>
            </div>
            <button
              onClick={() => scrollToAct('act-solicitations')}
              className="text-xs font-mono font-semibold text-amber-800 hover:text-navy flex items-center gap-1 shrink-0 group cursor-pointer"
            >
              <span>Proceed to Act 04: Active Solicitations</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ACT 04: ACTIVE SOLICITATIONS (The Marketplace & Bidding Opportunities)     */}
      {/* ========================================================================= */}
      <section
        id="act-solicitations"
        className="lg:snap-start min-h-[calc(100vh-88px)] lg:h-[calc(100vh-88px)] relative bg-paper flex flex-col justify-center px-4 sm:px-8 py-6 lg:py-8 max-w-7xl mx-auto w-full overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(#0B1F3A_1px,transparent_1px)] [background-size:24px_24px] opacity-5 pointer-events-none" />

        <div className="relative z-10 w-full space-y-3.5 lg:space-y-4">
          {/* Chapter Header & Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-hairline pb-3">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/25 rounded-full text-[11px] font-mono uppercase tracking-widest text-amber-800 font-semibold mb-1">
                Act 04 / Active Procurement Solicitations
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy">
                Open Solicitations Ready for Bidding
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {/* Category Pills */}
              <div className="hidden md:flex items-center gap-1 bg-white border border-hairline p-1 rounded-full text-xs font-medium">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`px-3 py-1 rounded-full transition-all ${
                    activeTab === 'all'
                      ? 'bg-navy text-white font-semibold'
                      : 'text-slate-600 hover:text-navy'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setActiveTab('mechanical')}
                  className={`px-3 py-1 rounded-full transition-all ${
                    activeTab === 'mechanical'
                      ? 'bg-navy text-white font-semibold'
                      : 'text-slate-600 hover:text-navy'
                  }`}
                >
                  Mechanical
                </button>
                <button
                  onClick={() => setActiveTab('chemical')}
                  className={`px-3 py-1 rounded-full transition-all ${
                    activeTab === 'chemical'
                      ? 'bg-navy text-white font-semibold'
                      : 'text-slate-600 hover:text-navy'
                  }`}
                >
                  Chemical
                </button>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/tenders')}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                className="font-semibold"
              >
                View All Tenders
              </Button>
            </div>
          </div>

          {/* 4 Solicitation Dossier Cards in 2x2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 lg:gap-4">
            {filteredTenders.slice(0, 4).map((tender) => {
              return (
                <div
                  key={tender.id}
                  className="bg-white rounded-3xl border border-hairline p-5 shadow-subtle hover:shadow-elevated hover:border-amber-accent/50 hover:-translate-y-0.5 transition-all duration-300 flex flex-col group relative overflow-hidden"
                >
                  <div className="flex-grow">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-xs font-bold text-navy px-3 py-0.5 bg-paper rounded-full border border-hairline">
                        {tender.tender_number}
                      </span>
                      <Badge variant="compliant" size="sm" dot>
                        {tender.status}
                      </Badge>
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-navy mb-1 group-hover:text-navy-light transition-colors leading-snug">
                      {tender.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed font-sans">
                      {tender.description}
                    </p>

                    {/* Statutory Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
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

                  {/* Fixed Bottom Action Row */}
                  <div className="pt-2.5 border-t border-hairline flex items-center justify-between mt-auto">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 block uppercase font-semibold">
                        Estimated Budget
                      </span>
                      <span className="font-mono text-sm sm:text-base font-bold text-navy">
                        {formatINR(tender.estimated_value)}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleSubmitBidClick(tender)}
                      className="bg-navy text-paper hover:bg-navy-deep font-semibold shadow-sm"
                    >
                      Submit Proposal
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Security Directives Banner */}
          <div className="bg-white border border-hairline rounded-2xl px-4 py-2 flex items-center justify-between text-xs font-mono text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              All proposals cryptographically hashed &amp; evaluated against GeM statutory directives.
            </span>
            <span className="hidden sm:inline text-[11px] text-slate-400">
              Refinery Unit: Manali Complex, Chennai
            </span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* AUTHENTICATION REQUIRED MODAL                                              */}
      {/* ========================================================================= */}
      <Modal
        isOpen={Boolean(selectedTenderForAuth)}
        onClose={() => setSelectedTenderForAuth(null)}
        title="Sign In Required to Submit Proposal"
        eyebrow="Authentication Required"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-amber-800 text-sm">Statutory Authentication Required</p>
              <p className="text-amber-700 mt-1">
                To guarantee statutory compliance under GeM Rule 144(xi) and CVC vigilance mandates, every
                contractor must sign in before submitting proposals.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setSelectedTenderForAuth(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleProceedToLogin}
              rightIcon={<Send className="w-3.5 h-3.5" />}
            >
              Sign In to Proceed
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
