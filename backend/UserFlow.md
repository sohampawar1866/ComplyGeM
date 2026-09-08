# ComplyGeM Backend Architecture & User Flow Documentation

This document provides a comprehensive reference for the end-to-end user flows, **Models**, **Controllers**, **Routes**, **Middlewares**, and **Background Workers** implemented in the ComplyGeM backend.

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
  ├── Bid Controller       ──> Submit Bids & Attach Documents
  ├── Document Controller  ──> Store OCR Text Chunks & Extracted Fields
  ├── Compliance Ctrl      ──> Save Agentic AI Reports & Render Decision
  ├── Admin Controller     ──> Rank Shortlists & Query Audit Logs
  ├── Dashboard Ctrl       ──> Serve Procurement Officer & Bidder Statistics
  └── GovMock Controller   ──> Simulate GSTN / Udyam / PAN Verification Portals
           │
           ▼
[ Database & Queue Layer ]
  ├── MongoDB Mongoose Models (Persistent Storage)
  ├── BullMQ + Redis Queues (Async OCR & AI Verification Jobs)
  └── Socket.io Gateway (Realtime Notifications to Officers & Bidders)
```

---

## 2. Models Directory (`backend/src/models/`)

| File Name | Model Name | Description & Primary Fields |
|---|---|---|
| [`src/models/user.model.js`](src/models/user.model.js) | `User` | Manages authentication and user profiles. Fields: `name`, `companyName`, `email`, `password` (bcrypt hashed), `authProvider` (`local` / `google`), `googleId`, `role` (`BIDDER`, `PROCUREMENT_OFFICER`, `ADMIN`, `SUPERADMIN`), `isVerified`, `isPasswordSet`, `emailVerificationToken`, `emailVerificationExpiry`, `forgotPasswordToken`, `forgotPasswordExpiry`, `refreshToken`. |
| [`src/models/tender.model.js`](src/models/tender.model.js) | `Tender` | Stores tender specifications created by procurement officers. Fields: `tender_id`, `organization`, `issuer`, `title`, `department`, `description`, `full_text` (raw OCR text), `category`, `emdAmount`, `bidStartDate`, `bidEndDate`, `status` (`draft`, `published`, `closed`, `awarded`), `eligibility_criteria` array (`criterion_id`, `field`, `operator`, `value`, `mandatory`), `required_documents`, and `createdBy`. |
| [`src/models/bid.model.js`](src/models/bid.model.js) | `Bid` | Stores bidder submissions. Fields: `bidder_id`, `tender_id`, `tender` (ref), `bidder` (ref), `documents` array (refs), `declared_attributes` (`is_msme`, `is_startup_india`, `annual_turnover_inr`, `local_content_percent_claimed`), `status` (`submitted`, `under_review`, `verified`, `flagged`, `shortlisted`, `rejected`), `complianceReport` (ref), and `version`. |
| [`src/models/document.model.js`](src/models/document.model.js) | `Document` | Stores uploaded files and OCR extracted metadata. Fields: `document_id`, `doc_type`, `filename`, `source_file`, `pages`, `ocr_confidence`, `extracted_fields` (key-value JSON), `parsed_text_chunks` array (`chunk_id`, `page`, `text`, `bounding_box`), `fileUrl`, `fileKey`, `verificationStatus`, and `aiRemarks`. |
| [`src/models/govRecord.model.js`](src/models/govRecord.model.js) | `GovRecord` | Simulated government portal database records (official registries). Fields: `recordType` (`GSTN`, `UDYAM`, `PAN`, `EPFO`, `ESIC`, etc.), `referenceNumber` (GSTIN, Udyam No., PAN), `status`, `retrieved_at`, `data` (JSON object), `isValid`, and `lastSyncedAt`. |
| [`src/models/govApiVerification.model.js`](src/models/govApiVerification.model.js) | `GovApiVerification` | Verification records comparing bidder submissions against government registries. Fields: `verification_id`, `type`, `api`, `identifier`, `status` (`VERIFIED`, `MISMATCH`, `NOT_FOUND`, `FAILED`), `api_response`, and `discrepancy` (`field`, `bidder_declared`, `api_returned`, `discrepancy_type`, `severity`). |
| [`src/models/complianceReport.model.js`](src/models/complianceReport.model.js) | `ComplianceReport` | Stores AI evaluation outputs and scoring. Fields: `bid` (ref), `bidder_id`, `tender_id`, `overallScore` (0-100), `riskLevel` (`Low`, `Medium`, `High`), `verifications` array, `documentChecks` array, `criteriaEvaluations` array, `aiSummary`, `aiRecommendation` (`Qualify`, `Reject`, `Manual Review`), `finalDecision` (`Pending`, `Qualified`, `Disqualified`), and `decidedBy`. |
| [`src/models/notification.model.js`](src/models/notification.model.js) | `Notification` | Persistent notifications and alerts. Fields: `user` (ref), `type` (`NEW_TENDER`, `BID_RECEIVED`, `VERIFICATION_DONE`, `SHORTLISTED`, `TENDER_CLOSING`), `message`, `relatedId`, and `isRead`. |
| [`src/models/auditLog.model.js`](src/models/auditLog.model.js) | `AuditLog` | Audit trail recording all critical system events. Fields: `actor` (ref), `action` (e.g. `TENDER_CREATED`, `BID_SUBMITTED`, `FINAL_DECISION_RENDERED`), `targetType`, `targetId`, `metadata`, `ipAddress`, and `timestamp`. |
| [`src/models/organization.model.js`](src/models/organization.model.js) | `Organization` | Procurement organization details. Fields: `name`, `code`, `department`, `contactEmail`, and `address`. |
| [`src/models/index.js`](src/models/index.js) | - | Central export file re-exporting all Mongoose models for unified single-line imports. |

---

## 3. Controllers Directory (`backend/src/controllers/`)

| File Name | Functions | Description & Responsibilities |
|---|---|---|
| [`src/controllers/auth.controller.js`](src/controllers/auth.controller.js) | `registerBidder`, `loginBidder`, `verifyBidderEmail`, `registerOfficer`, `loginOfficer`, `setOfficerPassword`, `verifyOfficerEmail`, `forgotPassword`, `resetPassword`, `logoutUser`, `getCurrentUser`, `refreshAccessToken` | Comprehensive authentication management for both Bidders and Procurement Officers. Handles registration, password hashing, email verification tokens via Nodemailer, password resets, access/refresh token generation, and secure cookie storage. |
| [`src/controllers/googleAuth.controller.js`](src/controllers/googleAuth.controller.js) | `googleOfficerAuth` | Handles Google OAuth2 callback for procurement officers, verifies domain / user, issues JWT cookies, and redirects user to dashboard or password setup page. |
| [`src/controllers/tender.controller.js`](src/controllers/tender.controller.js) | `createTender`, `getAllTenders`, `getTenderById`, `closeTender` | Procurement officers create and publish tenders with structured eligibility rules, list active tenders for bidders, retrieve details, and close tenders. Automatically logs events to `AuditLog`. |
| [`src/controllers/bid.controller.js`](src/controllers/bid.controller.js) | `submitBid`, `getMyBids`, `getBidsByTenderId`, `getBidById` | Bidders submit bid applications attaching documents and declared compliance attributes (`is_msme`, turnover). Updates tender counters and enqueues async background verification jobs. |
| [`src/controllers/document.controller.js`](src/controllers/document.controller.js) | `uploadDocument`, `saveOcrExtraction`, `getDocumentById` | Manages document records, stores extracted OCR key-value fields and text chunks with bounding box metadata, and fetches document details. |
| [`src/controllers/compliance.controller.js`](src/controllers/compliance.controller.js) | `saveAgenticReport`, `getComplianceReport`, `renderFinalDecision` | Stores AI evaluation reports, retrieves compliance breakdowns for procurement officers, and allows officers to record final decisions (`Qualified` / `Disqualified`). |
| [`src/controllers/admin.controller.js`](src/controllers/admin.controller.js) | `getShortlistSuggestions`, `getAuditLogs` | Ranks bids by compliance score descending for shortlisting recommendations and provides query access to the system audit trail. |
| [`src/controllers/dashboard.controller.js`](src/controllers/dashboard.controller.js) | `getAdminDashboardStats`, `getBidderDashboardStats` | Computes analytics counters (total tenders, active bids, high-risk flags) for officer and bidder summary dashboards. |
| [`src/controllers/govMock.controller.js`](src/controllers/govMock.controller.js) | `getGstnRecord`, `getUdyamRecord`, `getPanRecord`, `createOrUpdateGovRecord` | Simulates official government API endpoints (`GSTN`, `UDYAM`, `PAN`) for cross-verification against mock `GovRecord` entries. |

---

## 4. Routes Directory (`backend/src/routes/`)

All routes are mounted under `/api/v1`:

### Authentication Routes (`/api/v1/auth`)
Mounted in [`src/routes/auth.routes.js`](src/routes/auth.routes.js):

| HTTP Method | Endpoint Route | Protection | Controller Handler | Purpose |
|---|---|---|---|---|
| `POST` | `/bidder/register` | Public | `registerBidder` | Register a new bidder account |
| `POST` | `/bidder/login` | Public | `loginBidder` | Bidder login & set JWT cookies |
| `GET` | `/bidder/verify-email` | Public | `verifyBidderEmail` | Verify bidder email via query token |
| `POST` | `/officer/register` | Public | `registerOfficer` | Register a new procurement officer |
| `POST` | `/officer/login` | Public | `loginOfficer` | Officer login & set JWT cookies |
| `GET` | `/officer/google` | Public | Passport Google | Trigger Google OAuth 2.0 login |
| `GET` | `/officer/google/callback` | Public | `googleOfficerAuth` | Google OAuth redirect callback |
| `POST` | `/officer/set-password` | `verifyJWT` | `setOfficerPassword` | Set password for OAuth users |
| `GET` | `/officer/verify-email` | Public | `verifyOfficerEmail` | Verify officer email via query token |
| `POST` | `/forgot-password` | Public | `forgotPassword` | Send password reset email |
| `POST` | `/reset-password` | Public | `resetPassword` | Set new password with reset token |
| `POST` | `/refresh-token` | Public | `refreshAccessToken` | Generate new access token from refresh cookie |
| `GET` | `/me` | `verifyJWT` | `getCurrentUser` | Get logged-in user profile |
| `POST` | `/logout` | `verifyJWT` | `logoutUser` | Clear tokens & logout |

### Tender Routes (`/api/v1/tenders`)
Mounted in [`src/routes/tender.routes.js`](src/routes/tender.routes.js):

| HTTP Method | Endpoint Route | Protection | Controller Handler | Purpose |
|---|---|---|---|---|
| `GET` | `/` | Public | `getAllTenders` | List all published tenders |
| `POST` | `/create` | `verifyJWT` | `createTender` | Create new tender with criteria |
| `GET` | `/:tender_id` | Public | `getTenderById` | Get tender details by ID |
| `PATCH` | `/:tender_id/close` | `verifyJWT` | `closeTender` | Close tender for submissions |

### Bid Routes (`/api/v1/bids`)
Mounted in [`src/routes/bid.routes.js`](src/routes/bid.routes.js):

| HTTP Method | Endpoint Route | Protection | Controller Handler | Purpose |
|---|---|---|---|---|
| `POST` | `/submit` | `verifyJWT` | `submitBid` | Submit bid application with docs |
| `GET` | `/my-bids` | `verifyJWT` | `getMyBids` | Get bids submitted by current user |
| `GET` | `/tender/:tender_id` | `verifyJWT` | `getBidsByTenderId` | Get all bids for a given tender |
| `GET` | `/:id` | `verifyJWT` | `getBidById` | Get single bid by MongoDB ID |

### Document Routes (`/api/v1/documents`)
Mounted in [`src/routes/document.routes.js`](src/routes/document.routes.js):

| HTTP Method | Endpoint Route | Protection | Controller Handler | Purpose |
|---|---|---|---|---|
| `POST` | `/upload` | `verifyJWT` | `uploadDocument` | Upload document metadata |
| `POST` | `/ocr-data` | `verifyJWT` | `saveOcrExtraction` | Store extracted OCR fields/chunks |
| `GET` | `/:document_id` | `verifyJWT` | `getDocumentById` | Fetch document record by ID |

### Compliance Routes (`/api/v1/compliance`)
Mounted in [`src/routes/compliance.routes.js`](src/routes/compliance.routes.js):

| HTTP Method | Endpoint Route | Protection | Controller Handler | Purpose |
|---|---|---|---|---|
| `POST` | `/report` | `verifyJWT` | `saveAgenticReport` | Store AI compliance report |
| `GET` | `/report/:bidder_id` | `verifyJWT` | `getComplianceReport` | Get evaluation by bidder ID |
| `PATCH` | `/decision/:reportId`| `verifyJWT` | `renderFinalDecision` | Officer renders final qualification |

### Admin & Shortlist Routes (`/api/v1/admin`)
Mounted in [`src/routes/admin.routes.js`](src/routes/admin.routes.js):

| HTTP Method | Endpoint Route | Protection | Controller Handler | Purpose |
|---|---|---|---|---|
| `GET` | `/shortlist/:tender_id` | `verifyJWT` | `getShortlistSuggestions` | Get ranked bids by score |
| `GET` | `/audit-logs` | `verifyJWT` | `getAuditLogs` | Query system audit trail |

### Dashboard Routes (`/api/v1/dashboard`)
Mounted in [`src/routes/dashboard.routes.js`](src/routes/dashboard.routes.js):

| HTTP Method | Endpoint Route | Protection | Controller Handler | Purpose |
|---|---|---|---|---|
| `GET` | `/admin` | `verifyJWT` | `getAdminDashboardStats` | Officer dashboard KPI counters |
| `GET` | `/bidder` | `verifyJWT` | `getBidderDashboardStats` | Bidder dashboard status summary |

### Mock Government Registry Routes (`/api/v1/gov`)
Mounted in [`src/routes/govMock.routes.js`](src/routes/govMock.routes.js):

| HTTP Method | Endpoint Route | Protection | Controller Handler | Purpose |
|---|---|---|---|---|
| `GET` | `/gstn/:gstin` | Public | `getGstnRecord` | Query simulated GSTN registry |
| `GET` | `/udyam/:udyamNo` | Public | `getUdyamRecord` | Query simulated Udyam MSME registry |
| `GET` | `/pan/:pan` | Public | `getPanRecord` | Query simulated Income Tax PAN registry |
| `POST` | `/record` | `verifyJWT` | `createOrUpdateGovRecord` | Insert/update simulated registry entry |

### Health & Monitoring Routes (`/api/v1/health`)
Mounted in [`src/app.js`](src/app.js):

| HTTP Method | Endpoint Route | Protection | Handler | Purpose |
|---|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Inline route handler | Service health status, uptime, timestamp |
| `GET` | `/` | Public | Inline route handler | API root banner |

---

## 5. Middlewares & Background Services

### Middlewares (`backend/src/middlewares/`)
- [`src/middlewares/auth.middleware.js`](src/middlewares/auth.middleware.js): Extracts JWT from `req.cookies.accessToken` or `Authorization: Bearer`, validates signature with `ACCESS_TOKEN_SECRET`, and attaches `req.user`.
- [`src/middlewares/role.middleware.js`](src/middlewares/role.middleware.js): Enforces Role-Based Access Control (`verifyRole("PROCUREMENT_OFFICER", "ADMIN")`).
- [`src/middlewares/error.middleware.js`](src/middlewares/error.middleware.js): Centralized error handling middleware formatting all thrown exceptions into standardized `ApiError` JSON envelopes.

### Background Job Queues & Workers (`backend/src/jobs/`)
- **Redis Connection** ([`src/config/redis.js`](src/config/redis.js)): Configures the shared `ioredis` instance for BullMQ message brokerage.
- **OCR Queue & Worker** ([`src/jobs/queues/ocrQueue.js`](src/jobs/queues/ocrQueue.js) & [`src/jobs/workers/ocrWorker.js`](src/jobs/workers/ocrWorker.js)): Queues document OCR extraction tasks asynchronously.
- **AI Verification Queue & Worker** ([`src/jobs/queues/aiVerificationQueue.js`](src/jobs/queues/aiVerificationQueue.js) & [`src/jobs/workers/verificationWorker.js`](src/jobs/workers/verificationWorker.js)): Queues compliance verification tasks in the background.

### Realtime Gateways (`backend/src/sockets/`)
- [`src/sockets/socket.gateway.js`](src/sockets/socket.gateway.js): Initializes the Socket.io server and manages realtime rooms (`admin`, `bidder:<id>`, `tender:<id>`).

### External Services (`backend/src/services/`)
- [`src/services/email.service.js`](src/services/email.service.js): Uses Nodemailer to transmit email verification links and password reset tokens to users.
- Python Service Integrations: `ocr_service.py`, `agentic_ai_service.py`, `gov_mock_service.py` serve as Python integration entrypoints for extended machine learning and agentic workflows.
