# ComplyGeM: Master Integration Plan & System Architecture

**Document Version:** 2.0.0  
**Status:** Architectural Specification & Phased Roadmap  
**Target:** CPCL / SIH 2026 Procurement Directorate Automation Platform  

---

## 1. Executive Summary & Repository Organization

We analyzed the entire repository including:
- **`frontend/`**: Split into two independent Vite React+TypeScript apps (`bidder-portal` on port 5173, `officer-dashboard` on port 5174).
- **`backend/`**: Node.js (Express + Mongoose + BullMQ + Redis + Socket.io on port 8000).
- **`OCR/`**: Legacy standalone OCR directory from prior iteration.
- **`SIH/`**: Newly provided package containing the updated OCR pipeline (`SIH/OCR`), the multi-agent LangGraph system (`agents/`, `engine/`, `models/`, `orchestrator.py`), and test data profiles.

To ensure the repository is maintainable, clean, and production-grade, we are reorganizing the project into standard, self-explanatory top-level subsystems.

---

## 2. Directory Reorganization & Professional Clean-Up

### Current Problematic Structure
- Root contains both `OCR/` (legacy) and `SIH/OCR/` (new).
- Root contains `SIH/` with Windows `.venv` artifacts (`Scripts/`).
- AI agents, engine, models, and OCR are all clumped inside `SIH/`.
- Root contains loose documentation and temporary files.

### Target Professional Structure

```
/Volumes/MyData/ComplyGeM/
│
├── frontend/
│   ├── bidder-portal/           # Port 5173 — Vendor / Contractor facing portal
│   └── officer-dashboard/       # Port 5174 — Procurement Officer Cockpit & Workbench
│
├── backend/                     # Port 8000 — Express REST API, BullMQ queues, Socket.io
│   ├── src/
│   │   ├── controllers/         # Bid, Tender, Compliance, Document, Auth controllers
│   │   ├── models/              # Bid, Tender, ComplianceReport, Document, User models
│   │   ├── routes/              # Express API routers
│   │   ├── jobs/
│   │   │   ├── queues/          # ocrQueue, aiVerificationQueue (BullMQ)
│   │   │   └── workers/         # ocrWorker, verificationWorker
│   │   ├── sockets/             # Real-time WebSocket gateway
│   │   └── services/            # Bridge services calling OCR and AI engines
│   └── package.json
│
├── ocr-engine/                  # [RENAMED from SIH/OCR] Unified Document Extraction Engine
│   ├── pipeline.py              # PyMuPDF + Tesseract multi-doc & table extractor
│   ├── requirements.txt         # OCR Python dependencies
│   └── test_data/               # Sample bidder certificate dossiers (company_1, 2, 3)
│
├── ai-engine/                   # [PROMOTED from SIH core] LangGraph Agentic Intelligence
│   ├── orchestrator.py          # StateGraph pipeline runner
│   ├── run_profile.py           # Multi-profile test runner
│   ├── agents/                  # 5 AI Agents (Requirement, Evidence, Investigator, Rec, Critic)
│   ├── engine/                  # Deterministic engines (ComplianceEngine, ScoringEngine)
│   ├── models/                  # Pydantic schemas (AgentState, EvaluationReport)
│   ├── data/                    # legal_presets.json, profile definitions
│   ├── requirements.txt         # AI Python dependencies (LangGraph, Groq, etc.)
│   └── .env                     # Groq API keys with key rotation
│
├── docs/                        # Architecture diagrams, specifications, user flows
│   ├── SIH_INTEGRATION_PLAN.md
│   ├── GeM-Bid-Compliance-Architecture.md
│   └── ComplyGeM.md
│
└── archive/                     # Safely preserved legacy files (old OCR, temporary zips)
    └── legacy_ocr/
```

---

## 3. Redis Deep Dive: Role, Timing & Lifecycle

### Is Redis being used?
**Yes.** Redis is used as the high-throughput, in-memory queue broker for **BullMQ** in the backend.

### What is Redis used for?
1. **Asynchronous Non-Blocking Execution**:
   - Extracting text and tables from 10+ scanned PDFs (GST, PAN, Audited Balance Sheets, UDIN) takes **3 to 10 seconds**.
   - Running the multi-agent LangGraph workflow (5 LLM agents + compliance engine + critic loop) takes **5 to 20 seconds**.
   - If executed synchronously in an Express HTTP route, the bidder's browser would freeze, HTTP connections would time out after 30 seconds, and the server would choke under multiple simultaneous submissions.
2. **Reliable Job Retries & Backoff**:
   - If Groq hits a temporary rate limit or an OCR worker restarts, Redis preserves the job state and automatically retries with exponential backoff (configured in `attempts: 3`).
3. **Queue Prioritization & Isolation**:
   - Heavy OCR work is decoupled from LLM inference, preventing OCR document rendering from exhausting LLM worker threads.

### Where does Redis sit? Is it before OCR or after?
**Redis is used BOTH before OCR and between OCR and AI.**

Here is the exact lifecycle:

```
[ BIDDER CLICKS "SUBMIT BID" ]
            │
            ▼
 1. HTTP POST /bids/submit (takes ~50ms)
    - Express saves Bid in MongoDB with status: "submitted"
    - Express enqueues job into Redis: 'ocrQueue'
    - Express immediately returns HTTP 201 to Bidder with bidId
    - Bidder UI transitions to "Application Received — Being Reviewed"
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
- The backend will include a **Dual-Mode Queue Adapter**:
  - **If Redis is running**: Uses standard BullMQ for enterprise asynchronous queueing.
  - **If Redis is offline**: Automatically falls back to an in-memory asynchronous `setImmediate` queue runner so all background processing runs without crashing.

---

## 4. End-to-End Pipelining Specification

As team member Hrutuparna noted:
> *"Pipelining through backend hogi, internal nhi he"*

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

## 5. Revised Step-by-Step Implementation Roadmap

```
┌─────────────────────────────────────────────────────────────┐
│ PHASE 1: Directory Reorganization & Import Hygiene          │
│ • Move SIH/OCR -> ocr-engine/                               │
│ • Move SIH agents/engine/models/orchestrator -> ai-engine/  │
│ • Archive legacy OCR -> archive/legacy_ocr/                 │
│ • Create clean local Python venv (venv_mac)                 │
│ • Update relative imports, test paths & scripts             │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 2: Python Service Bridge (FastAPI / Subprocess)       │
│ • Expose lightweight service:                               │
│   - POST /ocr/extract (folder/PDFs -> bidder_documents.json)│
│   - POST /ai/evaluate (bidder + tender -> 3-section report) │
│ • Validate end-to-end Python pipeline from JSON in to out   │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 3: Backend Worker, Redis Queue & DB Wiring            │
│ • Configure BullMQ ocrWorker.js with Redis (with fallback)  │
│ • Configure verificationWorker.js with Redis                │
│ • Map 3-section EvaluationReport to MongoDB models          │
│ • Emit real-time Socket.io events on state transitions      │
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
- All documentation is synchronized.
- **No integration code will be executed until explicitly instructed.**
