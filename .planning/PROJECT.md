# ComplyGeM - AI-Powered Integrated Bid Compliance Verification Platform

## Vision
ComplyGeM is an end-to-end automated compliance evaluation and document verification platform tailored for public procurement on the Government e-Marketplace (GeM) and PSU procurement portals like Chennai Petroleum Corporation Limited (CPCL). It replaces opaque, error-prone, weeks-long manual tender reviews with instantaneous, deterministic verification against government registries (GSTN, PAN, Udyam, GeM Blacklist) alongside an intelligent multi-agent LangGraph evaluation loop that cross-examines contractor claims against tender requirements.

## Core Value
The single indispensable capability is **zero-trust, verifiable compliance evaluation**: extracting structured facts from submitted bidder PDFs (without fake fallbacks or fabricated scores), validating them against live/simulated government authority registries, checking strict statutory rules (e.g., GeM Rule 144(xi), MSME Sambandh, Make-in-India), and delivering a defensible, auditable scorecard that procurement officers can legally stand behind.

## Target Users
1. **Procurement & Vigilance Officers (CPCL / PSUs):** Need a single 3-pane workbench to review bids, spot forged documents or discrepancies, issue show-cause notices, enforce debarments, and render qualification decisions with tamper-proof audit trails.
2. **Vendors & Bidders (MSMEs & Enterprises):** Need a transparent, guided submission wizard that prevents accidental disqualification due to document formatting or missing statutory declarations, along with real-time status tracking and subscription insights.
3. **Executive PSU Management:** Needs macro-level analytics on procurement turnaround time, vendor risk distributions, and compliance trends.

## Technical Context
- **Frontend Stack:** Dual Vite React 18 applications (`frontend/bidder-portal` on `:5173`, `frontend/officer-dashboard` on `:5174`) styled with Tailwind CSS, Recharts, and official CPCL/GoI Hallmark design system.
- **Backend Stack:** Node.js (Express 5) on `:8000`, Socket.io real-time websocket gateway, BullMQ asynchronous job queue running on Redis (`:6379`).
- **Database:** MongoDB via Mongoose supporting automated dual configuration (Local Docker container on `127.0.0.1:27017` in development, MongoDB Atlas cluster in production via `NODE_ENV`).
- **OCR Engine:** PyMuPDF + Tesseract OCR running in Python 3.13 pipeline (`ocr-engine/`).
- **AI Engine:** FastAPI bridge on `:8001` interfacing with a 5-agent LangGraph workflow (`ai-engine/`) powered by Groq LLM (with 4-key auto-rotator).

## Requirements

### Validated & Implemented
- [x] Dual frontend portals (Bidder Portal on `:5173` & Officer Cockpit on `:5174`).
- [x] Dual database selection (`NODE_ENV=development` -> local Docker MongoDB `:27017`; `NODE_ENV=production` -> Atlas).
- [x] OCR extraction pipeline via PyMuPDF + Tesseract converting PDF bids to structured JSON.
- [x] Multi-agent LangGraph compliance evaluation graph with deterministic checks and Groq rotation pool.
- [x] Removal of all fake AI score fallbacks (real exceptions bubble up; status marked Pending).
- [x] Enrichment of document payloads with real `declared_attributes` (GSTIN, PAN, Udyam).
- [x] Real-time registry cross-checks against GSTN, PAN NSDL, Udyam, and GeM Blacklist.
- [x] Officer discrepancy review workbench with side-by-side evidence diffing.
- [x] Phase 2 Vigilance module: Show-cause notices, escalation hearings, final decrees, and debarment registry.
- [x] Phase 3 Revenue & Subscription module: Vendor subscription plans, invoice generation, payment history, and officer revenue analytics.

### Active & Next Up
- [ ] Bid evaluation benchmark suite verifying scores against real synthetic tender document datasets.
- [ ] Direct file upload pipeline for live PDF ingestion directly to OCR workers.
- [ ] Multi-criteria ranking and weighted technical evaluation formula customization by officers.
- [ ] Automated export of compliance decrees and audit packages as digitally signed PDF certificates.

### Out of Scope
- Direct banking portal integration with real money debit (uses secure mock transaction simulator).
- Altering core `SynthDoc/` baseline generator scripts.

## Key Decisions

| Decision | Source | Rationale | Outcome |
|---|---|---|---|
| Environment-driven MongoDB switching | User | Seamless dev work on local Docker without overwriting Atlas production strings | Decided & implemented in `backend/src/db/index.js` and `.env` |
| Zero fake scores / honest failure states | User | Fabricating score 85 concealed AI errors; real pipeline must display "Pipeline Pending" on failure | Decided & resolved in `verificationWorker.js` |
| Recharts integration | Team (Prakarsh) | Recharts provides reliable, performant data visualizations for bid risk and revenue metrics | Installed & compiled in both frontends |
| Unification of Ashutosh & Prakarsh branches | User | Bring together Phase 2/3 UI additions with core AI pipeline and data fixes | Cleanly merged in commit `a782e51` |

---
*Last updated: September 2026 after GSD fresh initialization*
