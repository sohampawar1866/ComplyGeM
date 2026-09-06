# AI-Powered Bid Compliance Verification Platform — Full Architecture

## 1. High-Level Stack

- **Frontend:** React (Vite) + Redux Toolkit / Zustand, TailwindCSS, Socket.io-client
- **Backend:** Node.js + Express (MVC), MongoDB + Mongoose
- **Realtime:** Socket.io
- **Background Jobs / Agentic AI runner:** BullMQ + Redis
- **File Storage:** AWS S3 (or local disk with `multer` for dev)
- **OCR:** Tesseract.js (fallback) + Google Cloud Vision / AWS Textract (better accuracy for structured docs)
- **Agentic AI Layer:** LangChain.js / LlamaIndex.js orchestrating an LLM (Claude/OpenAI) with tool-calling against your "mock government DB" (JSON store)
- **Auth:** JWT (access + refresh) in httpOnly cookies + Google OAuth2 (Passport.js)

---

## 2. MVC Folder Structure

```
server/
├── config/
│   ├── db.js
│   ├── passport.js
│   ├── redis.js
│   ├── s3.js
│   └── env.js
├── models/
│   ├── User.model.js
│   ├── Tender.model.js
│   ├── Bid.model.js
│   ├── Document.model.js
│   ├── GovRecord.model.js         # mock government DB (Udyam, GST, PAN...)
│   ├── ComplianceReport.model.js
│   ├── Notification.model.js
│   ├── AuditLog.model.js
│   └── Organization.model.js
├── controllers/
│   ├── auth.controller.js
│   ├── tender.controller.js
│   ├── bid.controller.js
│   ├── document.controller.js
│   ├── compliance.controller.js
│   ├── dashboard.controller.js
│   └── admin.controller.js
├── routes/
│   ├── auth.routes.js
│   ├── tender.routes.js
│   ├── bid.routes.js
│   ├── document.routes.js
│   ├── compliance.routes.js
│   └── admin.routes.js
├── services/
│   ├── ocr.service.js              # OCR extraction pipeline
│   ├── agenticAI.service.js        # LangChain agent orchestration
│   ├── govMock.service.js          # simulates GSTN/Udyam/PAN APIs
│   ├── scoring.service.js          # compliance score computation
│   ├── notification.service.js     # socket.io + DB notifications
│   ├── storage.service.js          # S3 upload/download
│   └── email.service.js
├── middlewares/
│   ├── auth.middleware.js          # verifyJWT, refresh handling
│   ├── role.middleware.js          # admin/bidder RBAC
│   ├── rateLimiter.middleware.js
│   ├── error.middleware.js
│   ├── validate.middleware.js      # zod/joi schema validation
│   └── upload.middleware.js        # multer/multer-s3 config
├── jobs/
│   ├── queues/
│   │   ├── ocrQueue.js
│   │   ├── aiVerificationQueue.js
│   │   └── shortlistQueue.js
│   └── workers/
│       ├── ocrWorker.js
│       ├── verificationWorker.js
│       └── shortlistWorker.js
├── utils/
│   ├── apiResponse.js
│   ├── apiError.js
│   ├── asyncHandler.js
│   ├── generateTokens.js
│   └── logger.js (winston)
├── sockets/
│   └── socket.gateway.js
├── validators/
│   ├── auth.validator.js
│   ├── tender.validator.js
│   └── bid.validator.js
├── app.js
└── server.js
```

This is clean **MVC + Service Layer**: Controllers stay thin, Services hold business logic, Models hold schema/data access — ideal for judges evaluating architecture maturity.

---

## 3. Auth Architecture (JWT + Cookies + Google OAuth)

