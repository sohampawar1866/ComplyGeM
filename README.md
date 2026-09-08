# ComplyGeM

> **AI-Powered Integrated Bid Compliance Verification Platform for GeM Procurement**  
> *Smart India Hackathon 2026 - Problem Statement ID: 26100*  
> *Organization: Ministry of Petroleum & Natural Gas | Department: Chennai Petroleum Corporation Limited (CPCL)*

---

## 📌 Executive Summary

**ComplyGeM** is an enterprise-grade automated compliance evaluation and document verification platform engineered for public procurement on the Government e-Marketplace (GeM). It automates statutory, regulatory, financial, and technical bid evaluations to eliminate manual cross-portal verification, mitigate human error, and accelerate tender qualification cycles for CPSE procurement officers from weeks to seconds.

---

## 🏛 Platform Architecture & Ports

| Module / Subsystem | Directory | Technology Stack | Port / Protocol | Primary Function |
|---|---|---|---|---|
| **Bidder Portal UI** | `frontend/bidder-portal` | React 18, Vite, Tailwind CSS, Lucide | `5173` (HTTP) | Vendor onboarding, bid submission wizard, and application tracking |
| **Officer Dashboard UI** | `frontend/officer-dashboard` | React 18, Vite, Tailwind CSS, Lucide | `5174` (HTTP) | Evaluation cockpit, discrepancy diff viewer, shortlisting & qualification |
| **Backend REST API** | `backend` | Node.js (Express 5), Socket.io, BullMQ | `8000` (HTTP) | Core business logic, authentication, mock gov APIs, and audit trails |
| **Database Store** | Local / Atlas | MongoDB (Mongoose) | `27017` (TCP) | Tender schemas, bid records, extracted document metadata, audit logs |
| **Queue & Cache Broker** | Local / Cloud | Redis (BullMQ / ioredis) | `6379` (TCP) | Asynchronous background processing queue |
| **OCR Extraction Engine** | `ocr-engine` | Python 3.13, PyMuPDF, Tesseract OCR | Local Pipeline | Automated PDF text extraction, document categorization & structured JSONs |
| **AI Compliance Engine** | `ai-engine` | LangGraph 1.2+, LangChain, Groq LLM | Multi-Agent Loop | 5-agent state graph + 2 deterministic verification engines |
| **SynthDoc Studio** | `SynthDoc` | Python 3.10+, ReportLab, PIL | `8080` (HTTP) | High-fidelity synthetic statutory document & defect benchmark generator |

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
- **Backend API Server** at `http://localhost:8000`
- **Bidder Portal** at `http://localhost:5173`
- **Officer Dashboard** at `http://localhost:5174`
- Runs an instant live health probe across all ports and endpoints.
- Press `Ctrl+C` at any time to cleanly stop all running services.

---

### 2. Live System Health Check

Inspect the connectivity and operational readiness of all 7 platform modules:

```bash
bash scripts/health-check.sh
```

**Example Health Monitor Output:**

```text
========================================================================================================
                        ComplyGeM Platform Health & Module Status Monitor
========================================================================================================
MODULE / SERVICE           PORT / ADDR      STATUS           ENDPOINT / DETAILS                      
--------------------------------------------------------------------------------------------------------
MongoDB Database           27017 (TCP)      [ ONLINE  ]      mongodb://127.0.0.1:27017 (Tender & Bid store)
Redis Broker               6379 (TCP)       [ ONLINE  ]      redis://127.0.0.1:6379 (BullMQ queue broker)
Backend REST API           8000 (HTTP)      [ ONLINE  ]      http://localhost:8000/ (Express REST API)
Bidder Portal UI           5173 (HTTP)      [ ONLINE  ]      http://localhost:5173 (React / Vite)
Officer Dashboard UI       5174 (HTTP)      [ ONLINE  ]      http://localhost:5174 (React / Vite)
OCR Extraction Engine      Local Pipeline   [ READY   ]      PyMuPDF + Tesseract (/opt/homebrew/bin/tesseract)
AI Compliance Engine       LangGraph Multi  [ READY   ]      LangGraph 1.2+ & Groq API configured    
========================================================================================================
```

---

### 3. First-Time Environment Setup

Install all Node.js and Python dependencies across all workspace modules:

```bash
bash scripts/setup.sh
```

