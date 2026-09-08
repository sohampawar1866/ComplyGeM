# ComplyGeM: Master Integration Plan & System Architecture

**Document Version:** 2.3.0  
**Status:** Phase 1, Phase 2 & Phase 3 Complete | Ready for Phase 4 (Dual Frontend Live Integration)  
**Target:** CPCL / SIH 2026 Procurement Directorate Automation Platform  

---

## 1. Executive Summary & Repository Organization

The repository has been restructured into a modular, production-ready monorepo consisting of:
- **`frontend/bidder-portal`**: Dedicated vendor application portal (Port `5173`).
- **`frontend/officer-dashboard`**: Dedicated CPCL procurement officer workbench (Port `5174`).
- **`backend`**: Node.js (Express 5 + Mongoose + BullMQ + Redis + Socket.io on Port `8000`).
- **`ocr-engine`**: Unified PyMuPDF + Tesseract OCR document extraction subsystem.
- **`ai-engine`**: Multi-agent LangGraph 1.2+ compliance state graph (5 LLM agents + 2 deterministic rule engines).
- **`scripts` & `./run.sh`**: Unified execution suite with live visual ASCII health monitoring.
- **`SynthDoc`**: Python statutory document test oracle studio (Port `8080`).
- **`docs`**: Authoritative system architectural specifications and integration roadmaps.

---

## 2. Professional Directory Structure

```text
/Volumes/MyData/ComplyGeM/
├── run.sh                          # Root launcher shortcut -> scripts/start-all.sh
├── scripts/                        # Operational and management scripts suite
│   ├── setup.sh                    # Complete environment installer (Node + Python venv + tools)
│   ├── health-check.sh             # Live ASCII port & service monitor
│   ├── start-all.sh                # Graceful all-in-one runner with health table
│   ├── run-backend.sh              # Backend server launcher (:8000)
│   ├── run-frontend.sh             # Dual-portal launcher (:5173 & :5174)
│   ├── run-ocr.sh                  # OCR extraction pipeline runner
│   └── run-ai.sh                   # AI compliance multi-agent evaluator
│
├── frontend/
│   ├── bidder-portal/              # Port 5173 — Vendor / Contractor facing portal
│   └── officer-dashboard/          # Port 5174 — Procurement Officer Cockpit & Workbench
│
├── backend/                        # Port 8000 — Express REST API, BullMQ queues, Socket.io
│   ├── src/
│   │   ├── controllers/            # Bid, Tender, Compliance, Document, Auth controllers
│   │   ├── models/                 # Bid, Tender, ComplianceReport, Document, User models
│   │   ├── routes/                 # Express API routers
│   │   ├── jobs/
│   │   │   ├── queues/             # ocrQueue, aiVerificationQueue (BullMQ)
│   │   │   └── workers/            # ocrWorker, verificationWorker
│   │   ├── sockets/                # Real-time WebSocket gateway
│   │   └── services/               # Bridge services calling OCR and AI engines
│   └── package.json
│
├── ocr-engine/                     # Unified Document Extraction Engine
│   ├── pipeline.py                 # PyMuPDF + Tesseract multi-doc & table extractor
│   ├── requirements.txt            # OCR Python dependencies
│   ├── company_1/ ... company_3/   # Benchmark test dossiers (PDF certificates)
│   └── outputs/                    # Standardized compliance JSON outputs
│
├── ai-engine/                      # LangGraph Agentic Intelligence System
│   ├── orchestrator.py             # StateGraph pipeline runner
│   ├── run_profile.py              # Multi-profile test runner (profiles 1 to 4)
│   ├── agents/                     # 5 AI Agents (Requirement, Evidence, Investigator, Rec, Critic)
│   ├── engine/                     # Deterministic engines (ComplianceEngine, ScoringEngine)
│   ├── models/                     # Pydantic schemas (AgentState, EvaluationReport)
│   ├── data/                       # legal_presets.json, profile definitions
│   ├── requirements.txt            # AI Python dependencies (LangGraph, Groq, etc.)
│   ├── venv_mac/                   # Verified Python 3.13 virtual environment
│   └── .env                        # Groq API keys with key rotation
│
├── SynthDoc/                       # Ground-Truth Synthetic Test Studio (Port 8080)
│   ├── generate.py                 # CLI generator for test bundles & oracle feeds
│   └── server.py                   # Interactive web defect injection studio
│
├── docs/                           # Architecture diagrams, specifications, user flows
│   ├── SIH_INTEGRATION_PLAN.md
│   ├── GeM-Bid-Compliance-Architecture.md
│   └── ComplyGeM.md
│
└── archive/                        # Safely preserved legacy files
    └── legacy_ocr/
```

