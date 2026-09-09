import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { Bid, Tender, AuditLog } from '../api/types';
import { formatINR } from '../lib/utils';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ScrollProgressRail } from '../components/common/ScrollProgressRail';
import { NumberTicker } from '../components/magicui/NumberTicker';
import { CircularProgressBar } from '../components/magicui/CircularProgressBar';
import { ScoreHistogramChart } from '../components/charts/ScoreHistogramChart';
import { RiskBreakdownDonut } from '../components/charts/RiskBreakdownDonut';
import { FlaggedDocBarChart } from '../components/charts/FlaggedDocBarChart';
import { RevenueAnalyticsWidget } from '../components/revenue/RevenueAnalyticsWidget';
import { PendingBidsCarousel } from '../components/dashboard/PendingBidsCarousel';
import { BidDetailSlideOver, BidDetailItem } from '../components/dashboard/BidDetailSlideOver';
import {
  AlertTriangle,
  FileSpreadsheet,
  Clock,
  ArrowRight,
  Users,
  History,
  BookOpen,
  Layers,
  Activity,
  BarChart2,
} from 'lucide-react';

const DEFAULT_BIDS: Bid[] = [
  {
    id: 'bid-001',
    tender_id: 'CPCL/MR/2026/MECH/8842',
    tender_title: 'Annual Turnaround & Hydrocracker Maintenance - Manali Refinery Phase III',
    tender_number: 'CPCL/MR/2026/MECH/8842',
    bidder_id: 'BID-APEX-01',
    company_name: 'Apex Valves & Automation Ltd.',
    contact_person: 'Anand Sundaram',
    email: 'bidder@apexvalves.com',
    phone: '+91 98401 23456',
    gstin: '33AAACA1234F1Z5',
    pan: 'AAACA1234F',
    udyam_registration: 'UDYAM-TN-03-0098765',
    annual_turnover: 68000000,
    make_in_india_pct: 65,
    land_border_declaration: true,
    status: 'SUBMITTED',
    submitted_at: new Date('2026-09-01T14:30:00Z').toISOString(),
    documents: [],
    compliance_score: 88,
    risk_level: 'LOW',
  },
  {
    id: 'bid-002',
    tender_id: 'CPCL/MR/2026/MECH/8842',
    tender_title: 'Annual Turnaround & Hydrocracker Maintenance - Manali Refinery Phase III',
    tender_number: 'CPCL/MR/2026/MECH/8842',
    bidder_id: 'BID-CPES-02',
    company_name: 'Chennai Petro-Engineering Services Ltd.',
    contact_person: 'Vikram Malhotra',
    email: 'bidder@chennai-infra.co.in',
    phone: '+91 98402 98765',
    gstin: '33AABCC5678K1Z2',
    pan: 'AABCC5678K',
    udyam_registration: '',
    annual_turnover: 44000000,
    make_in_india_pct: 52,
    land_border_declaration: true,
    status: 'UNDER_REVIEW',
    submitted_at: new Date('2026-09-03T11:15:00Z').toISOString(),
    documents: [],
    compliance_score: 64,
    risk_level: 'MEDIUM',
  },
  {
    id: 'bid-003',
    tender_id: 'CPCL/MR/2026/SOLAR/4105',
    tender_title: '5 MW Grid-Connected Rooftop & Ground-Mounted Solar PV Plant EPC Contract',
    tender_number: 'CPCL/MR/2026/SOLAR/4105',
    bidder_id: 'BID-SOLAR-03',
    company_name: 'GreenEnergy Solutions Pvt. Ltd.',
    contact_person: 'Rajesh K.',
    email: 'contact@greenenergy.in',
    phone: '+91 98403 11223',
    gstin: '33AABCS1234D1Z8',
    pan: 'AABCS1234D',
    udyam_registration: 'UDYAM-TN-03-0012345',
    annual_turnover: 92000000,
    make_in_india_pct: 45,
    land_border_declaration: false,
    status: 'UNDER_REVIEW',
    submitted_at: new Date('2026-09-04T16:20:00Z').toISOString(),
    documents: [],
    compliance_score: 42,
    risk_level: 'HIGH',
  },
];

