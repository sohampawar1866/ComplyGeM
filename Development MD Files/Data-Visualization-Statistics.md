# Data Visualization & Statistics — Admin + Bidder Dashboards

Goal: replace raw text/tables with visual representations wherever a number, trend, or comparison is being communicated, using the color system and component mapping from `UI-Redesign-Design-System.md`. Every chart below ties back to fields already in your schemas (Bid, Tender, ComplianceReport, Document, GovRecord) — nothing here requires new backend data you don't already have.

---

## 1. Admin Side — Statistical Views

### 1.1 Top-of-Dashboard KPI Row (Number Ticker + Bento Grid)
| Metric | Source | Visual |
|---|---|---|
| Total Active Tenders | `Tender.status = published` count | Large Number Ticker |
| Total Bids Received (this month) | `Bid` count grouped by `submittedAt` | Number Ticker + small sparkline trend |
| Average Compliance Score | `ComplianceReport.overallScore` avg | Number Ticker + circular gauge |
| High-Risk Bids Pending Review | `ComplianceReport.riskLevel = High` + `finalDecision = Pending` | Number Ticker, amber/red accent, pulsing if > threshold |
| Avg. Verification Turnaround Time | timestamp delta: `submittedAt` → `ComplianceReport.generatedAt` | Number Ticker (e.g. "4.2 hrs") |

### 1.2 Tender Pipeline Visualization
- **Funnel chart**: Published → Bids Received → Under Review → Shortlisted → Awarded (shows drop-off at each stage per tender or aggregated across all tenders this quarter)
- **Kanban-style status board** (already implied by your tabs) but with a **count badge + mini progress bar** per column instead of plain text

### 1.3 Bid Review Queue — Per-Row Visual Encoding
Instead of a plain table:
- **Circular score ring** (0–100) inline per row, color-coded via `--color-verified` / `--color-risk-medium` / `--color-risk-high`
- **Risk left-border strip** on each row (thin colored bar, not full-row tinting — keeps table scannable)
- **Document completeness bar**: small horizontal stacked bar showing verified vs mismatch vs missing document count per bid, at a glance before opening the detail view

### 1.4 AI Insights Panel (Per Tender, After Deadline)
- **Score distribution histogram**: how many bidders scored in each band (0–20, 21–40...81–100) — instantly shows if a tender attracted mostly strong or weak bidders
- **Risk breakdown donut**: Low / Medium / High risk share of total bidders
- **Most common flagged document type** — horizontal bar chart (e.g. "GST Returns mismatch: 14 bidders", "Udyam expired: 6 bidders") — this is one of the most useful admin-facing charts since it tells them *what's actually going wrong* across the vendor pool, not just who failed
- **AI Shortlist ranking table** with score bars inline (like a leaderboard, not a plain list)

### 1.5 Cross-Tender Trend Analytics (Time Series)
- **Line chart**: average compliance score trend across tenders over months — useful to show "is vendor quality improving over time"
- **Line chart**: number of tenders published vs number closed per month (throughput)
- **Stacked area chart**: bid volume by document-issue category over time (are GST issues going up or down platform-wide)

### 1.6 Vigilance/Escalation Queue (from Phase 2 fraud-redesign doc)
- **Case status board**: Flagged → Officer Reviewing → Referred → Resolved, as a horizontal stepper per case
- **Repeat-offender indicator**: small badge showing bidder's historical flag count across all tenders (ties to the "pattern of behavior" fraud idea) — a simple bar sparkline of their score across past bids

### 1.7 Revenue/Subscription Analytics (if private-tier ships)
- **MRR/ARR ticker** and **subscription tier breakdown donut** (Government / Business / Enterprise)
- **Usage-vs-limit bars** per organization (e.g. AI verification calls used this billing cycle)

---

## 2. Bidder Side — Statistical Views

