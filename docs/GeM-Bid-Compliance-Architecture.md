# AI-Powered Bid Compliance Verification Platform - Full Architecture

## 1. High-Level Stack

- **Bidder Portal:** React 18 (Vite) + TailwindCSS, Lucide Icons, Socket.io-client on Port `5173`
- **Procurement Officer Dashboard:** React 18 (Vite) + TailwindCSS, 3-Pane Inspection Workbench on Port `5174`
- **Backend API:** Node.js + Express 5 (MVC Architecture), MongoDB + Mongoose on Port `8000`
- **Realtime Gateway:** Socket.io WebSockets
- **Background Jobs & Worker Queues:** BullMQ + Redis (`ioredis`) on Port `6379` (with in-memory async fallback)
- **Document OCR Engine:** PyMuPDF + Tesseract OCR pipeline in `ocr-engine/`
- **Agentic AI Compliance Layer:** LangGraph 1.2+ multi-agent state graph (5 LLM agents + 2 deterministic verification engines) in `ai-engine/`
- **Authentication:** JWT (access + refresh tokens in `httpOnly` cookies) + Google OAuth 2.0 (`passport-google-oauth20`) for Officers + Email verification / Password reset (`nodemailer`)
- **Synthetic Ground-Truth Oracle Suite:** `SynthDoc` (Python 3.10+, ReportLab, PyMuPDF, Pillow) on Port `8080`
- **Operations & Management:** Unified script suite in `scripts/` and root `./run.sh` with live ASCII service health monitoring

---

## 2. Platform Port Allocations

| Subsystem | Port | Protocol | Status Monitor Command |
|---|---|---|---|
| **Bidder Portal UI** | `5173` | HTTP | `bash scripts/health-check.sh` |
| **Officer Dashboard UI** | `5174` | HTTP | `bash scripts/health-check.sh` |
| **Backend REST API** | `8000` | HTTP | `curl http://localhost:8000/api/v1/health` |
| **MongoDB Store** | `27017`| TCP | `nc -z 127.0.0.1 27017` |
| **Redis Broker** | `6379` | TCP | `redis-cli ping` |
| **SynthDoc Studio** | `8080` | HTTP | `curl http://localhost:8080/` |

---

## 3. Directory Structure (`backend/src/` & Monorepo)

```text
ComplyGeM/
├── run.sh                             # Master launcher shortcut
├── scripts/                           # Unified operations suite
│   ├── setup.sh                       # Environment installer
│   ├── health-check.sh                # Live ASCII service monitor
│   ├── start-all.sh                   # All-in-one runner with health dashboard
│   ├── run-backend.sh                 # Backend API launcher (:8000)
│   ├── run-frontend.sh                # Dual-portal launcher (:5173 & :5174)
│   ├── run-ocr.sh                     # OCR pipeline runner
│   └── run-ai.sh                      # AI compliance evaluator
├── frontend/
│   ├── bidder-portal/                 # Bidder application portal (:5173)
│   └── officer-dashboard/             # Officer evaluation cockpit (:5174)
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── passport.js            # Passport Google OAuth2 strategy (guarded)
│   │   │   └── redis.js               # ioredis client instance for BullMQ
│   │   ├── db/
│   │   │   ├── index.js               # MongoDB connection lifecycle & offline fallback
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
│   │   ├── sockets/
│   │   │   └── socket.gateway.js      # Socket.io connection & room manager
│   │   ├── utils/
│   │   │   ├── apiResponse.js         # Standardized JSON response envelope
│   │   │   ├── apiError.js            # Standardized API error exception class
│   │   │   └── asyncHandler.js        # Async route handler wrapper
│   │   ├── constants.js               # System enums, statuses, document types
│   │   ├── app.js                     # Express middleware stack, /api/v1/health & routes
│   │   └── index.js                   # Server bootstrap, DB connect & Socket.io init
│   └── package.json
├── ocr-engine/                        # Document Extraction Subsystem
│   ├── pipeline.py                    # PyMuPDF + Tesseract extraction pipeline
│   ├── requirements.txt               # OCR dependencies
│   ├── company_1/ ... company_3/      # PDF test dossiers
│   └── outputs/                       # Standardized compliance JSON outputs
├── ai-engine/                         # Multi-Agent Compliance Intelligence
│   ├── orchestrator.py                # LangGraph state machine & node execution
│   ├── run_profile.py                 # Multi-profile test runner (profiles 1 to 4)
│   ├── agents/                        # 5 AI Agents (Requirement, Evidence, Investigator, Rec, Critic)
│   ├── engine/                        # Deterministic rules & calculation engines
│   ├── models/                        # Pydantic schemas (AgentState, EvaluationReport)
│   ├── data/                          # legal_presets.json, profile definitions
│   └── venv_mac/                      # Python 3.13 verified environment
├── SynthDoc/                          # Ground-Truth Synthetic Test Studio (:8080)
└── docs/                              # Architectural & planning specifications
```

