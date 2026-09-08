# ComplyGeM: Master Integration Plan & System Specification

**Document Version:** 5.0.0  
**Status:** Phase 1, Phase 2, Phase 3, Phase 4 & Phase 5 Complete (100% Verified)  
**Target:** CPCL / SIH 2026 Procurement Directorate Automation Platform  
**Authority:** Ministry of Petroleum & Natural Gas / Chennai Petroleum Corporation Limited (CPCL)  

---

## 1. Monorepo Organization & Architecture

The ComplyGeM repository is structured into a streamlined, high-performance monorepo:
- **`frontend/bidder-portal`**: Dedicated vendor application portal (Port `5173`).
- **`frontend/officer-dashboard`**: Dedicated CPCL procurement officer workbench (Port `5174`).
- **`backend`**: Node.js (Express 5 + Mongoose + BullMQ + Redis + Socket.io on Port `8000`).
- **`ocr-engine`**: High-speed PyMuPDF + Tesseract OCR document extraction subsystem.
- **`ai-engine`**: Multi-agent LangGraph 1.2+ compliance state graph (5 LLM agents + 2 deterministic rule engines).
- **`venv/`**: Unified Python virtual environment at root serving both OCR and AI Engine.
- **`requirements.txt`**: Consolidated Python dependencies at root.
- **`.env` & `.env.example`**: Consolidated master environment files at root with automated startup prompts.
- **`scripts` & `./run.sh`**: Unified operational suite with live ASCII service health monitoring.
- **`docs`**: Authoritative system architectural specifications and integration roadmaps.

---

## 2. Professional Directory Structure

```text
/Volumes/MyData/ComplyGeM/
├── run.sh                          # Root launcher shortcut -> scripts/start-all.sh
├── requirements.txt                # Unified Python requirements
├── .env.example                    # Authoritative master environment configuration template
├── .env                            # Active master secrets (gitignored)
├── venv/                           # Unified root Python virtual environment
├── scripts/                        # Operational and management scripts suite
│   ├── setup.sh                    # Complete environment installer (Node + Python venv + tools)
│   ├── health-check.sh             # Live ASCII port & service monitor
│   ├── start-all.sh                # Graceful all-in-one runner with health table & env validation
│   ├── run-backend.sh              # Backend server launcher (:8000)
│   ├── run-frontend.sh             # Dual-portal launcher (:5173 & :5174)
│   ├── run-bridge.sh               # Python FastAPI bridge runner (:8001)
│   ├── run-ocr.sh                  # OCR extraction pipeline runner
│   ├── run-ai.sh                   # AI compliance multi-agent evaluator
│   ├── test-phase2.sh              # Bridge service test suite
│   ├── test-phase3.sh              # Worker queue integration test suite
│   └── test-phase5.sh              # Comprehensive Phase 5 verification and audit runner
│
├── frontend/
│   ├── bidder-portal/              # Port 5173 — Vendor facing portal (Light Mode, Pill Buttons)
│   │   ├── src/pages/              # Register, Login, Dashboard, Wizard, Bids, Tenders
│   │   └── src/api/client.ts       # Zero-fallback dynamic Axios client
│   └── officer-dashboard/          # Port 5174 — Procurement Officer Cockpit & 3-Pane Workbench
│       ├── src/pages/              # Workbench, Tenders, Shortlists, Reports, AuditLogs
│       └── src/api/client.ts       # Zero-fallback dynamic Axios client
│
├── backend/                        # Port 8000 — Express REST API, BullMQ queues, Socket.io
│   ├── src/
│   │   ├── controllers/            # Bid, Tender, Compliance, Document, Auth controllers
│   │   ├── models/                 # Bid, Tender, ComplianceReport, Document, User, AuditLog models
│   │   ├── routes/                 # Express API routers mounted under /api/v1
│   │   ├── db/
│   │   │   ├── index.js            # MongoDB connection lifecycle
│   │   │   └── seedDatabase.js     # Master database seeder with authentic CPCL data
│   │   ├── jobs/
│   │   │   ├── queues/             # ocrQueue, aiVerificationQueue (BullMQ / In-Memory adapter)
│   │   │   └── workers/            # ocrWorker, verificationWorker
│   │   ├── sockets/                # Real-time WebSocket event gateway
│   │   └── services/
│   │       └── pythonBridge.service.js # Dual-mode Python Bridge client (HTTP + Subprocess)
│   └── scripts/
│       ├── audit-backend-logic.js  # 30-check backend sanity audit
│       ├── test-phase3-integration.js # Worker queue pipeline integration test
│       └── test-phase5-verification.js# Comprehensive Phase 5 verification test suite
│
├── ocr-engine/                     # Unified Document Extraction Engine
│   ├── pipeline.py                 # PyMuPDF + Tesseract multi-doc & table extractor
│   ├── company_1/ ... company_3/   # Benchmark test dossiers (PDF certificates)
│   └── outputs/                    # Standardized compliance JSON outputs
│
├── ai-engine/                      # LangGraph Agentic Intelligence System
│   ├── bridge_service.py           # FastAPI service bridge on port 8001
│   ├── bridge_cli.py               # Subprocess CLI runner for offline fallback
│   ├── orchestrator.py             # StateGraph pipeline runner
│   ├── run_profile.py              # Multi-profile test runner (profiles 1 to 4)
│   ├── test_key_rotator.py         # Key rotator unit & concurrency test suite
│   ├── agents/                     # 5 AI Agents (Requirement, Evidence, Investigator, Rec, Critic)
│   │   └── key_rotator.py          # Thread-safe Groq key rotator with 429 cooldown
│   ├── engine/                     # Deterministic engines (ComplianceEngine, ScoringEngine)
│   ├── models/                     # Pydantic schemas (AgentState, EvaluationReport)
│   ├── data/                       # legal_presets.json and profile datasets
│   └── tests/                      # 83-test pytest suite
│
└── docs/                           # Architecture specifications, diagrams, and user flows
    ├── SIH_INTEGRATION_PLAN.md
    ├── GeM-Bid-Compliance-Architecture.md
    ├── ComplyGeM.md
    └── UserFlow.md
```

