# AI-Powered Bid Compliance Verification Platform - Full Architecture

## 1. High-Level Stack

- **Frontend (Target Client):** React (Vite) + Redux Toolkit / Zustand, TailwindCSS, Socket.io-client
- **Backend:** Node.js + Express 5 (MVC Architecture), MongoDB + Mongoose
- **Realtime:** Socket.io
- **Background Jobs & Worker Queues:** BullMQ + Redis (`ioredis`)
- **File & Asset Storage:** Cloudinary / AWS S3 (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) + Local disk / Multer
- **OCR Engine:** Tesseract.js (Node.js offline worker) + PyMuPDF / Python OCR bridges
- **Agentic AI & Compliance Layer:** LangChain (`langchain`, `@langchain/langgraph`) orchestrating LLM tool-calling against mock government databases (`GovRecord`)
- **Authentication:** JWT (access + refresh tokens in `httpOnly` cookies) + Google OAuth 2.0 (`passport-google-oauth20`) for Officers + Email verification / Password reset (`nodemailer`)
- **Synthetic Ground-Truth Oracle Suite:** `SynthDoc` (Python 3.10+, ReportLab, PyMuPDF, Pillow) for generating high-fidelity test documents and benchmark oracles

---

## 2. Directory Structure (`backend/src/` & Monorepo)

```text
ComplyGeM/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── passport.js            # Passport Google OAuth2 strategy
│   │   │   └── redis.js               # ioredis client instance for BullMQ
│   │   ├── db/
│   │   │   ├── index.js               # MongoDB connection lifecycle
│   │   │   └── seedGovRecords.js      # Mock government registry seed script
│   │   ├── models/
│   │   │   ├── user.model.js          # Bidder & Officer accounts, tokens, OAuth
│   │   │   ├── tender.model.js        # Tender specs, eligibility rules, document checklist
│   │   │   ├── bid.model.js           # Bid submissions & declared attributes
│   │   │   ├── document.model.js      # OCR raw text chunks & extracted key-values
│   │   │   ├── govRecord.model.js     # Simulated gov registry store (GSTN, Udyam, PAN...)
│   │   │   ├── govApiVerification.model.js # Verification discrepancy logs
│   │   │   ├── complianceReport.model.js   # AI score, risk level, findings, admin decisions
│   │   │   ├── notification.model.js  # Realtime & persistent user notifications
│   │   │   ├── auditLog.model.js      # Comprehensive system audit trail
│   │   │   ├── organization.model.js  # CPSE / Ministry organization entities
│   │   │   └── index.js               # Central Mongoose model exports
│   │   ├── controllers/
│   │   │   ├── auth.controller.js     # Bidder & Officer auth, tokens, email verification
│   │   │   ├── googleAuth.controller.js # Google OAuth callback handler
│   │   │   ├── tender.controller.js   # Tender creation, publishing, closing
│   │   │   ├── bid.controller.js      # Bid submission & status queries
│   │   │   ├── document.controller.js # Document metadata & OCR payload persistence
│   │   │   ├── compliance.controller.js # AI report ingestion & final officer decisions
│   │   │   ├── admin.controller.js    # Shortlist recommendations & audit log inspection
│   │   │   ├── dashboard.controller.js# Officer and Bidder KPI metrics
│   │   │   └── govMock.controller.js  # Direct mock endpoints for GSTN, Udyam, PAN
│   │   ├── routes/
│   │   │   ├── auth.routes.js         # /api/v1/auth routes
│   │   │   ├── tender.routes.js       # /api/v1/tenders routes
│   │   │   ├── bid.routes.js          # /api/v1/bids routes
│   │   │   ├── document.routes.js     # /api/v1/documents routes
│   │   │   ├── compliance.routes.js   # /api/v1/compliance routes
│   │   │   ├── admin.routes.js        # /api/v1/admin routes
│   │   │   ├── dashboard.routes.js    # /api/v1/dashboard routes
│   │   │   └── govMock.routes.js      # /api/v1/gov routes
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js     # verifyJWT token extraction & verification
│   │   │   ├── role.middleware.js     # verifyRole RBAC enforcement
│   │   │   └── error.middleware.js    # Global ApiError exception handler
│   │   ├── jobs/
│   │   │   ├── queues/
│   │   │   │   ├── ocrQueue.js        # BullMQ queue for document OCR processing
│   │   │   │   └── aiVerificationQueue.js # BullMQ queue for AI verification
│   │   │   └── workers/
│   │   │       ├── ocrWorker.js       # BullMQ worker executing OCR pipelines
│   │   │       └── verificationWorker.js # BullMQ worker executing AI verification
│   │   ├── services/
│   │   │   ├── email.service.js       # Nodemailer verification & reset emails
│   │   │   ├── ocr_service.py         # Python OCR bridge entrypoint
│   │   │   ├── agentic_ai_service.py  # Python Agentic AI runner entrypoint
│   │   │   └── gov_mock_service.py    # Python Gov Mock simulation entrypoint
│   │   ├── sockets/
│   │   │   └── socket.gateway.js      # Socket.io connection & room manager
│   │   ├── utils/
│   │   │   ├── apiResponse.js         # Standardized JSON response envelope
│   │   │   ├── apiError.js            # Standardized API error exception class
│   │   │   └── asyncHandler.js        # Async route handler wrapper
│   │   ├── constants.js               # System enums, statuses, document types
│   │   ├── app.js                     # Express middleware stack & route mounting
│   │   └── index.js                   # Server bootstrap, DB connect & Socket.io init
│   └── package.json
├── SynthDoc/                          # Ground-Truth Synthetic Test Studio
│   ├── config/personas.py             # 5 pre-configured benchmark personas & tenders
│   ├── core/                          # Fault injector, rasterizer, packager, generator
│   ├── templates/                     # 11 statutory document Python templates (ReportLab)
│   ├── generate.py                    # CLI generator for test bundles & oracle feeds
│   ├── server.py                      # Flask / HTTP dashboard for inspecting packages
│   └── README.md
├── ComplyGeM.md                       # SIH 2026 Problem Statement Specification
└── README.md                          # Repository Root Documentation
```

