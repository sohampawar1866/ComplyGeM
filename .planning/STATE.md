# Project State — ComplyGeM

## Current Status
- **Milestone**: Milestone 2 (Vigilance Escalation & Revenue Model)
- **Active Phase**: Phase 3 (Revenue & Subscription Engine)
- **Phase Status**: Phase Context Gathered (`.planning/phases/03-revenue-subscription-engine/03-CONTEXT.md` locked)

## Phase Roadmap Tracking
- [x] Phase 1: UI Redesign & Data Visualization
  - Context: Locked (`.planning/phases/01-ui-redesign-data-viz/01-CONTEXT.md`)
  - Plans: Executed & Verified (`01-01`, `01-02`, `01-03`, `01-04`)
  - UAT Verification: Passed (`.planning/phases/01-ui-redesign-data-viz/01-UAT.md`)
- [x] Phase 1.1: UI Design Refinement & Layout Overhaul
  - Context: Locked (`.planning/phases/01.1-ui-refinement/1.1-CONTEXT.md`)
  - Plans: Executed & Verified (`1.1-01`, `1.1-02`)
  - Phase Verification: Passed (`.planning/phases/01.1-ui-refinement/1.1-VERIFICATION.md`)
- [x] Phase 2: Vigilance Escalation & Debarment Registry
  - Context: Locked (`.planning/phases/02-vigilance-escalation-debarment-registry/02-CONTEXT.md`)
  - Plans: Executed & Verified (`02-01-PLAN.md`, `02-02-PLAN.md`, `02-03-PLAN.md`)
- [x] Phase 3: Revenue & Subscription Engine
  - Context: Locked (`.planning/phases/03-revenue-subscription-engine/03-CONTEXT.md`)
  - Plans: Executed & Verified (`03-01-PLAN.md`, `03-02-PLAN.md`, `03-03-PLAN.md`)
  - Summary: Created (`.planning/phases/03-revenue-subscription-engine/03-SUMMARY.md`)
- [x] Phase 4: Admin Cockpit UI Overhaul & Density Fixes
  - Context: Locked (`.planning/phases/04-admin-cockpit-ui-fixes/04-CONTEXT.md`)
  - Plans: Executed & Verified (`04-01-PLAN.md`, `04-02-PLAN.md`, `04-03-PLAN.md`)
  - Summary: Created (`.planning/phases/04-admin-cockpit-ui-fixes/04-SUMMARY.md`)




## Key Technical Decisions
- **Vigilance Escalation**: Dual-trigger system (Officer manual escalation + auto-flagging on score < 50 / Rule 144(xi) land border failure).
- **CVO Workflow**: 3-Stage Process (`Escalated` → `Show Cause Notice Issued` → `Final Decree`).
- **Debarment Rules (GFR 151)**: Tiered severity codes (Code A: 2 yr for forgery, Code B: 1 yr for false MII, Code C: 3 yr for land border violation, Code D: caution notice).
- **Debarment Enforcement**: Hard Block + Badge — auto-block bid submission for debarred vendors and display red GFR 151 warning banner.