---

## 3. Redis Deep Dive: Role, Timing & Lifecycle

### Is Redis being used?
**Yes.** Redis is used as the high-throughput, in-memory queue broker for **BullMQ** in the backend.

### What is Redis used for?
1. **Asynchronous Non-Blocking Execution**:
   - Extracting text and tables from 10+ scanned PDFs (GST, PAN, Audited Balance Sheets, UDIN) takes **2 to 8 seconds**.
   - Running the multi-agent LangGraph workflow (5 LLM agents + compliance engine + critic loop) takes **5 to 15 seconds**.
   - If executed synchronously in an Express HTTP route, the bidder's browser would freeze, HTTP connections would time out after 30 seconds, and the server would choke under multiple simultaneous submissions.
2. **Reliable Job Retries & Backoff**:
   - If Groq hits a temporary rate limit or an OCR worker restarts, Redis preserves the job state and automatically retries with exponential backoff (configured in `attempts: 3`).
3. **Queue Prioritization & Isolation**:
   - Heavy OCR work is decoupled from LLM inference, preventing OCR document rendering from exhausting LLM worker threads.

### Where does Redis sit? Is it before OCR or after?
**Redis is used BOTH before OCR and between OCR and AI.**

Here is the exact lifecycle:

```text
[ BIDDER CLICKS "SUBMIT BID" ]
            │
            ▼
 1. HTTP POST /bids/submit (takes ~50ms)
    - Express saves Bid in MongoDB with status: "submitted"
    - Express enqueues job into Redis: 'ocrQueue'
    - Express immediately returns HTTP 201 to Bidder with bidId
    - Bidder UI transitions to "Application Received - Being Reviewed"
            │
            ▼
 2. REDIS: 'ocrQueue' (BEFORE OCR)
    - Redis holds the pending OCR job.
    - 'ocrWorker' pops the job from Redis.
    - 'ocrWorker' executes ocr-engine/pipeline.py on the uploaded PDF files.
    - Extracted chunks, tables, and fields are saved into MongoDB Document model.
            │
            ▼
 3. REDIS: 'aiVerificationQueue' (AFTER OCR / BEFORE AI)
    - Once OCR finishes, 'ocrWorker' enqueues the next job into Redis: 'aiVerificationQueue'.
    - Redis holds the pending AI evaluation job.
    - 'verificationWorker' pops the job from Redis.
    - 'verificationWorker' passes extracted chunks and tender text into ai-engine/orchestrator.py.
            │
            ▼
 4. AI AGENTIC EXECUTION
    - LangGraph runs: Requirement Agent -> Evidence Agent -> Compliance Engine ->
      Investigator Agent -> Scoring Engine -> Recommendation Agent -> Critic Agent.
    - Output: 3-Section EvaluationReport.
            │
            ▼
 5. FINALIZATION & WEBSOCKET EMIT
    - Backend saves ComplianceReport to MongoDB.
    - Backend updates Bid status to "verified" or "flagged".
    - Backend emits WebSocket event to Officer Cockpit & Bidder status screen.
    - Job is marked completed in Redis.
```

