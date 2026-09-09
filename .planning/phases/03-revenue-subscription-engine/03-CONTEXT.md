# Phase 3: Revenue & Subscription Engine - Context

**Gathered:** 2026-09-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 3 implements a full commercial revenue model for ComplyGeM. This encompasses a 3-tier subscription framework (`FREE_GOV`, `BUSINESS`, `ENTERPRISE`), Razorpay payment gateway integration with order creation and HMAC SHA256 webhook signature verification, a dedicated Bidder Subscription & Billing Console (`/subscription`), and platform-wide revenue analytics for Admin/Officers.
</domain>

<decisions>
## Implementation Decisions

### 1. Subscription Tiers & Feature Gates
- **D-01: Tiered Plan Architecture**:
  - `FREE_GOV` (₹0/month): 3 bid submissions/month, basic OCR document validation, standard email support.
  - `BUSINESS` (₹4,999/month): 25 bid submissions/month, full AI OCR extraction, priority evaluation processing, advanced GFR discrepancy alerts.
  - `ENTERPRISE` (₹14,999/month): Unlimited bid submissions, dedicated REST API key access, custom GFR 151 rule engine, dedicated CPCL account manager.
- **D-02: Usage Counter & Entitlement Guard**: Backend tracks monthly bid usage per organization/bidder and enforces tier limits on bid submission attempts.

### 2. Payment Gateway & Transaction Flow
- **D-03: Razorpay Integration**:
  - Client-side Razorpay Checkout Modal integrated in `bidder-portal`.
  - Backend payment endpoints in Express (`/api/v1/payments`):
    - `POST /create-order`: Initializes Razorpay order with amount and currency (INR).
    - `POST /verify-payment`: Verifies HMAC SHA256 signature (`razorpay_order_id` + `|` + `razorpay_payment_id`). Updates user subscription tier instantly upon verification.
    - `POST /webhook`: Express webhook handler for asynchronous Razorpay events (`payment.captured`, `subscription.charged`).

### 3. Subscription & Billing Console UI
- **D-04: Dedicated Bidder Subscription Console**:
  - Route `/subscription` added to `bidder-portal`.
  - Interactive plan comparison cards, active subscription badge, real-time bid usage progress meter, payment history table, and downloadable PDF invoice simulation.
- **D-05: Admin Revenue Analytics**:
  - Admin/Officer dashboard revenue widget displaying Monthly Recurring Revenue (MRR), total active subscribers by tier, and real-time transaction audit log.

### the agent's Discretion
- Razorpay mock mode fallback for offline/test environments without active API keys.
- Micro-animations and billing toggle (Monthly vs Annual with 20% discount).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

- `.planning/PROJECT.md` — Project vision and monetization pillar scope.
- `.planning/ROADMAP.md` — Milestone 2 roadmap and Phase 3 deliverables.
- `backend/src/models/user.model.js` — User schema and role attributes.
- `backend/src/app.js` — Express router mounting structure.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/bidder-portal/src/components/common/Button.tsx` — Button variants for tier selection.
- `frontend/bidder-portal/src/components/common/Badge.tsx` — Status badges for active tiers.
- `backend/src/utils/asyncHandler.js` & `ApiResponse.js` — Standardized backend controller wrappers.

### Integration Points
- `backend/src/controllers/bid.controller.js` — Enforce subscription tier monthly bid limit before accepting submissions.
- `frontend/bidder-portal/src/App.tsx` — Add `/subscription` route and header navigation link.
- `frontend/officer-dashboard/src/pages/OfficerDashboard.tsx` — Integrate Revenue Analytics widget.

</code_context>

<specifics>
## Specific Ideas

- Institutional Invoice Receipt: Clean printable CPCL/GeM GST invoice layout with tax breakdowns (CGST 9% + SGST 9%).
- Live usage progress bar with color shifts (green under 70%, orange 70-90%, red at 100% capacity).

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed strictly within Phase 3 scope.

</deferred>

---

*Phase: 03-revenue-subscription-engine*
*Context gathered: 2026-09-09*