---

## 3. Auth Architecture (JWT + Cookies + Google OAuth)

### Flow:
1. **Bidder Auth:** Registers with email/password, receives verification token via Nodemailer, verifies email, and logs in.
2. **Officer Auth:** Can register via email/password or authenticate via Google OAuth 2.0 (`passport-google-oauth20`). First-time Google officers are prompted to set an optional password.
3. **Token Issuance:** On successful login, the server generates an **access token** (short-lived) and a **refresh token** (long-lived), set as `httpOnly`, `sameSite: strict` cookies.
4. **Session Maintenance:** `verifyJWT` extracts tokens from cookies (or Bearer header), verifies signature, and attaches `req.user`.
5. **Token Rotation:** `/api/v1/auth/refresh-token` uses the valid refresh cookie to issue a new access token.
6. **Logout:** Clears cookies and wipes the stored refresh token from the database.

---

## 4. Core Mongoose Schemas

### 4.1 User (`src/models/user.model.js`)
```javascript
{
  name: { type: String, required: true },
  companyName: { type: String },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String },
  authProvider: { type: String, enum: ["local", "google"], default: "local" },
  googleId: { type: String, unique: true, sparse: true },
  role: { type: String, enum: ["BIDDER", "PROCUREMENT_OFFICER", "ADMIN", "SUPERADMIN"], default: "BIDDER" },
  isVerified: { type: Boolean, default: false },
  isPasswordSet: { type: Boolean, default: true },
  emailVerificationToken: String,
  emailVerificationExpiry: Date,
  forgotPasswordToken: String,
  forgotPasswordExpiry: Date,
  refreshToken: String
}
```

### 4.2 Tender (`src/models/tender.model.js`)
```javascript
{
  tender_id: { type: String, required: true, unique: true },
  organization: { type: String, required: true },
  issuer: { type: String },
  title: { type: String, required: true },
  department: { type: String, required: true },
  description: { type: String },
  category: { type: String },
  emdAmount: { type: Number, default: 0 },
  bidStartDate: { type: Date, required: true },
  bidEndDate: { type: Date, required: true },
  status: { type: String, enum: ["draft", "published", "closed", "awarded"], default: "draft" },
  eligibility_criteria: [{
    criterion_id: String,
    field: String,
    operator: { type: String, enum: ["gte", "lte", "eq", "gt", "lt", "contains", "in", "ne"] },
    value: mongoose.Schema.Types.Mixed,
    mandatory: { type: Boolean, default: true }
  }],
  required_documents: [{ type: String }],
  totalBidsReceived: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}
```

### 4.3 Bid (`src/models/bid.model.js`)
```javascript
{
  bidder_id: { type: String, required: true },
  tender_id: { type: String, required: true },
  tender: { type: mongoose.Schema.Types.ObjectId, ref: "Tender", required: true },
  bidder: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  documents: [{ type: mongoose.Schema.Types.ObjectId, ref: "Document" }],
  declared_attributes: {
    is_msme: { type: Boolean, default: false },
    is_startup_india: { type: Boolean, default: false },
    annual_turnover_inr: { type: Number },
    local_content_percent_claimed: { type: Number }
  },
  status: { type: String, enum: ["submitted", "under_review", "verified", "flagged", "shortlisted", "rejected"], default: "submitted" },
  complianceReport: { type: mongoose.Schema.Types.ObjectId, ref: "ComplianceReport" },
  version: { type: Number, default: 1 }
}
```

