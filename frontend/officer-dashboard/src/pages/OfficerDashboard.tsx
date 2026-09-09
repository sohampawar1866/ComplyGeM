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

export const OfficerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [bids, setBids] = useState<Bid[]>([]);
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<{ totalTenders: number; activeTenders: number; totalBids: number; highRiskBids: number } | null>(null);
  const [filterRisk, setFilterRisk] = useState<string>('ALL');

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
      try {
        const [allBids, allTenders, adminStats, logs] = await Promise.all([
          apiClient.getAllBids(),
          apiClient.getTenders(),
          apiClient.getAdminDashboardStats(),
          apiClient.getAuditLogs(),
        ]);
        setBids(allBids);
        setTenders(allTenders);
        setStats(adminStats);
        setAuditLogs(logs.slice(0, 5));
      } catch (err) {
        console.error("Failed to load officer dashboard data", err);
      }
    };
    fetchData();
  }, []);

  const filteredBids = bids.filter((b) => {
    if (filterRisk === 'ALL') return true;
    return b.risk_level === filterRisk;
  });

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
      <section id="panel-kpi" className="snap-panel flex flex-col justify-center px-4 sm:px-8 py-10 max-w-7xl mx-auto w-full space-y-8">
        <div className="bg-navy text-paper rounded-3xl p-8 sm:p-10 shadow-elevated border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold block mb-2">
              Procurement &amp; Contracts Directorate &bull; Official Cockpit
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Procurement Officer Cockpit
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Supervisory dashboard for evaluating contractor dossiers, Rule 144(xi) compliance, and rendering formal qualification orders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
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
      <section id="panel-queue" className="snap-panel flex flex-col justify-center px-4 sm:px-8 py-10 max-w-7xl mx-auto w-full">
        <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-hairline">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold block mb-1">
                Priority Inspection Queue
              </span>
              <h2 className="font-display text-2xl font-bold text-ink">
                Pending Contractor Bid Proposals
              </h2>
            </div>

            {/* Risk filter tabs */}
            <div className="flex items-center gap-1 bg-paper p-1 rounded-full text-xs">
              {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((risk) => (
                <button
                  key={risk}
                  onClick={() => setFilterRisk(risk)}
                  className={`px-3.5 py-1.5 rounded-full font-medium transition-all cursor-pointer ${
                    filterRisk === risk
                      ? 'bg-navy text-paper shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-navy'
                  }`}
                >
                  {risk === 'ALL' ? 'All Bids' : `${risk} Risk`}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-hairline text-slate-500 font-mono uppercase text-[10px]">
                  <th className="pb-3 font-semibold">Bidder Entity</th>
                  <th className="pb-3 font-semibold">Target Tender</th>
                  <th className="pb-3 font-semibold">Turnover</th>
                  <th className="pb-3 font-semibold">MII %</th>
                  <th className="pb-3 font-semibold">Compliance Gauge</th>
                  <th className="pb-3 font-semibold">Risk Level</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {filteredBids.map((bid) => {
                  const riskBorder =
                    bid.risk_level === 'HIGH'
                      ? 'border-l-4 border-l-risk-high'
                      : bid.risk_level === 'MEDIUM'
                      ? 'border-l-4 border-l-risk-medium'
                      : 'border-l-4 border-l-verified';

                  return (
                    <tr key={bid.id} className={`hover:bg-paper/50 transition-colors ${riskBorder}`}>
                      <td className="py-4 pl-3 pr-4">
                        <div className="font-bold text-slate-900 text-sm">{bid.company_name}</div>
                        <div className="font-mono text-[11px] text-slate-500">GSTIN: {bid.gstin}</div>
                      </td>
                      <td className="py-4 pr-4">
                        <div className="font-medium text-slate-800 line-clamp-1 max-w-xs">
                          {bid.tender_title || bid.tender_number}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">{bid.tender_number}</div>
                      </td>
                      <td className="py-4 pr-4 font-mono font-semibold text-slate-800">
                        {formatINR(bid.annual_turnover)}
                      </td>
                      <td className="py-4 pr-4 font-mono font-semibold text-amber-accent">
                        {bid.make_in_india_pct}%
                      </td>
                      <td className="py-4 pr-4">
                        <CircularProgressBar value={bid.compliance_score || 85} size={48} strokeWidth={5} riskLevel={bid.risk_level} />
                      </td>
                      <td className="py-4 pr-4">
                        <Badge
                          variant={
                            bid.risk_level === 'LOW' ? 'compliant' : bid.risk_level === 'MEDIUM' ? 'flagged' : 'discrepancy'
                          }
                          size="sm"
                        >
                          {bid.risk_level || 'REVIEW'}
                        </Badge>
                      </td>
                      <td className="py-4 text-right pr-2">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => navigate(`/review/${bid.id}`)}
                            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                          >
                            Inspect
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Panel 3: AI Risk Insights & Statistical Views */}
      <section id="panel-insights" className="snap-panel flex flex-col justify-center px-4 sm:px-8 py-10 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-amber-accent" />
          <h2 className="font-display text-2xl font-bold text-ink">
            AI Risk Analytics &amp; Vendor Intelligence
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ScoreHistogramChart data={histogramData} />
          <RiskBreakdownDonut data={riskData} />
          <FlaggedDocBarChart data={flaggedDocs} />
        </div>
      </section>

      {/* Panel 4: Supervisory Audit Trail */}
      <section id="panel-audit" className="snap-panel flex flex-col justify-center px-4 sm:px-8 py-10 max-w-7xl mx-auto w-full">
        <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 shadow-card">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-hairline">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-navy" />
              <h3 className="font-display font-bold text-xl text-ink">Recent Supervisory Trail</h3>
            </div>
            <button
              onClick={() => navigate('/audit')}
              className="text-xs font-mono text-amber-accent font-semibold hover:underline cursor-pointer"
            >
              View Full Audit Log &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-paper border border-hairline gap-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-800 mr-2">{log.action.replace(/_/g, ' ')}</span>
                  <span className="text-slate-600">{log.details}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500 font-mono text-[11px] shrink-0">
                  <span>{log.actor}</span>
                  <span>&bull;</span>
                  <span>
                    {new Date(log.timestamp).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