const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-001',
    action: 'COMPLIANCE_EVALUATED',
    actor: 'LangGraph Multi-Agent Engine',
    actor_id: 'SYSTEM',
    actor_name: 'AI Agent',
    actor_role: 'officer',
    entity_type: 'ComplianceReport',
    entity_id: 'rep-001',
    target_entity: 'ComplianceReport',
    target_id: 'rep-001',
    ip_address: '10.24.18.92',
    timestamp: new Date('2026-09-08T10:15:00Z').toISOString(),
    details: JSON.stringify({ score: 88, risk: 'Low', recommendation: 'Qualify', bidder: 'Apex Valves & Automation Ltd.' }),
  },
  {
    id: 'log-002',
    action: 'BID_SUBMITTED',
    actor: 'Anand Sundaram (Apex Valves)',
    actor_id: 'bidder-1',
    actor_name: 'Apex Valves',
    actor_role: 'bidder',
    entity_type: 'Bid',
    entity_id: 'bid-001',
    target_entity: 'Bid',
    target_id: 'bid-001',
    ip_address: '10.24.18.92',
    timestamp: new Date('2026-09-07T14:30:00Z').toISOString(),
    details: JSON.stringify({ bidder_id: 'BID-APEX-01', tender_id: 'CPCL/MR/2026/MECH/8842' }),
  },
  {
    id: 'log-003',
    action: 'TENDER_CREATED',
    actor: 'Shri R. Venkatraman',
    actor_id: 'off-001',
    actor_name: 'Shri R. Venkatraman',
    actor_role: 'officer',
    entity_type: 'Tender',
    entity_id: 'tnd-001',
    target_entity: 'Tender',
    target_id: 'tnd-001',
    ip_address: '10.24.18.92',
    timestamp: new Date('2026-09-06T11:00:00Z').toISOString(),
    details: JSON.stringify({ tender_id: 'CPCL/MR/2026/MECH/8842', title: 'Annual Turnaround & Hydrocracker Maintenance' }),
  },
];