---

## 3. Implementation Phases Summary

### Phase 1: Environment & Virtualenv Orchestration (Completed)
- Cleaned and restructured directories.
- Established Python 3.13 virtual environment with PyMuPDF, pytesseract, LangGraph, and FastAPI.
- Authored unified operations scripts suite in `scripts/` and master quick runner `./run.sh`.

### Phase 2: Python Service Bridge (Completed)
- Implemented high-performance FastAPI daemon on Port `8001` (`ai-engine/bridge_service.py`).
- Implemented robust CLI subprocess runner (`ai-engine/bridge_cli.py`).
- Created dual-mode execution client (`backend/src/services/pythonBridge.service.js`) with automatic, transparent subprocess fallback.

### Phase 3: Background Queues & Pipeline Automation (Completed)
- Designed dual-mode queue adapter (`queueAdapter.js`) supporting BullMQ + Redis when available, with seamless in-memory fallback when offline.
- Implemented asynchronous workers:
  - `ocrWorker.js`: Manages OCR extraction and dispatches progress updates.
  - `verificationWorker.js`: Automates LangGraph compliance evaluation and persists reports.
- Automated pipeline handoff: `ocrQueue` $\rightarrow$ `aiVerificationQueue` with real-time Socket.io push notifications (`new_bid`, `ocr_progress`, `compliance_ready`, `bid_status_changed`).

### Phase 4: Zero-Fallback Dynamic Frontend Wiring & Database Seeder (Completed)
- Created master database seeder (`backend/src/db/seedDatabase.js`) with authentic CPCL Manali Refinery data:
  - 4 Tenders, 4 Users (Officer, Admin, 2 Bidders), 2 Sample Bids & 3-Section Reports, Simulated GovRecords, and AuditLogs.
- Completely removed >2,040 lines of mock fixtures, fake `localStorage` stores, and fallback constants.
- Rewrote API clients for both portals (`frontend/bidder-portal` and `frontend/officer-dashboard`) to interface purely with live backend endpoints.
- Built missing portal pages:
  - Bidder: `Register`, `EmailVerified`, `ForgotPassword`, `ResetPassword`, `BidderDashboard`, `BidStatus`.
  - Officer: `TenderManagement`, `TenderBidList`, `ShortlistPage`, `ComplianceReportDetail`, `OfficerSetPassword`.

### Phase 5: Verification, Profile Testing & System Hardening (Completed)
- Live LangGraph verification across all 4 benchmark profiles:
  - `profile_1_perfect_match`: Score 35.0/40.0 (87.5%), Critic passed 14/14 checks.
  - `profile_2_incorrect_data`: Score 15.0/35.0 (42.9%), flagged GSTIN mismatch and turnover contradiction.
  - `profile_3_missing_fields`: Score 20.0/25.0 (80.0%), flagged missing financial turnover and project experience.
  - `profile_4_complex_scenario`: Score 10.0/40.0 (25.0%), multi-registry contradictions escalated.
- Upgraded Groq Key Rotator with 429 rate-limit cooldown tracking, thread-safe round-robin, and live health diagnostics.
- Authored automated verification suites (`scripts/test-phase5.sh` and `backend/scripts/test-phase5-verification.js`).
- Cleaned repository: removed `archive/`, unified `.env` / `.env.example`, consolidated `requirements.txt`, and unified root `venv/`.

---

## 4. Test & Verification Matrix

| Test Suite | Command | Coverage | Result |
|---|---|---|---|
| **Python Pytest Suite** | `./venv/bin/pytest ai-engine/tests/` | 83 unit tests (Engines, Presets, Orchestrator) | **83 / 83 PASS (100%)** |
| **Key Rotator Concurrency** | `./venv/bin/python ai-engine/test_key_rotator.py` | 5 tests (Round-robin, 30 threads, 429 cooldown, recovery) | **5 / 5 PASS (100%)** |
| **Phase 5 Verification** | `bash scripts/test-phase5.sh` | 6 stages (Rotator, Bridge, Profiles, Subprocess, Queues, Audit) | **PASS (100%)** |
| **Backend Sanity Audit** | `node backend/scripts/audit-backend-logic.js` | 30 checks (Models, Routes, JWT, Sockets, Queues, Bridge) | **30 / 30 PASS (100%)** |
| **Bidder Portal Build** | `npm --prefix frontend/bidder-portal run build` | TypeScript compilation & Vite bundle | **0 ERRORS** (2.31s) |
| **Officer Dashboard Build** | `npm --prefix frontend/officer-dashboard run build` | TypeScript compilation & Vite bundle | **0 ERRORS** (2.28s) |