**Flow:**
1. User logs in via email/password or Google OAuth (Passport `passport-google-oauth20`).
2. On success, generate **access token** (short-lived, 15 min) and **refresh token** (7d), both set as `httpOnly`, `secure`, `sameSite: strict` cookies.
3. Refresh token hash stored in DB (`User.refreshTokens[]`) for revocation/rotation.
4. `verifyJWT` middleware reads access token from cookie, attaches `req.user`.
5. `/auth/refresh` endpoint rotates tokens using the refresh cookie.
6. Logout clears cookies + removes refresh token from DB.

**Libraries:**
- `jsonwebtoken`
- `passport`, `passport-google-oauth20`, `passport-jwt`
- `bcrypt` (or `argon2` — stronger, recommended)
- `cookie-parser`
- `express-session` (only if using Passport session strategy; can be avoided with pure JWT)
- `helmet` — secure HTTP headers
- `express-rate-limit` + `rate-limit-redis` — brute force protection
- `cors` (configured with credentials: true + explicit origin)
- `express-mongo-sanitize` — NoSQL injection protection
- `xss-clean` — XSS sanitization
- `hpp` — HTTP param pollution protection
- `zod` or `joi` — input validation
- `csurf` or double-submit-cookie CSRF pattern (needed since you're using cookies)
- `dotenv` + `envalid` for env validation

---

## 4. Core Schemas (Mongoose)

### 4.1 User
```js
{
  name: String,
  email: { type: String, unique: true },
  password: { type: String, select: false },      // null if Google OAuth
  googleId: { type: String, unique: true, sparse: true },
  avatar: String,
  role: { type: String, enum: ['bidder', 'admin', 'superadmin'], default: 'bidder' },
  organizationName: String,
  phone: String,
  isVerified: { type: Boolean, default: false },
  refreshTokens: [{ token: String, createdAt: Date, expiresAt: Date }],
  govProfile: {                                     // linked mock gov identity
    udyamNumber: String,
    gstin: String,
    pan: String,
    cin: String
  },
  createdAt: Date, updatedAt: Date
}
```

### 4.2 Tender (posted by Admin)
```js
{
  title: String,
  tenderId: { type: String, unique: true },       // auto-generated e.g. GEM/2026/XXXX
  department: String,
  organization: String,
  description: String,
  category: String,
  emdAmount: Number,
  bidStartDate: Date,
  bidEndDate: Date,
  status: { type: String, enum: ['draft','published','closed','awarded'], default: 'draft' },
  requiredDocuments: [{
    docType: { type: String, enum: [
      'UDYAM_MSME','GST_REGISTRATION','GST_RETURNS','PAN','ITR',
      'MAKE_IN_INDIA','EPFO','ESIC','STARTUP_INDIA','NSIC',
      'OEM_AUTHORIZATION','BLACKLIST_DECLARATION','DIGILOCKER_DOC','OTHER'
    ]},
    mandatory: { type: Boolean, default: true },
    description: String
  }],
  eligibilityCriteria: [String],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  totalBidsReceived: { type: Number, default: 0 },
  createdAt: Date, updatedAt: Date
}
```

### 4.3 Bid (submitted by User)
```js
{
  tender: { type: mongoose.Schema.Types.ObjectId, ref: 'Tender' },
  bidder: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
  status: { type: String, enum: ['submitted','under_review','verified','flagged','shortlisted','rejected'], default: 'submitted' },
  complianceReport: { type: mongoose.Schema.Types.ObjectId, ref: 'ComplianceReport' },
  submittedAt: Date,
  version: { type: Number, default: 1 }              // for resubmission tracking
}
```

### 4.4 Document
```js
{
  bid: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid' },
  docType: String,
  fileUrl: String,                 // S3 URL
  fileKey: String,                 // S3 key (for deletion)
  originalName: String,
  mimeType: String,
  size: Number,
  ocrText: String,                 // extracted raw text
  extractedFields: mongoose.Schema.Types.Mixed,   // structured JSON from OCR/LLM
  verificationStatus: { type: String, enum: ['pending','verified','mismatch','missing','invalid'], default: 'pending' },
  aiRemarks: String,
  uploadedAt: Date
}
```

### 4.5 GovRecord (mock government database — simulating Udyam/GST/PAN/etc.)
```js
{
  recordType: { type: String, enum: ['UDYAM','GSTN','PAN','EPFO','ESIC','STARTUP_INDIA','NSIC','MCA21','BLACKLIST'] },
  referenceNumber: String,     // e.g. Udyam number / GSTIN / PAN
  data: mongoose.Schema.Types.Mixed,   // e.g. { status:'Active', filingStatus:'Up-to-date', ... }
  isValid: Boolean,
  lastSyncedAt: Date
}
```
This is your **dummy government portal simulation layer** — the agentic AI cross-checks document `extractedFields` against this collection instead of live APIs.

### 4.6 ComplianceReport (AI Output)
```js
{
  bid: { type: mongoose.Schema.Types.ObjectId, ref: 'Bid' },
  overallScore: Number,             // 0-100
  riskLevel: { type: String, enum: ['Low','Medium','High'] },
  documentChecks: [{
    docType: String,
    status: String,             // matched / mismatch / missing
    confidence: Number,
    issues: [String]
  }],
  aiSummary: String,                 // natural language summary
  aiRecommendation: { type: String, enum: ['Qualify','Reject','Manual Review'] },
  finalDecision: { type: String, enum: ['Pending','Qualified','Disqualified'], default: 'Pending' },  // set by admin
  decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  generatedAt: Date
}
```

### 4.7 Notification
```js
{
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ['NEW_TENDER','BID_RECEIVED','VERIFICATION_DONE','SHORTLISTED','TENDER_CLOSING'] },
  message: String,
  relatedId: mongoose.Schema.Types.ObjectId,
  isRead: { type: Boolean, default: false },
  createdAt: Date
}
```

### 4.8 AuditLog
```js
{
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: String,                  // e.g. "TENDER_PUBLISHED", "BID_VERIFIED", "DOC_UPLOADED"
  targetType: String,
  targetId: mongoose.Schema.Types.ObjectId,
  metadata: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  timestamp: Date
}
```

---

## 5. Admin & User Flow Structure (Step-by-Step)

### 5.1 Admin Flow Diagram

```
[Admin Login (JWT/Google)]
        │
        ▼
[Admin Dashboard]
   ├── Tab: Past Tenders  (status: closed / awarded)
   └── Tab: New Tenders   (status: draft / published)
        │
        ▼
[Create New Tender Form]
   - title, department, category, EMD amount
   - bidStartDate / bidEndDate
   - eligibilityCriteria[]
   - requiredDocuments[] (checklist: Udyam, GST, PAN, ITR,
     EPFO, ESIC, Startup India, NSIC, OEM Auth, Blacklist Decl, etc.)
        │
        ▼
[Save as Draft]  ──or──  [Publish Tender]
        │
        ▼ (on publish)
   - Tender.status = 'published'
   - AuditLog: TENDER_PUBLISHED
   - socket.io emit 'tender:new' → all bidder rooms
   - Notification docs created for bidders
        │
        ▼
[Tender goes live — bidders start applying]
        │
        ▼
[Admin: Bid Review Tab for a Tender]
   - List of all Bids received (real-time count via socket)
   - Each row: bidder name, submittedAt, complianceReport.overallScore,
     riskLevel, status
   - Sort/filter by score, risk, document mismatch type
        │
        ▼
[Click into a Bid → Bid Detail View]
   - Per-document verification status (matched/mismatch/missing)
   - AI remarks + confidence per field
   - Side-by-side: extracted value vs GovRecord expected value
        │
        ▼
[AI Summary Panel] (auto-generated after deadline or on-demand)
   - "42 bids received, avg score 68, 8 flagged High risk for GST mismatch..."
        │
        ▼
[AI Shortlist Suggestion]
   - Ranked list by score (risk-penalized)
   - Admin reviews, can override
        │
        ▼
[Admin Final Decision per Bid]
   - Qualify / Reject / Manual Review
   - ComplianceReport.finalDecision updated, decidedBy = admin.id
   - AuditLog: BID_DECISION
   - socket.io emit → notify bidder of outcome
        │
        ▼
[Tender moves to 'closed' → 'awarded'] → appears under "Past Tenders"
```

### 5.2 User (Bidder) Flow Diagram

```
[Bidder Login/Register (JWT/Google)]
   - optional: link govProfile (Udyam no., GSTIN, PAN — dummy values)
        │
        ▼
[Bidder Dashboard]
   ├── Browse Published Tenders (with real-time 'tender:new' updates)
   └── My Bids (submitted / under review / verified / shortlisted / rejected)
        │
        ▼
[Open Tender Detail Page]
   - eligibilityCriteria, EMD, dates
   - requiredDocuments checklist (mandatory vs optional flagged)
        │
        ▼
[Upload Documents]
   - one upload slot per requiredDocuments[] entry
   - client-side file type/size check → multer/multer-s3 upload → S3
   - Document record created: verificationStatus = 'pending'
        │
        ▼
[Submit Bid] (enabled only when all mandatory docs uploaded)
   - Bid.status = 'submitted', submittedAt = now
   - AuditLog: BID_SUBMITTED
   - Enqueue OCR Job per document → ocrQueue
        │
        ▼
[Background: OCR Worker]
   - Extract raw text + structured fields per document
   - Update Document.extractedFields, ocrText
        │
        ▼ (once all docs for the bid are OCR'd)
[Background: AI Verification Worker]
   - Cross-check extractedFields vs GovRecord (mock gov DB)
   - Per-doc verdict: verified / mismatch / missing / invalid
   - Compute overallScore, riskLevel
   - Generate aiSummary + aiRecommendation
   - Save ComplianceReport, link to Bid
   - Bid.status = 'under_review' → 'verified' or 'flagged'
        │
        ▼
[socket.io emit → bidder notified]
   - "Your bid has been verified — Score: 82/100"
        │
        ▼
[Bidder: View Compliance Breakdown]
   - Per-document status, own score/risk level
   - (Admin-only: raw AI reasoning/internal notes hidden from bidder)
        │
        ▼
[Bidder waits for Admin Final Decision]
        │
        ▼
[Notification: Qualified / Rejected / Manual Review]
   - Bid.status updated accordingly
   - Bid appears under "My Bids" with final outcome + audit trail visible
```

### 5.3 Cross-Cutting Flow (Where Admin & User Paths Meet)

```
Admin publishes tender ──socket──> Bidder sees new tender instantly
Bidder submits bid ──socket──> Admin dashboard bid counter increments live
AI verification completes ──socket──> both Admin (review queue) and Bidder (own status) notified
Admin makes final decision ──socket + email──> Bidder notified of outcome
```

---

## 6. Agentic AI Layer (Background)

Use **LangChain.js** (or a simple custom agent loop) with tool-calling:

```
Agent Tools:
 - lookupGovRecord(type, referenceNumber)   → queries GovRecord collection
 - getDocumentOCRData(documentId)           → fetches extractedFields
 - flagIssue(bidId, docType, issue)
 - computeScore(bidId)
 - generateSummary(bidId)
```

**Pipeline per bid:**
```
Bid submitted
  → OCR Queue (per doc) → extract text/fields
  → AI Verification Queue (per bid, waits for all docs)
      → Agent iterates required docs
      → For each: compare extracted vs GovRecord
      → Produce per-doc verdict + confidence
      → Aggregate → overallScore + riskLevel + aiSummary + aiRecommendation
      → Save ComplianceReport
      → emit socket event to bidder + admin
```

**Shortlist Agent** (runs after tender deadline or on-demand):
```
Fetch all ComplianceReports for tender
  → Rank by score desc, penalize High risk
  → Generate natural-language batch summary ("42 bidders evaluated, 8 flagged for GST mismatch...")
  → Suggest shortlist list (top N or score threshold)
  → Admin reviews & confirms
```

Since you don't have real government API access, `govMock.service.js` should **seed `GovRecord`** with a mix of clean and intentionally faulty records (mismatched GSTIN, expired Udyam, missing ITR) so your demo can showcase both pass and fail cases convincingly.

---

## 7. OCR + File Handling Libraries

| Purpose | Library |
|---|---|
| File upload (multipart) | `multer` |
| Direct-to-S3 upload | `multer-s3` |
| Cloud storage SDK | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` (for signed URLs) |
| Image preprocessing (deskew, contrast) before OCR | `sharp` |
| OCR engine (offline/free) | `tesseract.js` |
| OCR engine (higher accuracy, cloud) | `@google-cloud/vision` or AWS Textract SDK |
| PDF → image conversion (for scanned PDFs) | `pdf-to-img` or `pdf-poppler` |
| PDF text extraction (digital PDFs) | `pdf-parse` |
| Virus/malware scan on upload (nice-to-have) | `clamscan` |
| File type validation | `file-type` (checks real MIME, not just extension) |

---

## 8. Realtime & Background Jobs

| Purpose | Library |
|---|---|
| Realtime notifications | `socket.io` (+ `socket.io-client` on frontend) |
| Job queue | `bullmq` (Redis-backed, robust retries/concurrency) |
| Redis client | `ioredis` |
| Cron-like scheduled jobs (e.g. auto-close tenders) | `node-cron` or BullMQ repeatable jobs |

**Socket rooms:** `admin:<orgId>`, `bidder:<userId>`, `tender:<tenderId>` — scope events precisely instead of broadcasting globally.

---

## 9. General Backend Libraries

| Purpose | Library |
|---|---|
| Logging | `winston` + `morgan` (HTTP logs) |
| Env validation | `envalid` |
| API documentation | `swagger-jsdoc` + `swagger-ui-express` |
| Testing | `jest` + `supertest` |
| Compression | `compression` |
| Request validation | `zod` (recommend over Joi for TS-friendliness) |
| Error handling | custom `ApiError` + centralized `error.middleware.js` |
| Pagination | `mongoose-paginate-v2` |
| ID generation (tender IDs) | `nanoid` |
| Date handling | `dayjs` |
| Background AI orchestration | `langchain` (`@langchain/anthropic` or `@langchain/openai`) |

---

## 10. Security Checklist (important for SIH judges too)

- httpOnly + secure + sameSite cookies for JWT — never store tokens in localStorage
- Refresh token rotation + revocation list in DB
- `helmet`, `cors` with explicit origin + credentials
- Rate limiting on `/auth/*` and `/bid/submit`
- Role-based access control middleware (`admin`, `bidder`)
- Input validation with `zod` on every route
- File type + size whitelisting on uploads, signed S3 URLs (no public buckets)
- Audit log for every state-changing action (tender publish, bid decision, document override)
- Encrypt sensitive `govProfile` fields at rest (e.g. `mongoose-field-encryption`) — nice differentiator for the pitch

---

## 11. Suggested Differentiator Features for SIH Pitch

- **Explainability panel**: show *why* AI flagged a document (side-by-side extracted value vs expected gov record value)
- **Confidence scores per field**, not just per document
- **Version history** for resubmitted documents
- **Admin override log**: track every case where admin disagreed with AI recommendation (feeds a feedback loop / "model improvement" narrative)
- **Bidder self-check tool**: let bidders pre-validate documents before final submission (reduces AI queue load and improves UX)
- **Multi-language OCR support** (Tesseract supports Hindi + regional languages — strong for GeM's pan-India base)
- **Exportable PDF compliance certificate** per bid for records/audit
