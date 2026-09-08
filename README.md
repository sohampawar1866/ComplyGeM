# ComplyGeM

> **AI-Powered Integrated Bid Compliance Verification Platform for GeM Procurement**  
> *Smart India Hackathon 2026 - Problem Statement ID: 26100*  
> *Organization: Ministry of Petroleum & Natural Gas | Department: Chennai Petroleum Corporation Limited (CPCL)*

---

## 📌 Executive Summary

**ComplyGeM** is an enterprise-grade automated compliance evaluation and document verification platform engineered for public procurement on the Government e-Marketplace (GeM). Built for high-stakes public sector enterprises like Chennai Petroleum Corporation Limited (CPCL), it automates statutory, regulatory, financial, and technical bid evaluations to eliminate manual cross-portal verification, mitigate human error, and accelerate tender qualification cycles from weeks to seconds.

---

## 🏛 Platform Architecture & Ports

| Module / Subsystem | Directory | Technology Stack | Port / Protocol | Primary Function |
|---|---|---|---|---|
| **Bidder Portal UI** | `frontend/bidder-portal` | React 18, Vite, Tailwind CSS, Lucide | `5173` (HTTP) | Vendor onboarding, bid submission wizard, and live application tracking |
| **Officer Dashboard UI** | `frontend/officer-dashboard` | React 18, Vite, Tailwind CSS, Lucide | `5174` (HTTP) | Evaluation cockpit, 3-pane discrepancy workbench, shortlisting & decisioning |
| **Backend REST API** | `backend` | Node.js (Express 5), Socket.io, BullMQ | `8000` (HTTP) | Core business logic, authentication, simulated registries, and audit logs |
| **Python Service Bridge** | `ai-engine` | FastAPI, Uvicorn, Python 3.13 | `8001` (HTTP) | High-speed REST bridge connecting Node.js with OCR & LangGraph loop; includes CLI subprocess fallback |
| **Database Store** | Local / Atlas | MongoDB (Mongoose) | `27017` (TCP) | Tender schemas, bid records, extracted document metadata, audit logs |
| **Queue & Cache Broker** | Local / Cloud | Redis (BullMQ / ioredis) | `6379` (TCP) | Asynchronous background processing queue (in-memory async fallback if offline) |
| **OCR Extraction Engine** | `ocr-engine` | Python 3.13, PyMuPDF, Tesseract OCR | Local Pipeline | Automated PDF text extraction, document categorization & structured JSONs |
| **AI Compliance Engine** | `ai-engine` | LangGraph 1.2+, LangChain, Groq LLM | Multi-Agent Loop | 5-agent state graph + 2 deterministic verification engines with key rotation |

```text
                               ┌──────────────────────────────────────────────┐
                               │             ComplyGeM Portals                │
                               │  Bidder (:5173)     Officer Cockpit (:5174)  │
                               └──────────────────────┬───────────────────────┘
                                                      │ REST / WebSocket
                                                      ▼
                               ┌──────────────────────────────────────────────┐
                               │           Express.js Backend (:8000)         │
                               │        MVC Architecture + Realtime WS        │
                               └──────────┬────────────────────────┬──────────┘
                                          │                        │
                        ┌─────────────────┴─────────┐    ┌─────────┴──────────────────┐
                        ▼                           ▼    ▼                            ▼
                 ┌──────────────┐           ┌──────────────┐                  ┌──────────────┐
                 │ MongoDB Store│           │ Redis / Bull │                  │ Mock Gov APIs│
                 │   (:27017)   │           │    (:6379)   │                  │ (GSTN/Udyam) │
                 └──────────────┘           └───────┬──────┘                  └──────────────┘
                                                    │
                                     ┌──────────────┴──────────────┐
                                     ▼                             ▼
                             ┌───────────────┐             ┌───────────────┐
                             │  OCR Engine   │             │   AI Engine   │
                             │  (PyMuPDF +   │             │  (LangGraph + │
                             │  Tesseract)   │             │   Groq LLM)   │
                             └───────────────┘             └───────────────┘
```

---

## 🚀 Quick Start Guide

### 1. One-Command Full Platform Launch

