# ComplyGeM: Full Platform System Architecture & Implementation Reference

## 1. High-Level Technology Stack

- **Bidder Portal UI:** React 18 (Vite) + TailwindCSS, Lucide Icons, Socket.io-client on Port `5173`.
- **Procurement Officer Dashboard:** React 18 (Vite) + TailwindCSS, 3-Pane Inspection Workbench on Port `5174`.
- **Backend REST API:** Node.js + Express 5 (MVC Architecture), MongoDB + Mongoose on Port `8000`.
- **Python Service Bridge:** FastAPI + Uvicorn on Port `8001` with CLI subprocess fallback (`bridge_cli.py`).
- **Realtime Gateway:** Socket.io WebSockets with event broadcast helpers.
- **Background Jobs & Worker Queues:** BullMQ + Redis (`ioredis`) on Port `6379` with in-memory async fallback.
- **Document OCR Subsystem:** PyMuPDF + Tesseract OCR pipeline in `ocr-engine/`.
- **Multi-Agent AI Compliance Engine:** LangGraph 1.2+ state graph (5 LLM agents + 2 deterministic rule engines) in `ai-engine/`.
- **Master Environment & Virtualenv:** Single root `.env`, root `.env.example`, root `requirements.txt`, and root `venv/`.
- **Authentication & RBAC:** JWT (access + refresh tokens in `httpOnly` cookies) + Google OAuth 2.0 (`passport-google-oauth20`) for Officers + Email verification / Password reset (`nodemailer`).
- **Operations & Management:** Unified script suite in `scripts/` and master root `./run.sh` with live ASCII service health monitoring.

---

## 2. Platform Port Allocations

| Subsystem | Port | Protocol | Status Monitor Command | Health URL |
|---|---|---|---|---|
| **Bidder Portal UI** | `5173` | HTTP | `bash scripts/health-check.sh` | `http://localhost:5173` |
| **Officer Dashboard UI** | `5174` | HTTP | `bash scripts/health-check.sh` | `http://localhost:5174` |
| **Backend REST API** | `8000` | HTTP | `curl http://localhost:8000/api/v1/health` | `http://localhost:8000/api/v1/health` |
| **Python Service Bridge** | `8001` | HTTP | `curl http://localhost:8001/health` | `http://localhost:8001/health` |
| **MongoDB Store** | `27017`| TCP | `nc -z 127.0.0.1 27017` | `mongodb://127.0.0.1:27017` |
| **Redis Broker** | `6379` | TCP | `redis-cli ping` | `127.0.0.1:6379` |

---

## 3. Directory Structure

```text
ComplyGeM/
├── run.sh                             # Master launcher shortcut (delegates to scripts/start-all.sh)
├── requirements.txt                   # Unified Python dependencies (LangGraph, FastAPI, OCR)
├── .env.example                       # Authoritative master environment configuration template
├── .env                               # Active master secrets (gitignored)
├── venv/                              # Unified Python virtual environment
├── scripts/                           # Operational and management scripts suite
│   ├── setup.sh                       # Complete environment installer (Node + Python venv + tools)
│   ├── health-check.sh                # Live ASCII port & service monitor
│   ├── start-all.sh                   # All-in-one runner with health dashboard & env validation
│   ├── run-backend.sh                 # Backend API launcher (:8000)
│   ├── run-frontend.sh                # Dual-portal launcher (:5173 & :5174)
│   ├── run-bridge.sh                  # Python FastAPI bridge runner (:8001)
│   ├── run-ocr.sh                     # OCR pipeline runner
│   ├── run-ai.sh                      # AI compliance evaluator
│   ├── test-phase2.sh                 # Bridge service test suite
│   ├── test-phase3.sh                 # Worker queue integration test suite
│   └── test-phase5.sh                 # End-to-end verification and audit runner
├── frontend/
│   ├── bidder-portal/                 # Bidder application portal (:5173)
│   │   ├── src/pages/                 # Register, Login, Dashboard, Wizard, Bids, Tenders
│   │   └── src/api/client.ts          # Zero-fallback dynamic Axios client
│   └── officer-dashboard/             # Officer evaluation cockpit (:5174)
│       ├── src/pages/                 # Workbench, Tenders, Shortlists, Reports, AuditLogs
│       └── src/api/client.ts          # Zero-fallback dynamic Axios client
├── backend/
│   ├── src/
│   │   ├── config/                    # Passport OAuth & Redis configuration
│   │   ├── db/                        # MongoDB lifecycle & seedDatabase.js seeder
│   │   ├── models/                    # User, Tender, Bid, Document, ComplianceReport, AuditLog
│   │   ├── controllers/               # Auth, Tender, Bid, Document, Compliance, Admin, Dashboard
│   │   ├── routes/                    # API v1 route mounts
│   │   ├── middlewares/               # JWT auth, role RBAC, error handlers
│   │   ├── jobs/
│   │   │   ├── queues/                # ocrQueue, aiVerificationQueue (BullMQ / In-Memory adapter)
│   │   │   └── workers/               # ocrWorker, verificationWorker
│   │   ├── services/
│   │   │   └── pythonBridge.service.js# Dual-mode Python Bridge client (HTTP + Subprocess)
│   │   └── sockets/
│   │       └── socket.gateway.js      # Real-time WebSocket event broadcaster
│   └── scripts/
│       ├── audit-backend-logic.js     # 30-check backend sanity audit
│       ├── test-phase3-integration.js # Worker queue pipeline integration test
│       └── test-phase5-verification.js# Comprehensive Phase 5 verification test suite
├── ocr-engine/
│   ├── pipeline.py                    # PyMuPDF + Tesseract multi-doc & table extractor
│   ├── company_1/ ... company_3/      # Benchmark test dossiers (PDF certificates)
│   └── outputs/                       # Standardized compliance JSON outputs
├── ai-engine/
│   ├── bridge_service.py              # FastAPI service bridge on port 8001
│   ├── bridge_cli.py                  # Subprocess CLI runner for offline fallback
│   ├── orchestrator.py                # LangGraph StateGraph pipeline runner
│   ├── run_profile.py                 # Multi-profile test runner (profiles 1 to 4)
│   ├── test_key_rotator.py            # Key rotator unit & concurrency test suite
│   ├── agents/                        # 5 AI Agents (Requirement, Evidence, Investigator, Rec, Critic)
│   │   └── key_rotator.py             # Thread-safe Groq key rotator with 429 cooldown
│   ├── engine/                        # Deterministic engines (ComplianceEngine, ScoringEngine)
│   ├── models/                        # Pydantic schemas (AgentState, EvaluationReport)
│   ├── data/                          # legal_presets.json and profile datasets
│   └── tests/                         # 83-test pytest suite
└── docs/                              # System specifications, architecture, and user flows
    ├── ComplyGeM.md
    ├── GeM-Bid-Compliance-Architecture.md
    ├── SIH_INTEGRATION_PLAN.md
    └── UserFlow.md
```