This automated setup script:
1. Verifies system prerequisites (Node.js 18+, Python 3.10+, Tesseract OCR).
2. Installs npm packages in `backend/`, `frontend/bidder-portal/`, and `frontend/officer-dashboard/`.
3. Creates or updates the unified Python virtual environment at `ai-engine/venv_mac`.
4. Installs PyMuPDF, pytesseract, LangGraph, LangChain, Groq, and Pydantic dependencies.
5. Sets up development `.env` configuration files.

---

## 🛠 Dedicated Module Runners

Each subsystem has a dedicated runner in `scripts/`:

| Subsystem | Script Command | Description |
|---|---|---|
| **Backend REST API** | `bash scripts/run-backend.sh` | Starts Node.js Express server on Port 8000 |
| **Frontend Portals** | `bash scripts/run-frontend.sh` | Starts Bidder (`:5173`) and Officer (`:5174`) in parallel |
| **OCR Document Pipeline** | `bash scripts/run-ocr.sh --folder company_1` | Runs OCR on PDF documents and outputs standardized JSONs |
| **AI Compliance Engine** | `bash scripts/run-ai.sh --profile profile_1_perfect_match` | Evaluates compliance across multi-agent LangGraph pipeline |

---

## 📂 Repository Directory Structure

```text
ComplyGeM/
├── run.sh                          # Master root launcher shortcut
├── scripts/                        # Operational and management scripts
│   ├── setup.sh                    # Complete multi-module environment setup
│   ├── health-check.sh             # Live ASCII port & service monitor
│   ├── start-all.sh                # Graceful all-in-one runner with health table
│   ├── run-backend.sh              # Backend server launcher (:8000)
│   ├── run-frontend.sh             # Dual-portal launcher (:5173 & :5174)
│   ├── run-ocr.sh                  # OCR extraction pipeline runner
│   └── run-ai.sh                   # AI compliance multi-agent evaluator
├── frontend/                       # User Interface applications
│   ├── bidder-portal/              # Bidder submission & tracking application (:5173)
│   └── officer-dashboard/          # Procurement officer evaluation cockpit (:5174)
├── backend/                        # Node.js / Express REST API (:8000)
│   ├── src/
│   │   ├── app.js                  # Express middleware, CORS, route mounting
│   │   ├── index.js                # Server entry, Socket.io gateway & DB connect
│   │   ├── config/                 # Passport Google OAuth & security config
│   │   ├── controllers/            # Tenders, bids, documents, admin, compliance
│   │   ├── db/                     # MongoDB connection & seed scripts
│   │   ├── models/                 # Mongoose schemas (Tender, Bid, Document, etc.)
│   │   ├── routes/                 # REST API route declarations
│   │   └── sockets/                # Socket.io realtime notification gateway
├── ocr-engine/                     # Document OCR extraction subsystem
│   ├── pipeline.py                 # PyMuPDF + Tesseract extraction pipeline
│   ├── company_1/ ... company_3/   # Benchmark test PDF document folders
│   └── outputs/                    # Standardized JSON output artifacts
├── ai-engine/                      # Multi-agent LangGraph compliance engine
│   ├── orchestrator.py             # LangGraph state machine & node execution
│   ├── run_profile.py              # Test profile runner (profiles 1 to 4)
│   ├── agents/                     # LLM agents (Requirement, Financial, Statutory)
│   ├── engine/                     # Deterministic rules & calculation engines
│   ├── models/                     # Pydantic data schemas
│   └── venv_mac/                   # Verified Python 3.13 virtual environment
├── SynthDoc/                       # Synthetic document test oracle generator (:8080)
│   ├── generate.py                 # Document package generator CLI
│   └── server.py                   # Interactive web defect injection studio
└── docs/                           # Architecture, problem statement & planning docs
```

---

## 🔐 Environment Variables Reference

### Backend (`backend/.env`)

```ini
PORT=8000
MONGODB_URI=mongodb://127.0.0.1:27017/complygem
CORS_ORIGIN=http://localhost:5173

ACCESS_TOKEN_SECRET=your_super_secret_access_token_key_here
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_super_secret_refresh_token_key_here
REFRESH_TOKEN_EXPIRY=7d

# Optional Google OAuth Credentials
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:8000/api/v1/auth/google/callback
```

### AI Engine (`ai-engine/.env`)

```ini
GROQ_API_KEY=gsk_your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

---

## 📜 Compliance & Security Disclaimer

All documents in `ocr-engine/` and `SynthDoc/` are synthetic test fixtures produced solely for evaluation, benchmarking, and development. No actual taxpayer, corporate entity, or individual identity data is stored or processed.