---

## 4. Auth Architecture (JWT + Cookies + Google OAuth)

### Flow:
1. **Bidder Auth:** Registers with email/password, receives verification token via Nodemailer, verifies email, and logs in.
2. **Officer Auth:** Can register via email/password or authenticate via Google OAuth 2.0 (`passport-google-oauth20`). First-time Google officers are prompted to set an optional password.
3. **Token Issuance:** On successful login, the server generates an **access token** (short-lived) and a **refresh token** (long-lived), set as `httpOnly`, `sameSite: strict` cookies.
4. **Session Maintenance:** `verifyJWT` extracts tokens from cookies (or Bearer header), verifies signature, and attaches `req.user`.
5. **Token Rotation:** `/api/v1/auth/refresh-token` uses the valid refresh cookie to issue a new access token.
6. **Logout:** Clears cookies and wipes the stored refresh token from the database.

---

## 5. Core Mongoose Schemas

- **`User`** (`src/models/user.model.js`): Accounts, hashed passwords, roles (`BIDDER`, `PROCUREMENT_OFFICER`), tokens.
- **`Tender`** (`src/models/tender.model.js`): Tender specifications, eligibility rules, document checklist.
- **`Bid`** (`src/models/bid.model.js`): Submissions, declared attributes (`is_msme`, turnover), linked documents.
- **`Document`** (`src/models/document.model.js`): Uploaded files, OCR raw text chunks, extracted key-values.
- **`GovRecord`** (`src/models/govRecord.model.js`): Simulated government portal records (`GSTN`, `UDYAM`, `PAN`...).
- **`GovApiVerification`** (`src/models/govApiVerification.model.js`): Mismatch & discrepancy logging.
- **`ComplianceReport`** (`src/models/complianceReport.model.js`): AI compliance evaluation, risk levels, 3-section report.
- **`AuditLog`** (`src/models/auditLog.model.js`): Immutable audit trail for all critical operations.

---

## 6. SynthDoc Synthetic Test Oracle Studio

`SynthDoc` provides the synthetic testing foundation for benchmarking the automated verification pipeline:

```text
SynthDoc Engine:
  ├── personas.py       ──> 5 Baseline Personas + Tender Definitions
  ├── fault_injector.py ──> Master Defect Catalog (Omissions, Expired BIS, GST Mismatches, Debarment)
  ├── templates/        ──> 11 ReportLab Statutory Templates (PAN, GST REG-06, Udyam, etc.)
  ├── rasterizer.py     ──> 200 DPI Realistic Scan Generator (PyMuPDF + Pillow)
  └── packager.py       ──> Emits ground_truth_test_oracle.json, raw_ocr_extracted.json, ZIP
```

---

## 7. Realtime & Asynchronous Processing

- **Job Queues:** BullMQ Redis queues (`ocrQueue`, `aiVerificationQueue`) decouple heavy document analysis and LLM calls from the Express HTTP cycle.
- **Socket Rooms:** `admin`, `bidder:<userId>`, and `tender:<tenderId>` notify officers and bidders immediately when:
  - A new tender is published (`tender:new`).
  - A bid is submitted (`bid:received`).
  - OCR extraction finishes (`ocr:completed`).
  - Compliance evaluation finishes (`compliance:evaluated`).
  - An officer renders a qualification decision (`bid:decision`).
