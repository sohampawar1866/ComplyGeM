# Phase 04: Admin Cockpit UI Overhaul & Density Fixes — Context

## Goal & Domain Boundary
Overhaul the Procurement Officer Admin Cockpit UI (`frontend/officer-dashboard`) to fix sparse layout density, scroll-snap traps, navbar truncation, unparsed JSON audit logs, and static charts. Implement a high-density, command-center aesthetic with horizontal snap chart carousels, connected event timelines, inline KPI strips, and rich visual hierarchy.

---

## Canonical References
- `file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/Development%20MD%20Files/Admin%20Cockpit%20UI%20Fixes.md` — Authoritative UI audit & exact layout specifications
- `file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/frontend/officer-dashboard/src/pages/OfficerDashboard.tsx` — Main Officer Cockpit entry page
- `file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/frontend/officer-dashboard/src/components/common/Header.tsx` — Admin Header / Navbar component
- `file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/frontend/officer-dashboard/src/components/dashboard/BidsTable.tsx` — Pending Bids Queue component
- `file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/frontend/officer-dashboard/src/components/dashboard/RiskAnalytics.tsx` — Risk Analytics chart panel
- `file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/frontend/officer-dashboard/src/components/dashboard/AuditLogTimeline.tsx` — Supervisory Audit Trail component

---

## Key Technical & Design Decisions

### 1. Panel Layout Architecture & Density System
- **Min-Height & Top Alignment**: Replace fixed `height: 100vh` + `justify-content: center` with `min-height: 100vh`, `justify-content: flex-start`, and generous padding (`80px clamp(24px, 6vw, 96px)` with `gap: 32px`).
- **Header Block + KPI Strip Pattern**: Every panel will feature an eyebrow/heading, a 1-line plain-language description, and a thin inline KPI stat strip (3–4 small key metrics) directly below the header.
- **Two-Column Panel Merging**: Merge lighter widgets (e.g. Audit Trail paired with an "Officer Activity This Week" mini chart) into balanced 2-column panel layouts to eliminate empty whitespace.

### 2. Navbar & Officer Header Modernization
- **Text Truncation Fix**: Responsive text handling for "Procurement & Contracts Division" (`12px` uppercase caption weight, wrapping/hiding cleanly below `1280px`).
- **Nav Item Grouping**: Hairline vertical dividers separating operational links (`Cockpit`, `Tenders`) from oversight links (`Verification Logic`, `Vigilance CVO`, `Audit Trail`, `Revenue MRR`).
- **Badge Indicators**:
  - `Vigilance CVO`: Red badge with count `(2)`, tooltip "2 cases awaiting officer review".
  - `Revenue MRR`: Live figure inline (`Revenue MRR ₹4.2L`).
- **Active Tab Styling**: 3px bottom accent line in `--color-accent-amber`.
- **Bar Elevation**: Box shadow `0 1px 0 rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.03)` over dark navy.
- **Profile Block**: Avatar circle with initials ("RK" on navy) next to officer name.
- **Primary CTA**: Shimmer Button effect on "New Tender".

### 3. Pending Contractor Bids Queue Panel
- **Top KPI Strip**: `Total Pending: 12` | `High Risk: 3` | `Avg Turnover: ₹5.6Cr` | `Oldest Pending: 4 days`.
- **Filter Pills**: Include counts on pills — `All Bids (12)`, `High Risk (3)`, `Medium Risk (5)`, `Low Risk (4)`.
- **GSTIN Display**: Fix data binding to show real/masked GSTIN format (`33AAACA1234F1Z5`).
- **Table Width & Row Spacing**: Expand table to full panel width with `20px 24px` row padding.
- **Secondary Strip**: Bottom progress bar showing "Documents Verified: 34/40 across pending bids".
- **Card Accent**: 4px top accent border in navy/amber.

### 4. AI Risk Analytics & Vendor Intelligence Panel
- **Horizontal Snap Gallery**: Transform from 3 small static cards into a full-width horizontally-snapped carousel (`scroll-snap-type: x mandatory`).
- **Slide 1 — Bidder Score Distribution**: Full-width bar chart with direct numeric labels on top of bars + 1-line AI summary note.
- **Slide 2 — Risk Share Breakdown**: Full-width donut chart with inner segment percentages and central total count ("58 Total").
- **Slide 3 — Top Flagged Document Types**: Horizontal bar chart with direct end-of-bar counts and severity color-coding.
- **Navigation Affordance**: Slide indicator dots (`● ○ ○`) at top right of the panel.

### 5. Supervisory Audit Trail Panel
- **Human-Readable Parsing**: Parse raw JSON into friendly strings (e.g. `{"finalDecision":"Qualified"}` → *"Marked bid as Qualified"*), with an expandable "View raw event" drawer for machine data.
- **Connected Vertical Timeline**: Thin vertical line with colored status dots (`--color-border` line, amber/teal/red/navy dots based on action type).
- **Action Icons**: Distinct Lucide icons per event type (file-plus, check-circle, upload, shield-check).
- **Two-Column Merged Layout**: Paired with an "Officer Activity This Week" mini action count widget on the side.

---

## Verification Plan

### Automated Verification
- `npm run build` inside `frontend/officer-dashboard` to verify TypeScript types and JSX compilation without errors.

### Manual Verification (Browser Subagent)
- Launch Officer Dashboard on `http://localhost:5174`.
- Verify Navbar layout at various viewport widths (confirm no text truncation).
- Scroll through snap panels and verify:
  1. Top-aligned layout with KPI strips.
  2. Bids Table with count badges and GSTIN binding.
  3. Horizontal snap chart carousel with slide dots.
  4. Connected vertical audit log timeline with human-readable text.

---

## State Record
- **Phase**: 04
- **Slug**: `04-admin-cockpit-ui-fixes`
- **Status**: Context Locked — Ready for Planning