### Development Fallback (Zero-Dependency Mode)
To ensure the platform can always be demonstrated even on machines where Redis is not running:
- The backend includes a **Dual-Mode Queue Adapter**:
  - **If Redis is running**: Uses standard BullMQ for enterprise asynchronous queueing.
  - **If Redis is offline**: Automatically falls back to an in-memory asynchronous queue runner so all background processing runs without crashing.

---

## 4. End-to-End Pipelining Specification

The OCR pipeline and AI Agent system are **independent Python modules**. The **Node.js Backend** is the pipeline orchestrator.

### The 4 Standardized Data Contracts

1. **`tender.json`**:
   - Extracted by OCR or read from MongoDB Tender model.
   - Contains: `tender_id`, `title`, `department`, `estimated_value_inr`, `tender_text`, `eligibility_criteria`.
2. **`bidder_documents.json`**:
   - Generated by `ocr-engine/pipeline.py`.
   - Contains list of documents with: `document_id`, `doc_type`, `pages`, `extracted_fields`, `parsed_text_chunks`.
3. **`verification.json`**:
   - Generated by Government API verification mock service.
   - Contains simulated registry outputs: GSTN (Active/Regular), PAN (Operative/Company), EPFO, ESIC, Udyam MSME.
4. **`selected_presets.json`**:
   - Selected by procurement officer during tender creation, or inferred from required document checklist.
   - Contains statutory preset IDs: `["LEG_GST", "LEG_PAN", "LEG_UDYAM", "LEG_EPFO", "LEG_ESIC", "LEG_LAND_BORDER"]`.

---

## 5. Phased Roadmap & Current Status

```text
┌─────────────────────────────────────────────────────────────┐
│ PHASE 1: Directory Reorganization & Environment [COMPLETED] │
│ • Moved SIH/OCR -> ocr-engine/                              │
│ • Moved SIH core -> ai-engine/                              │
│ • Archived legacy OCR -> archive/legacy_ocr/                │
│ • Created Python 3.13 venv at ai-engine/venv_mac            │
│ • Verified OCR smoke test (2.1s execution time)             │
│ • Verified AI smoke test (11.23s execution time)            │
│ • Created scripts suite: setup, health-check, runners       │
│ • Created root run.sh and live ASCII port health monitor    │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 2: Python Service Bridge (FastAPI / Subprocess) [DONE]│
│ • FastAPI bridge daemon on Port 8001 (/health, /ocr, /ai)   │
│ • Subprocess CLI fallback wrapper (bridge_cli.py)           │
│ • Node.js client (pythonBridge.service.js) with dual mode   │
│ • Automated test suite (scripts/test-phase2.sh, all passed) │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 3: Backend Workers, Queues & DB Wiring [COMPLETED]    │
│ • Configured queueAdapter.js (BullMQ + In-Memory Fallback)  │
│ • Configured ocrWorker.js and verificationWorker.js         │
│ • Automated OCR-to-AI verification handoff                  │
│ • Persist 3-section EvaluationReport to MongoDB models      │
│ • Emit real-time Socket.io events (new_bid, ocr, score)     │
│ • Verified end-to-end integration via test-phase3.sh        │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 4: Dual Frontend Live Connection                     │
│ • Connect bidder-portal (5173) Axios client to live API     │
│ • Connect officer-dashboard (5174) Axios client to live API │
│ • Test Bidder submission & real-time timeline on /bids/:id  │
│ • Test Officer Cockpit, Shortlist, and Inspection Workbench │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 5: Demo Verification & Edge Case Hardening            │
│ • Verify Profile 1 (Compliant -> Score > 85 -> Qualified)   │
│ • Verify Profile 2 (Turnover Discrepancy -> Manual Review)  │
│ • Verify Profile 3 (Rule 144(xi) Missing -> Disqualified)   │
│ • Verify Groq key_rotator resilience under load             │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. Implementation Readiness
- All frontend pages, routing aliases, and audit discrepancies are resolved.
- Both portals build with **0 errors**.
- Phase 1 scripts and environment verified.
- **Phase 2 will begin only upon explicit user confirmation.**