### 2.1 My Compliance Snapshot (Hero Panel)
- **Large circular gauge**: latest bid's overall score, with the risk label written out beside it (never color alone)
- **Field-level confidence chips** below the gauge: small pills per document type showing match confidence (e.g. "PAN: 98% ✓", "Udyam: Not found ⚠") — this is the "explainable AI" feature from earlier, rendered visually instead of as a paragraph

### 2.2 My Bids Overview
- **Status funnel/timeline** per bid: Submitted → OCR → AI Verified → Officer Decision, shown as a horizontal stepper with the current stage highlighted (ties directly to your BullMQ job pipeline — each stage lights up as the job progresses)
- **Win/participation stats**: total tenders bid on, win rate %, average score across all bids — small stat row, gives bidders a sense of their own track record (this is the positive, opt-in version of "tracking performance," unlike the credit-score idea)

### 2.3 Document Vault Health
- **Status grid**: one tile per required document type (GST, PAN, Udyam, etc.), each showing: uploaded / verified / expiring soon / missing, with a small countdown for anything nearing expiry (e.g. GST return due date, Udyam renewal)
- **Reuse indicator**: "This document has been reused across 5 tenders" — small badge, reinforces the "upload once" UX feature

### 2.4 Score History Trend
- **Line chart**: bidder's own compliance score across their last N bids over time — helps a genuine vendor see if they're improving (directly supports the "self-improvement" UX idea instead of a punitive framing)

### 2.5 Tender Discovery Stats
- **Relevance-matched tenders**: small "X new tenders match your category" counter on the dashboard entry
- **Deadline urgency bar**: for tenders they've started but not submitted, a horizontal countdown bar (color shifts amber → red as deadline nears)

---

## 3. Chart-to-Library Mapping

| Visual | Recommended Library |
|---|---|
| Number tickers | MagicUI Number Ticker |
| Circular score gauge | MagicUI Animated Circular Progress Bar, or `recharts` RadialBarChart |
| Line/area/bar/funnel/donut charts | `recharts` (simplest, good defaults) or `tremor` (pre-styled dashboard blocks, faster to ship for a hackathon) |
| Histograms (score distribution) | `recharts` BarChart with binned data computed server-side |
| Sparkiness/inline trend in table rows | `recharts` tiny `<Sparklines>` or a lightweight custom SVG (keep these dependency-free, they're small) |
| Timeline/stepper (bid status) | Custom component using your existing status enum — no chart library needed, just styled flex/border connectors per the Animated Beam pattern |
| Heatmap (optional: bid submissions by hour/day, useful for the "duplicate/anomaly detection" fraud feature) | `recharts` custom grid or `@nivo/heatmap` if you want something more polished |

---

## 4. Backend Support Needed for These Views

Most of this is aggregation you can do directly with MongoDB's aggregation pipeline rather than new schemas:

```js
// Example: score distribution histogram for a tender
ComplianceReport.aggregate([
  { $match: { bid: { $in: bidIdsForTender } } },
  { $bucket: {
      groupBy: "$overallScore",
      boundaries: [0, 20, 40, 60, 80, 100],
      default: "100+",
      output: { count: { $sum: 1 } }
  }}
]);
```

```js
// Example: most common flagged document type across a tender
ComplianceReport.aggregate([
  { $match: { bid: { $in: bidIdsForTender } } },
  { $unwind: "$documentChecks" },
  { $match: { "documentChecks.status": { $ne: "matched" } } },
  { $group: { _id: "$documentChecks.docType", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);
```

Consider adding a lightweight **`/analytics` route namespace** (`analytics.controller.js`, `analytics.service.js`) that precomputes and caches these aggregations (Redis, 5–10 min TTL) so dashboard panels load instantly rather than re-running aggregation on every page view.

---

## 5. Priority Order (If Time-Constrained for SIH Demo)

1. Admin KPI row + bidder compliance gauge (highest visual impact, lowest build cost)
2. Score distribution histogram + flagged-document bar chart (shows AI is doing real analytical work, big judging point)
3. Bid status stepper/timeline (ties visibly to your BullMQ pipeline, good live-demo moment)
4. Everything else (trend lines, subscription analytics) as stretch goals if time allows