### 4.4 Document (`src/models/document.model.js`)
```javascript
{
  document_id: { type: String, required: true, unique: true },
  doc_type: { type: String, required: true },
  filename: { type: String, required: true },
  source_file: { type: String },
  pages: { type: Number, default: 1 },
  ocr_confidence: { type: Number },
  extracted_fields: { type: Map, of: mongoose.Schema.Types.Mixed },
  parsed_text_chunks: [{
    chunk_id: String,
    page: Number,
    text: String,
    bounding_box: { x: Number, y: Number, width: Number, height: Number }
  }],
  fileUrl: String,
  fileKey: String,
  verificationStatus: { type: String, enum: ["pending", "verified", "mismatch", "missing", "invalid"], default: "pending" },
  aiRemarks: String
}
```

### 4.5 GovRecord (`src/models/govRecord.model.js`)
```javascript
{
  recordType: { type: String, enum: ["GSTN", "UDYAM", "PAN", "EPFO", "ESIC", "STARTUP_INDIA", "NSIC", "MCA21", "BLACKLIST"], required: true },
  referenceNumber: { type: String, required: true },
  status: { type: String, default: "Active" },
  data: { type: mongoose.Schema.Types.Mixed, default: {} },
  isValid: { type: Boolean, default: true },
  lastSyncedAt: { type: Date, default: Date.now }
}
```

### 4.6 ComplianceReport (`src/models/complianceReport.model.js`)
```javascript
{
  bid: { type: mongoose.Schema.Types.ObjectId, ref: "Bid" },
  bidder_id: { type: String, required: true },
  tender_id: { type: String, required: true },
  overallScore: { type: Number, required: true, min: 0, max: 100 },
  riskLevel: { type: String, enum: ["Low", "Medium", "High"], required: true },
  verifications: [{
    type: { type: String },
    api: { type: String },
    identifier: { type: String },
    status: { type: String, enum: ["VERIFIED", "MISMATCH", "NOT_FOUND", "FAILED"] },
    discrepancy: mongoose.Schema.Types.Mixed
  }],
  documentChecks: [{
    docType: String,
    status: String,
    confidence: Number,
    issues: [String]
  }],
  criteriaEvaluations: [{
    criterion_id: String,
    field: String,
    operator: String,
    expected_value: mongoose.Schema.Types.Mixed,
    actual_value: mongoose.Schema.Types.Mixed,
    is_compliant: Boolean,
    mandatory: Boolean
  }],
  aiSummary: { type: String },
  aiRecommendation: { type: String, enum: ["Qualify", "Reject", "Manual Review"], required: true },
  finalDecision: { type: String, enum: ["Pending", "Qualified", "Disqualified"], default: "Pending" },
  decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}
```

---

## 5. SynthDoc Synthetic Test Oracle Studio

`SynthDoc` provides the synthetic testing foundation for benchmarking the automated verification pipeline:

```text
SynthDoc Engine:
  ├── personas.py       ──> 5 Baseline Personas + Tender Definitions
  ├── fault_injector.py ──> Master Defect Catalog (Omissions, Expired BIS, GST Mismatches, Debarment)
  ├── templates/        ──> 11 ReportLab Statutory Templates (PAN, GST REG-06, Udyam, etc.)
  ├── rasterizer.py     ──> 200 DPI Realistic Scan Generator (PyMuPDF + Pillow)
  └── packager.py       ──> Emits ground_truth_test_oracle.json, raw_ocr_extracted.json, ZIP
```

### Generated Standard JSON Feeds per Bidder:
1. `ground_truth_test_oracle.json`: Machine-readable ground truth specifying deliberate errors, error codes, and expected deductions for unit test assertions.
2. `raw_ocr_extracted.json`: High-confidence OCR output for every document page.
3. `portal_api_responses.json`: Direct mock portal gateway responses.
4. `compliance_evaluation.json`: Automated evaluation against the 14 mandatory statutory checkpoints.
5. `ai_recommendation.json`: Decision support recommendation (`Qualify`, `Reject`, `Manual Review`).

---

## 6. Realtime & Asynchronous Processing

- **Job Queues:** BullMQ Redis queues (`ocrQueue`, `aiVerificationQueue`) decouple heavy document analysis and LLM calls from the Express HTTP cycle.
- **Socket Rooms:** `admin`, `bidder:<userId>`, and `tender:<tenderId>` notify officers and bidders immediately when:
  - A new tender is published (`tender:new`).
  - A bid is submitted (`bid:received`).
  - OCR extraction finishes (`ocr:completed`).
  - Compliance evaluation finishes (`compliance:evaluated`).
  - An officer renders a qualification decision (`bid:decision`).
