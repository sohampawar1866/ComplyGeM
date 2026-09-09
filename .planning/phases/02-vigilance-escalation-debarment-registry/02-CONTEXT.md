# Phase 2: Vigilance Escalation & Debarment Registry - Context

**Gathered:** 2026-09-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 2 implements a human-gated fraud escalation workflow for Procurement Officers and Chief Vigilance Officers (CVO), an internal debarment/blacklist registry compliant with GFR 151 rules, a 3-stage Show Cause Notice workflow, and hard block proposal enforcement for debarred vendors in the ComplyGeM portal.
</domain>

<decisions>
## Implementation Decisions

### 1. Vigilance Escalation Trigger & CVO Workflow
- **D-01: Dual-Trigger Escalation System**: Bids can be manually escalated to Vigilance by a Procurement Officer from the Inspection Workbench, AND system auto-flags/routes bids to CVO when risk score is High (< 50) or when statutory violations occur (Rule 144(xi) land-border failure or forged GSTIN/PAN).
- **D-02: 3-Stage CVO Decision Workflow**: Formal 3-stage progression for all escalated dossiers: `Escalated` → `Show Cause Notice Issued` (with 7-day response window for bidder) → `Final Decree` (`Debarred`, `Cleared`, or `Cautioned`).

### 2. Debarment Registry & GFR 151 Rules
- **D-03: Tiered GFR 151 Severity Codes & Durations**:
  - `Code A`: Forged/Fraudulent Documents (2-Year Debarment)
  - `Code B`: Misrepresentation of Make-in-India / Class-I Local Content (1-Year Debarment)
  - `Code C`: Non-Disclosure of Land Border Sharing / Rule 144(xi) (3-Year Debarment)
  - `Code D`: Minor Discrepancy / Caution Notice (Warning - 0 months)
- **D-04: Hard Block + Visual Warning Banner**: Debarred vendors are automatically blocked from submitting proposals on ANY new tender in the Bidder Portal, and a red "Debarred under GFR 151" warning banner is displayed across their dashboard, profile, and active tender views.

### 3. CVO Vigilance Console & Audit Trail
- **D-05: Dedicated CVO Console Page**: Create `/officer/vigilance` management view in the Officer Dashboard to track open escalations, pending show cause responses, active debarment orders, and exportable audit trails.

### the agent's Discretion
- Database schema modeling for `VigilanceEscalation`, `DebarmentRecord`, and `ShowCauseNotice`.
- Micro-animations and layout details for the CVO Vigilance Console.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

- `.planning/PROJECT.md` — Core vision, primary stakeholders, and vigilance pillar scope.
- `.planning/ROADMAP.md` — Phase 2 milestone definition and goals.
- `docs/UserFlow.md` — Role-based permissions (`PROCUREMENT_OFFICER`, `ADMIN`/`CVO`).
- `backend/src/models/user.model.js` — User role enums and credentials.
- `backend/src/models/auditLog.model.js` — Audit trail schema.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/officer-dashboard/src/pages/AuditLogs.tsx` — Reusable table layout and filter chips for audit log trail.
- `frontend/officer-dashboard/src/components/common/Badge.tsx` — Status badge variants (`compliant`, `discrepancy`, `flagged`).
- `backend/src/models/auditLog.model.js` & `backend/src/controllers/analytics.controller.js` — Audit logging & analytics aggregation.

### Established Patterns
- Express asyncHandler & ApiResponse / ApiError pattern across backend controllers.
- React Router ProtectedRoute with role-based navigation in `officer-dashboard`.

### Integration Points
- `backend/src/controllers/bid.controller.js` — Block bid submission if bidder's GSTIN/PAN is listed in `DebarmentRecord` with active status.
- `frontend/officer-dashboard/src/pages/BidReviewWorkbench.tsx` — Add "Escalate to Vigilance / CVO" action button.
- `frontend/officer-dashboard/src/App.tsx` — Add `/officer/vigilance` route.

</code_context>

<specifics>
## Specific Ideas

- Institutional GFR 151 debarment badge: Red badge with GFR rule citation and official seal.
- Show Cause Notice drawer/modal: Rich text response view for CVO and Bidder.

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed strictly within Phase 2 scope.

</deferred>

---

*Phase: 02-vigilance-escalation-debarment-registry*
*Context gathered: 2026-09-09*
