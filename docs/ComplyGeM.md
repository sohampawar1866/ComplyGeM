# ComplyGeM: AI-Powered Integrated Bid Compliance Verification Platform

## Problem Statement Details (Smart India Hackathon 2026)

| Field | Details |
|---|---|
| **Problem Statement ID** | 26100 |
| **Problem Statement Title** | AI-Powered Integrated Bid Compliance Verification Platform for GeM Procurement |
| **Ministry / Organization** | Ministry of Petroleum & Natural Gas (MoPNG) |
| **Department / Entity** | Chennai Petroleum Corporation Limited (CPCL) — Navratna CPSE |
| **Category** | Software |
| **Theme** | Smart Automation / GovTech / AI Decision Support |
| **Target Infrastructure** | CPCL Manali Refinery (10.5 MMTPA) & Cauvery Basin Refinery |
| **Annual Procurement Scale** | ₹14,800+ Crore through Government e-Marketplace (GeM) & CPPP |

---

## 1. Executive Summary

Public procurement in India through the Government e-Marketplace (GeM) and Central Public Procurement Portal (CPPP) mandates rigorous statutory, technical, and regulatory compliance evaluations. For high-stakes public sector enterprises like Chennai Petroleum Corporation Limited (CPCL), procurement officers evaluate hundreds of technical bids involving complex statutory mandates:
- **Statutory Tax & Corporate Compliance**: GST Registration & 3-year return filing status (GSTR-1, GSTR-3B), PAN entity verification, MCA21 corporate registry status.
- **Labor & Social Security**: EPFO active establishment verification, ESIC registration & electronic contribution compliance.
- **Socio-Economic & Industrial Policies**:
  - **Udyam / MSME Registration**: Micro/Small enterprise status, Sambandh monitoring, purchase preference eligibility.
  - **Public Procurement (Preference to Make in India) Order 2017**: Class-I Local Supplier (>=50% local content) and Class-II Local Supplier (>=20% local content) certification.
  - **Rule 144(xi) of General Financial Rules (GFR) 2017**: Land border sharing country compliance declaration and DPIIT registration.
- **Financial & Technical Due Diligence**:
  - Minimum average annual turnover over 3 consecutive financial years.
  - Chartered Accountant certified balance sheets with Unique Document Identification Number (UDIN) verification.
  - Debarment and blacklisting status checks across GeM and Central Vigilance Commission (CVC) registries.

Historically, this evaluation has been manual, paper-intensive, and prone to oversight. **ComplyGeM** automates this entire verification lifecycle using high-speed document OCR, deterministic compliance algorithms, and a multi-agent LangGraph cognitive architecture, reducing tender evaluation time by 60–80% while providing an immutable, auditable evidence trail.

---

## 2. System Architecture & Port Allocations

ComplyGeM operates as a unified modular platform:

| Component | Port | Technology Stack | Purpose |
|---|---|---|---|
| **Bidder Portal** | `5173` | React 18, Vite, TailwindCSS, Socket.io-client | Bidder onboarding, tender discovery, multi-step application wizard, live GST/Udyam check, bid status tracker |
| **Officer Dashboard** | `5174` | React 18, Vite, TailwindCSS, 3-Pane Workbench | Procurement officer cockpit, 3-pane side-by-side discrepancy workbench, shortlist ranking, audit log inspector |
| **Backend API** | `8000` | Node.js (Express 5), MongoDB, Mongoose, Socket.io | Core REST API, role-based access control (RBAC), WebSocket notifications, document uploads |
| **Python Service Bridge** | `8001` | FastAPI, Uvicorn, Python 3.13 | High-speed REST bridge connecting Node.js with Python OCR and LangGraph multi-agent loop; includes CLI subprocess fallback |
| **Background Queues** | `6379` | BullMQ + Redis (with in-memory async fallback) | Asynchronous non-blocking queue processing for document OCR extraction and AI verification |
| **MongoDB Database** | `27017` | MongoDB Community Server | Document store for users, tenders, bids, OCR text chunks, compliance reports, simulated registries, and audit logs |

---

## 3. Core Capabilities

1. **Dual-Portal Experience (Zero-Fallback Architecture)**:
   - Dedicated bidder interface with zero AI jargon, transparent document checklists, and submission progress.
   - Dedicated procurement officer workbench featuring side-by-side OCR extracted values vs. simulated government registry records with CPCL Red discrepancy highlights.
   - 100% dynamic API integration with no mock local-storage caches or static fallback fixtures.

2. **Asynchronous Non-Blocking Pipeline**:
   - `ocrQueue`: Extracts multi-page scanned PDF certificates and balance sheets via PyMuPDF and Tesseract.
   - `aiVerificationQueue`: Hands off structured OCR payloads directly to the multi-agent cognitive loop.
   - Real-time WebSockets dispatch instant status updates (`new_bid`, `ocr_progress`, `compliance_ready`, `bid_status_changed`).

3. **Multi-Agent Cognitive Loop (LangGraph 1.2+)**:
   - **Requirement Parser Agent**: Parses tender text and legal presets into structured evaluation rules.
   - **Evidence Retrieval Agent**: Extracts candidate key-value chunks from bidder documents.
   - **Compliance Engine**: Performs deterministic threshold and regex validations against official registries.
   - **Investigator Agent**: Resolves benign formatting differences (e.g. "Pvt Ltd" vs "Private Limited") and escalates true contradictions.
   - **Scoring Engine**: Calculates mathematically deterministic compliance scores and flags mandatory shortfalls.
   - **Recommendation LLM**: Drafts human-readable executive narratives with committee recommendations.
   - **Critic Agent**: Validates the executive narrative against ground-truth facts to eliminate hallucination.

4. **Groq Multi-Key Rotator**:
   - Thread-safe round-robin API key pool (`GROQ_API_KEY` / `GROQ_API_KEYS`).
   - 429 rate-limit cooldown tracking that quarantines exhausted keys and auto-recovers after expiration.
   - Live key health diagnostics reported on `GET /health`.

5. **Unified Environment & Execution Suite**:
   - Master root `.env` and `.env.example` consolidating backend, queue, bridge, and AI keys.
   - Unified root virtual environment (`venv/`) and single root `requirements.txt`.
   - Master operational launcher (`./run.sh` and `scripts/start-all.sh`) with automated pre-flight environment prompts.

---

## 4. Operational Instructions

### Prerequisites
- Node.js 18+ & npm
- Python 3.10+
- Tesseract OCR (`brew install tesseract` on macOS / `apt-get install tesseract-ocr` on Linux)
- MongoDB running on port 27017 (optional: backend uses graceful connection state)
- Redis running on port 6379 (optional: falls back to in-memory queues)

### Setup & Startup
```bash
# 1. Run complete automated setup
bash scripts/setup.sh

# 2. Start all platform services
./run.sh
# (or: bash scripts/start-all.sh)

# 3. Access portals in your browser:
#    - Bidder Portal:       http://localhost:5173
#    - Officer Dashboard:   http://localhost:5174
#    - Backend REST API:    http://localhost:8000/api/v1/health
#    - Python Bridge:       http://localhost:8001/health
```

### Running Test Suites
```bash
# Run comprehensive Phase 5 verification test suite
bash scripts/test-phase5.sh

# Run full Python agentic unit tests
./venv/bin/pytest ai-engine/tests/

# Run Groq Key Rotator concurrency test
./venv/bin/python ai-engine/test_key_rotator.py

# Run backend logic audit
cd backend && npm run audit
```
