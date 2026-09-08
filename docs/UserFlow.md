# ComplyGeM: Complete User Flow & Backend Reference Documentation

This document provides an exhaustive, authoritative reference for the end-to-end user flows, **Models**, **Controllers**, **Routes**, **Middlewares**, and **Background Workers** implemented across the ComplyGeM platform.

---

## 1. High-Level User Flow Architecture

```text
[ Bidder / Officer User ]
           │
           ▼
[ Auth Route / Middleware ] (JWT in httpOnly cookie & RBAC check)
           │
           ▼
[ Express Controllers ]
  ├── Auth Controller      ──> Bidder & Officer Registration, Login, OAuth, Passwords
  ├── Google Auth Ctrl     ──> Google OAuth 2.0 Redirection & Callback Handler
  ├── Tender Controller    ──> Create / Publish / Close Tenders
  ├── Bid Controller       ──> Submit Bids, Query My Bids & List All Bids
  ├── Document Controller  ──> Store OCR Text Chunks & Extracted Fields
  ├── Compliance Ctrl      ──> Save Agentic AI Reports & Render Final Decision
  ├── Admin Controller     ──> Rank Shortlists & Query Audit Logs
  ├── Dashboard Ctrl       ──> Serve Procurement Officer & Bidder Statistics
  └── GovMock Controller   ──> Simulate GSTN / Udyam / PAN Verification Portals
           │
           ▼
[ Database & Queue Layer ]
  ├── MongoDB Mongoose Models (Persistent Storage)
  ├── BullMQ + Redis Queues (Async OCR & AI Verification Jobs)
  ├── Python Service Bridge (FastAPI :8001 / CLI Subprocess Fallback)
  └── Socket.io Gateway (Realtime Notifications to Officers & Bidders)
```

---

## 2. End-to-End User Journey

### A. Bidder Journey (Vendor / Contractor)
1. **Registration & Onboarding**:
   - Vendor registers at `/register` (`POST /api/v1/auth/bidder/register`).
   - Receives email verification token (`GET /api/v1/auth/bidder/verify-email`).
   - Signs in at `/auth` (`POST /api/v1/auth/bidder/login`), receiving `accessToken` and `refreshToken` cookies.
2. **Dashboard & Tender Discovery**:
   - Views personal stats (Submitted, Shortlisted, In Review) at `/dashboard` (`GET /api/v1/dashboard/bidder`).
   - Browses active tenders at `/tenders` (`GET /api/v1/tenders?status=published`).
   - Inspects tender specifications and required statutory checklist at `/tenders/:id`.
3. **Application Wizard (`/tenders/:id/apply`)**:
   - **Step 1 (Entity Profile)**: Fills in Company Name, GSTIN, PAN, and Udyam registration number with live validation.
   - **Step 2 (Statutory Claims)**: Declares annual turnover, Make in India local content percentage, and Rule 144(xi) land border compliance.
   - **Step 3 (Document Checklist)**: Uploads required PDF certificates (GST, PAN, Udyam, Audited Financials, MII Declaration, Board Resolutions) (`POST /api/v1/documents/upload-files`).
   - **Step 4 (Review & Submit)**: Submits application (`POST /api/v1/bids/submit`).
4. **Live Tracking**:
   - Application enters `ocrQueue` in background.
   - Bidder tracks timeline progress at `/bids/:bidId` (`GET /api/v1/bids/:id`) with real-time Socket.io status updates.

### B. Procurement Officer Journey (CPCL Directorate)
1. **Officer Login & Cockpit**:
   - Officer logs in at `/auth` or via Google OAuth (`GET /api/v1/auth/officer/google`).
   - Arrives at Officer Dashboard (`GET /api/v1/dashboard/admin`) displaying active tenders, incoming applications, and high-risk discrepancy alerts.
2. **Tender Management**:
   - Views all tenders at `/tenders` (`GET /api/v1/tenders?status=all`).
   - Creates new tenders with structured criteria at `/create-tender` (`POST /api/v1/tenders/create`).
   - Closes tenders when submission deadline passes (`PATCH /api/v1/tenders/:id/close`).
3. **Evaluation Queue & 3-Pane Workbench (`/review/:bidId`)**:
   - Officer opens incoming bid for review.
   - The 3-Pane Workbench renders side-by-side:
     - **Left Pane (Bidder Dossier)**: Uploaded certificates, parsed text chunks, declared figures.
     - **Center Pane (Statutory Diff)**: Side-by-side comparison with official simulated government registries (`GSTN`, `UDYAM`, `PAN`, `MCA21`, `EPFO`, `ESIC`). Mismatches and contradictions are highlighted in CPCL Red.
     - **Right Pane (AI Compliance Scorecard)**: Overall score (0-100), risk tier (Low, Medium, High), 7-node LangGraph audit breakdown, and Critic verification report.
4. **Decision & Shortlisting**:
   - Officer renders formal statutory decision: **Mark as Qualified** or **Mark as Disqualified** (`PATCH /api/v1/compliance/decision/:reportId`).
   - View ranked shortlist suggestions sorted by compliance score at `/tenders/:id/shortlist` (`GET /api/v1/admin/shortlist/:id`).
   - Inspects immutable system audit trail at `/audit` (`GET /api/v1/admin/audit-logs`).

