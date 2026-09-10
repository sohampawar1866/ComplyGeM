---
status: testing
phase: 03-revenue-subscription-engine
source:
  - .planning/phases/03-revenue-subscription-engine/03-01-SUMMARY.md
  - .planning/phases/03-revenue-subscription-engine/03-02-SUMMARY.md
  - .planning/phases/03-revenue-subscription-engine/03-03-SUMMARY.md
started: 2026-09-09T06:07:35Z
updated: 2026-09-09T06:07:35Z
---

## Current Test

number: 1
name: Cold Start Smoke Test
expected: |
  Backend server (http://localhost:8000), Bidder Portal (http://localhost:5173), and Officer Dashboard (http://localhost:5174) start cleanly without process or compile errors. Primary endpoints return valid data.
awaiting: user response

## Tests

### 1. Cold Start Smoke Test
expected: Backend server (http://localhost:8000), Bidder Portal (http://localhost:5173), and Officer Dashboard (http://localhost:5174) start cleanly without process or compile errors. Primary endpoints return valid data.
result: [pending]

### 2. Subscription Quota Guard Enforcement
expected: Non-admin bidder submitting a bid past their tier limit (e.g. 3 bids on FREE_GOV) receives an HTTP 402 Payment Required response prompting plan upgrade.
result: [pending]

### 3. Bidder Subscription Console & Usage Meter
expected: Navigating to /subscription in Bidder Portal renders active plan badge, usage meter progress bar (color shifts Green < 70%, Orange 70-90%, Red 100%), Monthly/Annual pricing toggle (20% discount), and 3 tier cards.
result: [pending]

### 4. Razorpay Checkout & Payment Simulator
expected: Clicking "Upgrade to Business" or "Upgrade to Enterprise" triggers Razorpay checkout window, or opens interactive demo checkout simulator modal returning payment success.
result: [pending]

### 5. Billing History & Printable GST Tax Invoice Modal
expected: Billing table lists past transactions. Clicking "View PDF" opens official tax invoice modal with SAC code 998313, 18% GST (CGST 9% + SGST 9%) calculation, and printable layout.
result: [pending]

### 6. Officer Revenue Analytics Dashboard & CSV Export
expected: Navigating to /officer/revenue renders 4 KPI tickers (MRR, ARR, Active Subscribers, ARPU), subscriber distribution chart, quarterly run trend, transaction audit log, and CSV export button.
result: [pending]

### 7. Officer Cockpit Revenue Widget
expected: Main Officer Cockpit homepage (/officer) displays embedded Commercial Revenue Ticker widget showing live MRR and subscriber count with link to /officer/revenue.
result: [pending]

## Summary

total: 7
passed: 0
issues: 0
pending: 7
skipped: 0

## Gaps

[none yet]
