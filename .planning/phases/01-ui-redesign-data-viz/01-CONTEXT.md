# Phase 1: UI Redesign & Data Visualization — Phase Context

## Executive Summary
Phase 1 transforms the ComplyGeM frontend and backend reporting into a modern, institutional government procurement portal. Grounded in the design system and data visualization specs provided in `UI-Redesign-Design-System.md` and `Data-Visualization-Statistics.md`, this phase implements editorial typography, paper/navy styling, scroll-snap panels, rich MagicUI primitives, and visual compliance analytics across public landing pages, admin dashboards, and bidder dashboards.

---

## 1. Locked Decisions & Specifications

### 1.1 Color System & Aesthetic Direction
- **Theme**: Institutional modern (Digital India / UMANG era — trustworthy, data-dense, clean).
- **Primary Color Tokens**:
  - Ink: `#101828` (Primary text & headlines)
  - Navy: `#0B1F3A` (Header, hero background, brand container)
  - Deep Navy: `#081527` (Footer, admin dark sidebar)
  - Paper: `#F6F4EE` (Warm off-white background for pages)
  - Surface: `#FFFFFF` (Card & panel containers)
  - Amber Accent: `#C8850F` (CTAs, active states, highlighted stats — gold seal tone)
  - Verified Teal: `#0F766E` (Compliant / verified status)
  - Risk High Red: `#B3261E` (High risk / flagged)
  - Risk Medium Brown-Amber: `#B7791F` (Medium risk)
  - Border Hairline: `#E4E0D5` (Paper dividers)

### 1.2 Typography System
- **Display / Headlines**: **Fraunces** (Google Fonts, serif, weight 500-600)
- **Body & Labels**: **IBM Plex Sans** (tabular figures enabled: `font-variant-numeric: tabular-nums`)
- **Multilingual Support**: **IBM Plex Sans Devanagari** (for Hindi toggle)

### 1.3 Layout & Scroll-Snap Architecture
- **Section-Level Scroll Snap**: Applied at full section/panel level (`scroll-snap-type: y mandatory`, `scroll-snap-align: start`, `scroll-snap-stop: always`).
- **Internal Card Flow**: Horizontal scroll snap for carousels within vertical panels (`overflow-x: auto`, `scroll-snap-type: x mandatory`).
- **Right Dot Navigation Rail**: Interactive dot indicator showing active panel scroll state.
- **Orchestrated Entrance**: `IntersectionObserver` triggering `.is-active` class per panel entry (respecting `prefers-reduced-motion`).

### 1.4 MagicUI Component Allocations
1. **Number Ticker**: KPI overview statistics (Tenders Published, Active Bids, Avg Score, Turnaround Time).
2. **Animated Circular Progress Bar**: Compliance scores (0-100) and document completeness.
3. **Bento Grid**: Admin overview dashboard grid.
4. **Marquee**: Latest tender notice ticker on public landing page.
5. **Animated Beam**: Document → OCR → AI Check → Gov Records → Score pipeline visualization.
6. **Orbiting Circles**: Integrated Gov APIs (Udyam, GSTN, PAN, EPFO, ESIC, DigiLocker).
7. **Dot Pattern**: Subtle grid texture on Navy backgrounds.
8. **Shimmer Button**: Primary action CTAs ("Publish Tender", "Submit Bid").
9. **Animated List**: Live notification feed and flagged items.

### 1.5 Data Visualization & Analytics Suite
- **Admin Dashboard**:
  - Top Bento KPI row with Number Tickers & sparkline trends.
  - Tender Status Funnel & Kanban board.
  - Bid review table with inline circular score rings & risk left-border strips.
  - AI Insights Panel: Score distribution histogram, risk breakdown donut, most common flagged doc bar chart, AI shortlist ranking table.
- **Bidder Dashboard**:
  - My Compliance Snapshot: Large circular score gauge + explainable field-level confidence chips.
  - Bid Status Timeline: Stepper corresponding to BullMQ job states (Submitted → OCR → AI Verified → Officer Decision).
  - Document Vault Health: Interactive status tiles (verified, expiring, missing) + reuse badge.
- **Backend Analytics Namespace**:
  - New route namespace `/api/v1/analytics` (`analytics.controller.js`, `analytics.service.js`) using MongoDB aggregation pipelines for dashboard metrics.

---

## 2. Verification Criteria
- All screens pass 4.5:1 contrast requirements and support keyboard navigation focus states.
- Animations gracefully fall back under `prefers-reduced-motion`.
- Dashboard numbers count up smoothly when scrolled into view.
- `/api/v1/analytics` endpoint delivers aggregated data for histograms, donuts, and KPI tickers.
