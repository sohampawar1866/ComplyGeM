# ComplyGeM Backend Architecture & User Flow Documentation

This document provides a detailed description of the complete end-to-end user flow and an exhaustive reference for all **Models**, **Controllers**, and **Routes** in the ComplyGeM backend.

---

## 1. High-Level User Flow Architecture

```
[ Bidder / Admin User ]
           │
           ▼
[ Auth Route / Middleware ] (JWT in httpOnly cookie & RBAC check)
           │
           ▼
[ Express Controllers ]
  ├── Tender Controller   ──> Create / Publish / Close Tenders
  ├── Bid Controller      ──> Submit Bids & Attach Documents
  ├── Document Controller ──> Store OCR Text Chunks & Extracted Fields
  ├── Compliance Ctrl     ──> Save Agentic AI Reports & Render Decision
  ├── Admin Controller    ──> Rank Shortlists & View Audit Logs
  └── Dashboard Ctrl      ──> Serve Procurement Officer & Bidder Stats
           │
           ▼
[ Database & Queue Layer ]
  ├── MongoDB Mongoose Models (Persistent Storage)
  ├── BullMQ + Redis Queues (Async OCR & AI Verification Jobs)
  └── Socket.io Gateway (Realtime Notifications to Admin & Bidders)
```

---

## 2. Models Directory (`backend/src/models/`)