To launch all core services and monitor their live health status in a unified visual dashboard:

```bash
./run.sh
# or
bash scripts/start-all.sh
```

This starts:
- **Python FastAPI Bridge** at `http://localhost:8001`
- **Backend API Server** at `http://localhost:8000`
- **Bidder Portal** at `http://localhost:5173`
- **Officer Dashboard** at `http://localhost:5174`
- Runs an instant live health probe across all ports and endpoints.
- Press `Ctrl+C` at any time to cleanly stop all running services.

---

### 2. Live System Health Check

Inspect the connectivity and operational readiness of all platform modules:

```bash
bash scripts/health-check.sh
```

---

### 3. First-Time Environment Setup

Install all Node.js and Python dependencies across the workspace:

```bash
bash scripts/setup.sh
```

This automated setup script:
1. Verifies system prerequisites (Node.js 18+, Python 3.10+, Tesseract OCR).
2. Installs npm packages in `backend/`, `frontend/bidder-portal/`, and `frontend/officer-dashboard/`.
3. Sets up the unified root Python virtual environment at `venv/`.
4. Installs all dependencies from root `requirements.txt`.
5. Sets up the root `.env` configuration file from `.env.example`.

---

### 4. Database Seeding (Authentic SIH / CPCL Data)

Populate the database with authentic CPCL Manali Refinery tenders, officers, bidders, sample bids, and simulated registries:

```bash
npm --prefix backend run seed
```

---

## 🛠 Automated Verification & Test Suites

```bash
# Run comprehensive Phase 5 verification test suite (rotator, bridge, profiles, workers, audit)
bash scripts/test-phase5.sh

# Run full Python agentic unit tests (83 tests)
./venv/bin/pytest ai-engine/tests/

# Run Groq Key Rotator concurrency test (30 threads)
./venv/bin/python ai-engine/test_key_rotator.py

# Run 30-check backend logic sanity audit
cd backend && npm run audit
```

---

## 🔐 Master Environment Configuration (`.env`)

A single master `.env` at the project root manages all platform settings. Copy `.env.example` → `.env` and fill in your secrets.

### MongoDB — Auto-Selected by `NODE_ENV`

**Keep both URIs in your `.env` at all times.** The backend picks the right one automatically — just flip `NODE_ENV` without re-entering anything.

| `NODE_ENV` | URI used | Target |
|---|---|---|
| `development` | `MONGODB_LOCAL_URI` | Local Docker on `127.0.0.1:27017` |
| `production` | `MONGODB_URI` | MongoDB Atlas cluster |

### Full Environment Reference

```ini
# ── Environment ───────────────────────────────────────────────────────────────
NODE_ENV=development            # 'development' → local Docker | 'production' → Atlas

# ── Express Backend (Port 8000) ───────────────────────────────────────────────
PORT=8000
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
BACKEND_URL=http://localhost:8000

# ── MongoDB (both URIs always present — NODE_ENV decides which is used) ───────
MONGODB_LOCAL_URI=mongodb://127.0.0.1:27017/complygem   # development
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/complygem  # production

# ── JWT ───────────────────────────────────────────────────────────────────────
ACCESS_TOKEN_SECRET=your_super_secret_access_token_key_2026
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=your_super_secret_refresh_token_key_2026
REFRESH_TOKEN_EXPIRY=7d

# ── Redis / BullMQ (in-memory fallback if offline) ───────────────────────────
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# ── Google OAuth 2.0 (Bidder SSO) ────────────────────────────────────────────
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:8000/api/v1/auth/officer/google/callback

# ── Python FastAPI Bridge & AI Engine (Port 8001) ────────────────────────────
PYTHON_BRIDGE_HOST=127.0.0.1
PYTHON_BRIDGE_PORT=8001
GROQ_API_KEY=your_groq_api_key_here          # comma-separated pool for rotation
GROQ_MODEL=openai/gpt-oss-20b
```

---

## 📜 Compliance & Security Disclaimer

All documents in `ocr-engine/` and test datasets are synthetic benchmark fixtures produced solely for evaluation and development. No actual taxpayer or confidential corporate data is stored.