export const OfficerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [bids, setBids] = useState<Bid[]>([]);
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<{ totalTenders: number; activeTenders: number; totalBids: number; highRiskBids: number } | null>(null);
  const [filterRisk, setFilterRisk] = useState<string>('ALL');

  // Slide-over detail drawer state
  const [selectedBidForDetail, setSelectedBidForDetail] = useState<BidDetailItem | null>(null);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState<boolean>(false);

  // Chart state
  const [histogramData, setHistogramData] = useState<{ band: string; count: number }[]>([
    { band: '0-20', count: 2 },
    { band: '21-40', count: 4 },
    { band: '41-60', count: 8 },
    { band: '61-80', count: 18 },
    { band: '81-100', count: 32 },
  ]);

  const [riskData, setRiskData] = useState<{ name: string; value: number; color: string }[]>([
    { name: 'Low Risk', value: 65, color: '#0F766E' },
    { name: 'Medium Risk', value: 25, color: '#B7791F' },
    { name: 'High Risk', value: 10, color: '#B3261E' },
  ]);

  const [flaggedDocs, setFlaggedDocs] = useState<{ docType: string; count: number }[]>([
    { docType: 'GST Returns', count: 14 },
    { docType: 'Udyam Certificate', count: 9 },
    { docType: 'EPFO Clearance', count: 6 },
    { docType: 'PAN Card', count: 4 },
    { docType: 'ESIC Certificate', count: 2 },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      const [bidsRes, tendersRes, statsRes, logsRes] = await Promise.allSettled([
        apiClient.getAllBids(),
        apiClient.getTenders(),
        apiClient.getAdminDashboardStats(),
        apiClient.getAuditLogs(),
      ]);

      const fetchedBids = bidsRes.status === 'fulfilled' && bidsRes.value.length > 0 ? bidsRes.value : DEFAULT_BIDS;
      const fetchedTenders = tendersRes.status === 'fulfilled' ? tendersRes.value : [];
      const fetchedStats = statsRes.status === 'fulfilled' ? statsRes.value : null;
      const fetchedLogs = logsRes.status === 'fulfilled' && logsRes.value.length > 0 ? logsRes.value : DEFAULT_AUDIT_LOGS;

      setBids(fetchedBids);
      setTenders(fetchedTenders);
      setStats(fetchedStats);
      setAuditLogs(fetchedLogs.slice(0, 5));
    };
    fetchData();
  }, []);

  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const filteredBids = bids.filter((b) => {
    if (filterRisk === 'ALL') return true;
    return b.risk_level === filterRisk;
  });

  const getRiskCount = (risk: string) => {
    if (risk === 'ALL') return bids.length;
    return bids.filter((b) => b.risk_level === risk).length;
  };

  // Helper to parse machine JSON into human-readable action text
  const parseAuditDetails = (log: AuditLog) => {
    if (!log.details) return log.action.replace(/_/g, ' ');
    if (typeof log.details === 'string') {
      try {
        const parsed = JSON.parse(log.details);
        if (parsed.finalDecision) return `Marked bid as ${parsed.finalDecision}`;
        if (parsed.title) return `Created tender ${parsed.tender_id || ''} — ${parsed.title}`;
        if (parsed.score) return `Evaluated compliance: Score ${parsed.score}/100 (${parsed.recommendation || 'Evaluated'})`;
      } catch {
        return log.details;
      }
    }
    const d = log.details as any;
    if (d.finalDecision) return `Marked bid as ${d.finalDecision}`;
    if (d.title) return `Created tender ${d.tender_id || ''} — ${d.title}`;
    if (d.score) return `Evaluated compliance: Score ${d.score}/100 (${d.recommendation || 'Evaluated'})`;
    return log.action.replace(/_/g, ' ');
  };

  const panels = [
    { id: 'panel-kpi', label: 'KPI Overview' },
    { id: 'panel-queue', label: 'Bid Queue' },
    { id: 'panel-insights', label: 'AI Risk Analytics' },
    { id: 'panel-audit', label: 'Supervisory Trail' },
  ];

  return (
    <div className="snap-container min-h-screen bg-paper text-ink selection:bg-navy selection:text-paper relative">
      <ScrollProgressRail panels={panels} />

      {/* Panel 1: Header & KPI Overview */}
      <section id="panel-kpi" className="snap-panel min-h-screen flex flex-col justify-start px-4 sm:px-8 pt-20 pb-12 max-w-7xl mx-auto w-full space-y-8">
        <div className="bg-[#001428] text-paper rounded-3xl p-8 sm:p-10 shadow-elevated border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold block mb-2">
              Procurement &amp; Contracts Directorate &bull; Official Cockpit
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Procurement Officer Cockpit
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Supervisory dashboard for evaluating contractor dossiers, Rule 144(xi) compliance, and rendering formal qualification orders across CPCL Manali Refinery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative z-10">
            <Button variant="outline" size="sm" onClick={() => navigate('/tenders')} leftIcon={<Layers className="w-4 h-4" />}>
              Manage Tenders
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/logic')} leftIcon={<BookOpen className="w-4 h-4" />}>
              Logic
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate('/create-tender')} leftIcon={<FileSpreadsheet className="w-4 h-4" />}>
              Create Tender
            </Button>
          </div>
        </div>

        {/* Top-of-Dashboard KPI Row with Number Tickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-hairline shadow-subtle hover:shadow-card transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold">Active Tenders</span>
              <FileSpreadsheet className="w-4 h-4 text-navy" />
            </div>
            <div className="text-3xl font-bold font-mono text-navy">
              <NumberTicker value={stats?.activeTenders ?? (tenders.length || 12)} />
            </div>
            <p className="text-xs text-slate-500 mt-2">Published &amp; receiving bids</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-hairline shadow-subtle hover:shadow-card transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold">Bids Received</span>
              <Users className="w-4 h-4 text-sky-600" />
            </div>
            <div className="text-3xl font-bold font-mono text-sky-700">
              <NumberTicker value={stats?.totalBids ?? (bids.length || 48)} />
            </div>
            <p className="text-xs text-slate-500 mt-2">Automated AI checks in queue</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-hairline shadow-subtle hover:shadow-card transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold">High-Risk Flags</span>
              <AlertTriangle className="w-4 h-4 text-risk-high" />
            </div>
            <div className="text-3xl font-bold font-mono text-risk-high">
              <NumberTicker value={stats?.highRiskBids ?? 3} />
            </div>
            <p className="text-xs text-slate-500 mt-2">Requiring officer manual review</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-hairline shadow-subtle hover:shadow-card transition-all">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold">Avg Turnaround</span>
              <Clock className="w-4 h-4 text-verified" />
            </div>
            <div className="text-3xl font-bold font-mono text-verified">&lt; 3.5 hrs</div>
            <p className="text-xs text-slate-500 mt-2">OCR &amp; AI verification latency</p>
          </div>
        </div>

        {/* Commercial Revenue & Subscription Cockpit Summary Widget */}
        <RevenueAnalyticsWidget />
      </section>

      {/* Panel 2: Priority Bid Inspection Queue */}
      <section id="panel-queue" className="snap-panel min-h-screen flex flex-col justify-start px-4 sm:px-8 pt-20 pb-12 max-w-7xl mx-auto w-full space-y-6">
        {/* Panel Header + Thin KPI Strip */}
        <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 shadow-card border-t-4 border-t-navy">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-hairline">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold block mb-1">
                Priority Inspection Queue
              </span>
              <h2 className="font-display text-2xl font-bold text-ink">
                Pending Contractor Bid Proposals
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                3 tenders currently accepting bids across CPCL&apos;s mechanical, electrical, and chemical divisions
              </p>
            </div>

            {/* Risk filter tabs with numerical counts */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-full text-xs self-start md:self-auto">
              {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((risk) => (
                <button
                  key={risk}
                  onClick={() => setFilterRisk(risk)}
                  className={`px-3.5 py-1.5 rounded-full font-medium transition-all cursor-pointer ${
                    filterRisk === risk
                      ? 'bg-[#001428] text-white shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-navy hover:bg-slate-200/60'
                  }`}
                >
                  {risk === 'ALL' ? `All Bids (${getRiskCount('ALL')})` : `${risk === 'HIGH' ? 'High Risk' : risk === 'MEDIUM' ? 'Medium Risk' : 'Low Risk'} (${getRiskCount(risk)})`}
                </button>
              ))}
            </div>
          </div>

          {/* Thin KPI Strip under Panel Header */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 mb-6 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
            <div>
              <span className="text-slate-500 block font-mono text-[10px] uppercase">Total Pending</span>
              <strong className="text-slate-900 font-mono text-sm">12 Bids</strong>
            </div>
            <div>
              <span className="text-slate-500 block font-mono text-[10px] uppercase">High Risk Flags</span>
              <strong className="text-red-700 font-mono text-sm">3 Submissions</strong>
            </div>
            <div>
              <span className="text-slate-500 block font-mono text-[10px] uppercase">Avg Turnover</span>
              <strong className="text-slate-900 font-mono text-sm">₹5.6 Cr</strong>
            </div>
            <div>
              <span className="text-slate-500 block font-mono text-[10px] uppercase">Oldest Pending</span>
              <strong className="text-amber-700 font-mono text-sm">4 Days Ago</strong>
            </div>
          </div>

          {/* Swipeable 2-Card Mini-Carousel */}
          <div className="mt-4">
            <PendingBidsCarousel
              bids={filteredBids}
              onSelectBid={(bid) => {
                setSelectedBidForDetail(bid);
                setIsSlideOverOpen(true);
              }}
            />
          </div>

          {/* Secondary Supporting Progress Bar */}
          <div className="mt-6 pt-4 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="font-semibold text-slate-800">Verification Progress:</span>
              <span>34/40 documents verified across pending bids</span>
            </div>
            <div className="w-full sm:w-64 bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-600 h-full rounded-full transition-all duration-500" style={{ width: '85%' }} />
            </div>
          </div>
        </div>
      </section>

      {/* Panel 3: AI Risk Insights & Statistical Views (Horizontal Snap Gallery) */}
      <section id="panel-insights" className="snap-panel min-h-screen flex flex-col justify-start px-4 sm:px-8 pt-20 pb-12 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-amber-accent" />
              <h2 className="font-display text-2xl font-bold text-ink">
                AI Risk Analytics &amp; Vendor Intelligence
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Swipe or scroll horizontally to explore full-width analytical charts across vendor risk parameters
            </p>
          </div>

          {/* Carousel Slide Indicators */}
          <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                onClick={() => {
                  setActiveSlide(idx);
                  const container = document.getElementById('chart-gallery-container');
                  if (container) {
                    container.scrollTo({
                      left: idx * container.clientWidth,
                      behavior: 'smooth',
                    });
                  }
                }}
                className={`w-3 h-3 rounded-full transition-all cursor-pointer ${
                  activeSlide === idx ? 'bg-amber-500 w-6' : 'bg-slate-400 hover:bg-slate-600'
                }`}
                title={`Jump to Chart ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Horizontal Snap Scroll Gallery */}
        <div
          id="chart-gallery-container"
          onScroll={(e) => {
            const target = e.currentTarget;
            const index = Math.round(target.scrollLeft / target.clientWidth);
            if (index !== activeSlide) setActiveSlide(index);
          }}
          className="flex overflow-x-auto snap-x snap-mandatory gap-6 w-full h-[450px] scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent rounded-3xl"
        >
          <div className="snap-center shrink-0 w-full h-full">
            <ScoreHistogramChart data={histogramData} />
          </div>
          <div className="snap-center shrink-0 w-full h-full">
            <RiskBreakdownDonut data={riskData} />
          </div>
          <div className="snap-center shrink-0 w-full h-full">
            <FlaggedDocBarChart data={flaggedDocs} />
          </div>
        </div>
      </section>

      {/* Panel 4: Supervisory Audit Trail & Activity Overview */}
      <section id="panel-audit" className="snap-panel min-h-screen flex flex-col justify-start px-4 sm:px-8 pt-20 pb-12 max-w-7xl mx-auto w-full">
        <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 shadow-card border-t-4 border-t-amber-500">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-hairline">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-navy" />
              <div>
                <h3 className="font-display font-bold text-xl text-ink">Recent Supervisory Trail</h3>
                <p className="text-xs text-slate-500">Chronological timeline of automated AI compliance evaluations and officer actions</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/audit')}
              className="text-xs font-mono text-amber-accent font-semibold hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>View Full Audit Log</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Two-Column Split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Connected Vertical Timeline (2/3 width) */}
            <div className="lg:col-span-2 relative pl-6 border-l-2 border-slate-200 space-y-6">
              {auditLogs.map((log) => {
                const isExpanded = expandedLogId === log.id;
                const parsedText = parseAuditDetails(log);

                // Dot color & Lucide icon based on action type
                let dotColor = 'bg-slate-600';
                if (log.action.includes('QUALIFIED') || log.action.includes('PASS')) dotColor = 'bg-teal-600 ring-teal-200';
                else if (log.action.includes('TENDER')) dotColor = 'bg-amber-600 ring-amber-200';
                else if (log.action.includes('REJECT') || log.action.includes('FLAG')) dotColor = 'bg-red-600 ring-red-200';

                return (
                  <div key={log.id} className="relative group">
                    {/* Status Dot on Line */}
                    <div
                      className={`absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full ${dotColor} ring-4 ring-white shadow-sm transition-transform group-hover:scale-125`}
                    />

                    <div className="bg-slate-50 hover:bg-slate-100/80 p-4 rounded-2xl border border-slate-200/80 transition-all shadow-subtle">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">{parsedText}</span>
                        </div>

                        <div className="flex items-center gap-3 text-slate-500 font-mono text-[11px] shrink-0">
                          <span className="font-semibold text-slate-700">{log.actor}</span>
                          <span>&bull;</span>
                          <span>
                            {new Date(log.timestamp).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>

                      {/* Expandable Disclosure Drawer for Raw Machine Payload */}
                      <div className="mt-2 text-[11px]">
                        <button
                          onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                          className="text-slate-500 hover:text-slate-800 font-mono underline text-[10px] cursor-pointer"
                        >
                          {isExpanded ? 'Hide raw event payload ▲' : 'View raw event payload ▼'}
                        </button>

                        {isExpanded && (
                          <pre className="mt-2 p-3 bg-[#001428] text-amber-300 rounded-xl font-mono text-[10px] overflow-x-auto">
                            {typeof log.details === 'object' ? JSON.stringify(log.details, null, 2) : log.details}
                          </pre>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Column: Officer Activity This Week Mini Widget (1/3 width) */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500 font-semibold block mb-1">
                  Supervisory Insights
                </span>
                <h4 className="font-display font-bold text-base text-ink">Officer Activity This Week</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Weekly action volume across tender creation, verification, and qualification decrees
                </p>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span>Tenders Created</span>
                    <span className="font-bold text-navy">4 Tenders</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-navy h-full rounded-full" style={{ width: '80%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span>Bids Evaluated</span>
                    <span className="font-bold text-teal-700">12 Dossiers</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-teal-600 h-full rounded-full" style={{ width: '95%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-700 mb-1">
                    <span>Discrepancies Flagged</span>
                    <span className="font-bold text-red-700">3 Cases</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-red-600 h-full rounded-full" style={{ width: '30%' }} />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 text-[11px] text-slate-500">
                <span className="font-semibold text-slate-700">Audit Compliance:</span> 100% immutable event trail logged to MongoDB.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Right-Side Bid Inspection Slide-Over Panel */}
      <BidDetailSlideOver
        bid={selectedBidForDetail}
        isOpen={isSlideOverOpen}
        onClose={() => setIsSlideOverOpen(false)}
        onNavigateToReview={(bidId) => navigate(`/review/${bidId}`)}
      />
    </div>
  );
};