| File Name | Model Name | Description & Primary Fields |
|---|---|---|
| [`user.model.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/user.model.js) | `User` | Manages authentication and user profiles. Fields include `name`, `companyName`, `email`, `password` (hashed with bcrypt), `authProvider` (`local` / `google`), `role` (`BIDDER`, `PROCUREMENT_OFFICER`), `isVerified`, `refreshToken`, and tokens. |
| [`tender.model.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/tender.model.js) | `Tender` | Stores tender specifications created by procurement officers. Fields include `tender_id`, `organization`, `issuer`, `title`, `department`, `description`, `full_text` (raw OCR text), `category`, `emdAmount`, `bidStartDate`, `bidEndDate`, `status` (`draft`, `published`, `closed`, `awarded`), `eligibility_criteria` array (`criterion_id`, `field`, `operator`, `value`, `mandatory`), `required_documents`, and `createdBy`. |
| [`bid.model.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/bid.model.js) | `Bid` | Stores bidder submissions. Fields include `bidder_id`, `tender_id`, `tender` (ref), `bidder` (ref), `documents` array (refs), `declared_attributes` (`is_msme`, `is_startup_india`, `annual_turnover_inr`, `local_content_percent_claimed`), `status` (`submitted`, `under_review`, `verified`, `flagged`, `shortlisted`, `rejected`), `complianceReport` (ref), and `version`. |
| [`document.model.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/document.model.js) | `Document` | Stores uploaded files and OCR extracted metadata. Fields include `document_id`, `doc_type`, `filename`, `source_file`, `pages`, `ocr_confidence`, `extracted_fields` (key-value JSON), `parsed_text_chunks` array (`chunk_id`, `page`, `text`, `bounding_box`), `fileUrl`, `fileKey`, `verificationStatus`, and `aiRemarks`. |
| [`govRecord.model.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/govRecord.model.js) | `GovRecord` | Dummy government portal database simulating official registries. Fields include `recordType` (`GSTN`, `UDYAM`, `PAN`, `EPFO`, `ESIC`, etc.), `referenceNumber` (GSTIN, Udyam No., PAN), `status`, `retrieved_at`, `data` (JSON object), `isValid`, and `lastSyncedAt`. |
| [`govApiVerification.model.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/govApiVerification.model.js) | `GovApiVerification` | Contract schema for government API verification responses. Fields include `verification_id`, `type`, `api`, `identifier`, `status` (`VERIFIED`, `MISMATCH`, `NOT_FOUND`, `FAILED`), `api_response`, and `discrepancy` (`field`, `bidder_declared`, `api_returned`, `discrepancy_type`, `severity`). |
| [`complianceReport.model.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/complianceReport.model.js) | `ComplianceReport` | Stores Agentic AI evaluation outputs. Fields include `bid` (ref), `bidder_id`, `tender_id`, `overallScore` (0-100), `riskLevel` (`Low`, `Medium`, `High`), `verifications` array, `documentChecks` array, `criteriaEvaluations` array, `aiSummary`, `aiRecommendation` (`Qualify`, `Reject`, `Manual Review`), `finalDecision` (`Pending`, `Qualified`, `Disqualified`), and `decidedBy`. |
| [`notification.model.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/notification.model.js) | `Notification` | Manages persistent user alerts. Fields include `user` (ref), `type` (`NEW_TENDER`, `BID_RECEIVED`, `VERIFICATION_DONE`, `SHORTLISTED`, `TENDER_CLOSING`), `message`, `relatedId`, and `isRead`. |
| [`auditLog.model.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/auditLog.model.js) | `AuditLog` | Audit log trail tracking system events. Fields include `actor` (ref), `action` (e.g. `TENDER_CREATED`, `BID_SUBMITTED`, `FINAL_DECISION_RENDERED`), `targetType`, `targetId`, `metadata`, `ipAddress`, and `timestamp`. |
| [`organization.model.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/organization.model.js) | `Organization` | Procurement organization details. Fields include `name`, `code`, `department`, `contactEmail`, and `address`. |
| [`index.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/models/index.js) | - | Central export file re-exporting all Mongoose models for clean single-line imports. |

---

## 3. Controllers Directory (`backend/src/controllers/`)

| File Name | Functions | Description & Responsibilities |
|---|---|---|
| [`auth.controller.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/controllers/auth.controller.js) | `registerBidder`, `loginBidder`, `logoutUser` | Handles bidder registration, email/password login, JWT access/refresh token generation in `httpOnly` cookies, and session teardown. |
| [`tender.controller.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/controllers/tender.controller.js) | `createTender`, `getAllTenders`, `getTenderById`, `closeTender` | Procurement officer creates and publishes new tenders with eligibility rules, lists active tenders for bidders, retrieves details, and closes tenders. Writes to `AuditLog`. |
| [`bid.controller.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/controllers/bid.controller.js) | `submitBid`, `getMyBids`, `getBidsByTenderId`, `getBidById` | Bidders submit bid applications attaching documents and declared compliance attributes (`is_msme`, turnover). Updates tender bid counters and enqueues async background verification jobs. |
| [`document.controller.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/controllers/document.controller.js) | `uploadDocument`, `saveOcrExtraction`, `getDocumentById` | Manages document metadata, stores extracted OCR key-value fields and text chunks with bounding box metadata, and fetches document details. |
| [`compliance.controller.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/controllers/compliance.controller.js) | `saveAgenticReport`, `getComplianceReport`, `renderFinalDecision` | Stores AI evaluation reports, retrieves compliance breakdowns for procurement officers, and allows admins to render final decisions (`Qualified` / `Disqualified`). |
| [`admin.controller.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/controllers/admin.controller.js) | `getShortlistSuggestions`, `getAuditLogs` | Ranks bids by score descending for shortlisting recommendations and provides query access to system audit logs. |
| [`dashboard.controller.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/controllers/dashboard.controller.js) | `getAdminDashboardStats`, `getBidderDashboardStats` | Computes analytics counters (total tenders, active bids, high-risk flags) for admin overview and bidder summary dashboards. |
| [`govMock.controller.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/controllers/govMock.controller.js) | `getGstnRecord`, `getUdyamRecord`, `getPanRecord`, `createOrUpdateGovRecord` | Simulates official government API endpoints (`GSTN`, `UDYAM`, `PAN`) for cross-verification against mock `GovRecord` entries. |

---

## 4. Routes Directory (`backend/src/routes/`)

| File Name | Base URL Path | HTTP Method | Endpoint Route | Auth / Protection | Controller Handler |
|---|---|---|---|---|---|
| [`auth.routes.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/routes/auth.routes.js) | `/api/v1/auth` | `POST` | `/register-bidder` | Public | `registerBidder` |
| | | `POST` | `/login-bidder` | Public | `loginBidder` |
| | | `POST` | `/logout` | `verifyJWT` | `logoutUser` |
| [`tender.routes.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/routes/tender.routes.js) | `/api/v1/tenders` | `GET` | `/` | Public | `getAllTenders` |
| | | `POST` | `/create` | `verifyJWT` | `createTender` |
| | | `GET` | `/:tender_id` | Public | `getTenderById` |
| | | `PATCH` | `/:tender_id/close` | `verifyJWT` | `closeTender` |
| [`bid.routes.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/routes/bid.routes.js) | `/api/v1/bids` | `POST` | `/submit` | `verifyJWT` | `submitBid` |
| | | `GET` | `/my-bids` | `verifyJWT` | `getMyBids` |
| | | `GET` | `/tender/:tender_id` | `verifyJWT` | `getBidsByTenderId` |
| | | `GET` | `/:id` | `verifyJWT` | `getBidById` |
| [`document.routes.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/routes/document.routes.js) | `/api/v1/documents` | `POST` | `/upload` | `verifyJWT` | `uploadDocument` |
| | | `POST` | `/ocr-data` | `verifyJWT` | `saveOcrExtraction` |
| | | `GET` | `/:document_id` | `verifyJWT` | `getDocumentById` |
| [`compliance.routes.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/routes/compliance.routes.js) | `/api/v1/compliance` | `POST` | `/report` | `verifyJWT` | `saveAgenticReport` |
| | | `GET` | `/report/:bidder_id` | `verifyJWT` | `getComplianceReport` |
| | | `PATCH` | `/decision/:reportId` | `verifyJWT` | `renderFinalDecision` |
| [`admin.routes.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/routes/admin.routes.js) | `/api/v1/admin` | `GET` | `/shortlist/:tender_id` | `verifyJWT` | `getShortlistSuggestions` |
| | | `GET` | `/audit-logs` | `verifyJWT` | `getAuditLogs` |
| [`dashboard.routes.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/routes/dashboard.routes.js) | `/api/v1/dashboard` | `GET` | `/admin` | `verifyJWT` | `getAdminDashboardStats` |
| | | `GET` | `/bidder` | `verifyJWT` | `getBidderDashboardStats` |
| [`govMock.routes.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/routes/govMock.routes.js) | `/api/v1/gov` | `GET` | `/gstn/:gstin` | Public | `getGstnRecord` |
| | | `GET` | `/udyam/:udyamNo` | Public | `getUdyamRecord` |
| | | `GET` | `/pan/:pan` | Public | `getPanRecord` |
| | | `POST` | `/record` | `verifyJWT` | `createOrUpdateGovRecord` |

---

## 5. Middlewares & Background Services

### Middlewares (`backend/src/middlewares/`)
- [`auth.middleware.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/middlewares/auth.middleware.js): Extracted JWT token from `req.cookies.accessToken`, verifies signature, and attaches authenticated user object to `req.user`.
- [`role.middleware.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/middlewares/role.middleware.js): Enforces Role-Based Access Control (`verifyRole("PROCUREMENT_OFFICER", "ADMIN")`).
- [`error.middleware.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/middlewares/error.middleware.js): Centralized global error handling middleware formatting all exceptions into structured `ApiError` JSON responses.

### Background Job Queues & Workers (`backend/src/jobs/`)
- **Redis Connection** ([`config/redis.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/config/redis.js)): `ioredis` instance connecting to Redis message broker.
- **OCR Queue & Worker** ([`ocrQueue.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/jobs/queues/ocrQueue.js) & [`ocrWorker.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/jobs/workers/ocrWorker.js)): Queues document OCR extraction tasks asynchronously.
- **AI Verification Queue & Worker** ([`aiVerificationQueue.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/jobs/queues/aiVerificationQueue.js) & [`verificationWorker.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/jobs/workers/verificationWorker.js)): Queues Agentic AI compliance verification tasks asynchronously in the background.

### Realtime Gateways (`backend/src/sockets/`)
- [`socket.gateway.js`](file:///d:/IIIT%20NAGPUR/PROJECTS/Hackathons/SIH%202026/ComplyGeM/backend/src/sockets/socket.gateway.js): Initializes Socket.io server and manages realtime user rooms (`admin`, `bidder:<id>`, `tender:<id>`).
