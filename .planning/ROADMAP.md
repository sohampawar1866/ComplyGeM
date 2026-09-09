# ComplyGeM Development Roadmap

## Milestone 1: Core Architecture, Verification & Compliance Pipeline (Complete)
Foundational platform architecture including dual portals, OCR pipeline, 5-agent LangGraph workflow, and zero-fake verification.

### Progress Table

| Phase | Name | Status | Requirements | Date Completed |
|---|---|---|---|---|
| **Phase 1** | Core Architecture, OCR Pipeline & AI Engine | Complete | REQ-01 to REQ-10 | Sept 2026 |
| **Phase 2** | Vigilance Escalation & Debarment Registry | Complete | REQ-11, REQ-12 | Sept 2026 |
| **Phase 3** | Revenue & Subscription Engine + Data Visualization | Complete | REQ-13, REQ-14 | Sept 2026 |
| **Phase 4** | Branch Unification & Full System Integration | Complete | REQ-06, REQ-07, REQ-08 | Sept 2026 |
| **Phase 5** | Direct File Upload Pipeline & Live PDF Ingestion | Planned | REQ-15 | Upcoming |
| **Phase 6** | Custom Criteria Weighting & Signed PDF Export | Planned | REQ-16, REQ-17 | Upcoming |

---

## Phase Details

### Phase 1: Core Architecture, OCR Pipeline & AI Engine
- **Goal:** Establish Node.js Express backend, dual Vite React frontends, FastAPI Python bridge, PyMuPDF+Tesseract OCR pipeline, and 5-agent LangGraph evaluation loop.
- **Deliverables:**
  - Complete backend REST API with JWT auth and Mongoose models.
  - Bidder Portal (`:5173`) and Officer Dashboard (`:5174`).
  - Python bridge with 4-key Groq rotation.
  - BullMQ background queues for OCR and AI evaluation.

### Phase 2: Vigilance Escalation & Debarment Registry
- **Goal:** Enable vigilance officers to issue show-cause notices, receive bidder responses, conduct hearings, issue final decrees, and register debarred vendors.
- **Deliverables:**
  - `vigilanceEscalation.model.js` and `debarmentRecord.model.js`.
  - Vigilance routes, controller, and audit logging.
  - Officer `VigilanceConsole.tsx` with modal actions.
  - Bidder `DebarmentBanner.tsx` and `ShowCauseResponseCard.tsx`.

### Phase 3: Revenue & Subscription Engine + Data Visualization
- **Goal:** Commercialization features including vendor subscription tiers, invoice modals, payment transaction tracking, and executive analytics.
- **Deliverables:**
  - `subscription.model.js` and `paymentTransaction.model.js`.
  - Payment and analytics controllers/routes.
  - Bidder `SubscriptionConsole.tsx` and invoice modal.
  - Officer `RevenueAnalytics.tsx` and Recharts integration (donut, histogram, bar charts).

### Phase 4: Branch Unification & Full System Integration
- **Goal:** Merge team branches (Prakarsh's Phase 2/3 UI additions and Ashutosh's pipeline data fixes) with zero regressions, correct field mappings, and verified compilation.
- **Deliverables:**
  - Unified `main` branch.
  - Field mapping fixes (`verificationWorker.js`).
  - Removal of fake fallback scores.
  - Dual MongoDB connection switcher via `NODE_ENV`.
  - Recharts dependency installation and 0-error frontend builds.

### Phase 5: Direct File Upload Pipeline & Live PDF Ingestion (Next Up)
- **Goal:** Enable live drag-and-drop multipart PDF uploads in Bidder Wizard that feed directly into OCR processing queues.
- **Deliverables:**
  - Multer multipart upload middleware on Express.
  - Local/cloud storage bucket handler for submitted PDFs.
  - Dynamic `folderPath` dispatching to `ocrWorker`.

---
*Last updated: September 2026*