---

## 3. Models Directory (`backend/src/models/`)

| Model Name | Source File | Description & Primary Fields |
|---|---|---|
| `User` | `user.model.js` | Authentication profiles. Fields: `name`, `companyName`, `email`, `password` (bcrypt), `authProvider` (`local`/`google`), `role` (`BIDDER`, `PROCUREMENT_OFFICER`, `ADMIN`), `isVerified`, `tokens`. |
| `Tender` | `tender.model.js` | Tender specifications. Fields: `tender_id`, `organization`, `title`, `department`, `description`, `category`, `emdAmount`, `bidStartDate`, `bidEndDate`, `status` (`draft`, `published`, `closed`), `eligibility_criteria`, `required_documents`. |
| `Bid` | `bid.model.js` | Vendor submissions. Fields: `bidder_id`, `tender_id`, `tender` (ref), `bidder` (ref), `documents` array (refs), `declared_attributes` (`is_msme`, `annual_turnover_inr`, `local_content_percent_claimed`), `status`, `complianceReport` (ref). |
| `Document` | `document.model.js` | Uploaded certificates and OCR key-values. Fields: `document_id`, `doc_type`, `filename`, `pages`, `extracted_fields`, `parsed_text_chunks` (page, text, bounding_box), `fileUrl`. |
| `GovRecord` | `govRecord.model.js` | Simulated official government registries. Fields: `recordType` (`GSTN`, `UDYAM`, `PAN`, `EPFO`, `ESIC`, `MCA21`), `referenceNumber`, `data` (JSON), `isValid`. |
| `GovApiVerification` | `govApiVerification.model.js` | Discrepancy comparison logs between bidder submissions and registry queries. |
| `ComplianceReport` | `complianceReport.model.js` | Agentic AI evaluation outputs. Fields: `section_1_legal_requirements`, `section_2_additional_documents`, `section_3_final_summary` (`total_score_awarded`, `score_percentage`, `recommendation`, `critic_report`), `metadata`, `finalDecision`. |
| `Notification` | `notification.model.js` | Real-time and persistent user notifications. |
| `AuditLog` | `auditLog.model.js` | Immutable system audit log. Fields: `actor`, `action`, `targetType`, `targetId`, `metadata`, `ipAddress`, `timestamp`. |

---

## 4. API Endpoints Directory (`/api/v1`)

### Auth Routes (`/api/v1/auth`)
- `POST /bidder/register`: Register new vendor
- `POST /bidder/login`: Vendor login (sets JWT cookies)
- `GET /bidder/verify-email`: Confirm vendor email
- `POST /officer/register`: Register procurement officer
- `POST /officer/login`: Officer login (sets JWT cookies)
- `GET /officer/google`: Trigger Google OAuth 2.0 flow
- `GET /officer/google/callback`: Handle Google OAuth callback
- `POST /officer/set-password`: Set password for OAuth accounts
- `POST /forgot-password`: Send password reset email
- `POST /reset-password`: Set new password with reset token
- `POST /refresh-token`: Refresh access token
- `GET /me`: Get authenticated user profile
- `POST /logout`: Clear cookies & terminate session

### Tender Routes (`/api/v1/tenders`)
- `GET /?status=published|all`: Query active or all tenders
- `GET /:id`: Fetch tender specification by ID
- `POST /create`: Create new tender (Officers only)
- `PATCH /:id/close`: Close tender submissions (Officers only)

### Bid Routes (`/api/v1/bids`)
- `POST /submit`: Submit new bid application with uploaded document IDs
- `GET /my-bids`: Fetch logged-in vendor's bids
- `GET /all`: Fetch all bids across all tenders (Officers only)
- `GET /tender/:tender_id`: Fetch bids submitted for a specific tender
- `GET /:id`: Fetch bid details by ID

### Document Routes (`/api/v1/documents`)
- `POST /upload-files`: Multi-file multipart upload (stores files in `backend/uploads/`)
- `GET /:id`: Fetch document extracted text and metadata

### Compliance Routes (`/api/v1/compliance`)
- `GET /report/:bidId`: Fetch AI compliance scorecard and report
- `PATCH /decision/:reportId`: Submit officer decision (`Qualified` / `Disqualified`)

### Admin & Dashboard Routes (`/api/v1/admin` & `/api/v1/dashboard`)
- `GET /admin/shortlist/:tender_id`: Fetch ranked shortlist recommendations
- `GET /admin/audit-logs`: Query chronological audit trail
- `GET /dashboard/admin`: KPI counters for procurement officer cockpit
- `GET /dashboard/bidder`: KPI counters for vendor dashboard

### Simulated Government Registry Routes (`/api/v1/gov`)
- `GET /gstn/:gstin`: Query simulated GST registry
- `GET /udyam/:udyam_no`: Query simulated Udyam MSME registry
- `GET /pan/:pan`: Query simulated PAN registry