---

## 4. End-to-End Pipeline & Data Flow

```text
[ Bidder submits Application & PDF Dossier ]
                 │
                 ▼
[ Express API: POST /api/v1/bids/submit ]
  1. Validates inputs & saves Bid record
  2. Enqueues job in ocrQueue
  3. Emits Socket.io event: 'new_bid'
                 │
                 ▼
[ BullMQ ocrWorker ]
  1. Emits Socket.io event: 'ocr_progress' (10%)
  2. Invokes Python Bridge (FastAPI :8001 or CLI fallback)
  3. PyMuPDF extracts text & tables; Tesseract OCR handles scanned pages
  4. Parses key-value pairs (GSTIN, PAN, Udyam No, Turnover, UDIN)
  5. Stores Document text chunks & bounding boxes
  6. Automatically hands off payload to aiVerificationQueue
                 │
                 ▼
[ BullMQ verificationWorker ]
  1. Emits Socket.io event: 'ocr_progress' (50%)
  2. Calls LangGraph Multi-Agent cognitive pipeline:
       ├── Requirement Parser: extracts criteria from tender
       ├── Evidence Retriever: matches document evidence chunks
       ├── Compliance Engine: deterministic rules vs. official registries
       ├── Investigator Agent: resolves variations vs true contradictions
       ├── Scoring Engine: computes mathematical score & flags
       ├── Recommendation LLM: generates executive narrative
       └── Critic Agent: validates facts against hallucinations
  3. Saves ComplianceReport document in MongoDB
  4. Records immutable event in AuditLog
  5. Emits Socket.io event: 'compliance_ready' and 'bid_status_changed'
                 │
                 ▼
[ Procurement Officer Dashboard (:5174) ]
  1. Real-time notification received via WebSocket
  2. 3-Pane Workbench renders side-by-side:
       - Left: Bidder declared document values
       - Center: Official GovRecord registry values (with Red highlights on mismatch)
       - Right: AI Compliance Scorecard & Critic Verification
  3. Officer renders final decision: 'Qualified' or 'Disqualified'
```

---

## 5. Security, Resilience & Fallback Controls

1. **Dual-Mode Bridge Execution**:
   - Primary: High-performance HTTP calls to FastAPI Bridge on Port 8001.
   - Secondary: Automatic, transparent fallback to CLI subprocess execution (`bridge_cli.py`) if daemon is offline. Zero request loss.
2. **Groq Key Rotator**:
   - Thread-safe key rotation across multiple Groq keys.
   - 429 rate-limit quarantine with automatic cooldown expiry.
   - Skip cooling keys to guarantee uninterrupted LLM evaluations.
3. **Queue Fallback**:
   - Operates with Redis BullMQ when available.
   - Seamlessly falls back to in-memory asynchronous queues if Redis is offline.
4. **JWT & RBAC**:
   - Dual-token architecture (Access Token in `httpOnly` cookie, Refresh Token in secure cookie).
   - Role-based middleware (`verifyRole('PROCUREMENT_OFFICER', 'ADMIN')`).
5. **Zero Mock Fallback Guarantee**:
   - Both frontends interact purely with the live REST API and WebSockets.
   - No mock fixtures, no fake `localStorage` stores, and no static fallback data.
