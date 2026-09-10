# ComplyGeM

> **AI-Powered Integrated Bid Compliance Verification Platform for GeM Procurement**  
> *Smart India Hackathon 2026 — Problem Statement ID: 26100*  
> *Ministry of Petroleum & Natural Gas | Department: Chennai Petroleum Corporation Limited (CPCL)*

---

## 📋 Table of Contents

- [Executive Summary](#-executive-summary)
- [Key Highlights & Core Capabilities](#-key-highlights--core-capabilities)
- [System Architecture](#-system-architecture)
- [Module & Network Port Matrix](#-module--network-port-matrix)
- [Detailed Feature Breakdown](#-detailed-feature-breakdown)
  - [1. Officer Dashboard](#1-officer-dashboard-frontendofficer-dashboard)
  - [2. Bidder Portal](#2-bidder-portal-frontendbidder-portal)
  - [3. Multi-Agent AI & OCR Pipeline](#3-multi-agent-ai--ocr-pipeline-ai-engine--ocr-engine)
  - [4. Backend REST API & Event Bus](#4-backend-rest-api--event-bus-backend)
- [Technology Stack](#-technology-stack)
- [Repository Structure](#-repository-structure)
- [Quick Start Guide](#-quick-start-guide)
  - [Prerequisites](#prerequisites)
  - [One-Command Master Launch](#one-command-master-launch)
  - [Manual Service Launch](#manual-service-launch)
  - [Database Seeding & Pre-configured Credentials](#database-seeding--pre-configured-credentials)
- [Environment Configuration](#-environment-configuration)
- [Verification, Auditing & Testing](#-verification-auditing--testing)
- [Project Management & GSD Workflow](#-project-management--gsd-workflow)
- [Compliance & Security Disclaimer](#-compliance--security-disclaimer)

---

## 🎯 Executive Summary

**ComplyGeM** is an enterprise-grade automated compliance evaluation and document verification platform engineered specifically for public procurement on the **Government e-Marketplace (GeM)** and Public Sector Enterprises like **Chennai Petroleum Corporation Limited (CPCL)**.

Public procurement evaluation traditionally takes **3 to 6 weeks** of painstaking manual labor — cross-checking tax registrations, statutory declarations, turnover certificates, and blacklists across fragmented portals. ComplyGeM reduces this qualification timeframe to **seconds** using a multi-agent **LangGraph AI pipeline**, deterministic statutory rule engines, and real-time integration with government databases (GSTN, PAN NSDL, Udyam, and GeM Blacklist).

---

## ✨ Key Highlights & Core Capabilities

- **Zero-Trust Verifiable AI:** Replaced opaque LLM hallucinations and fake score fallbacks with a deterministic 5-agent LangGraph evaluation loop. If a pipeline error occurs, state is transparently flagged as *Pending* rather than generating fabricated passing scores.
- **Dual Portal Operations:** Dedicated, role-tailored web interfaces for PSU Procurement Officers and Enterprise/MSME Bidders with real-time web-socket progress synchronization.
- **3-Pane Review Workbench:** Officers examine side-by-side original PDF evidence, structured extracted facts, and automated discrepancy flags in one view.
- **Vigilance & Escalation Console:** Complete workflow for issuing show-cause notices, hosting virtual hearings, recording final decrees, and maintaining an immutable debarment registry.
- **Revenue & Subscription Engine:** Enterprise subscription tier management, invoice generation, payment history simulator, and officer revenue MRR analytics.
- **Dual Database Architecture:** Zero-friction local development via Docker MongoDB (`127.0.0.1:27017`) seamlessly toggling to MongoDB Atlas in production via `NODE_ENV`.

---

## 🏗️ System Architecture

```
                                  +---------------------------------------+
                                  |         Government Registries         |
                                  |  (GSTN, PAN NSDL, Udyam, GeM List)    |
                                  +-------------------+-------------------+
                                                      ^
                                                      | Registry API Verification
                                                      v
+------------------------+           +----------------+-------------------+
|  Bidder Portal (:5173) |           |      FastAPI Python Bridge (:8001) |
|  React 18 / Vite / CSS +--------->+ PyMuPDF + Tesseract OCR             |
+------------------------+  REST /   | LangGraph 5-Agent Compliance Graph |
                            Sockets  | Groq LLM Key Rotation Pool (4x)    |
+------------------------+           +----------------+-------------------+
| Officer Cockpit (:5174)|                            ^
| React 18 / Vite / CSS  +--------+                   | Async Workflows / HTTP
+------------------------+        |                   v
                                  v          +--------+-------------------+
                                  +--------->+     Express 5 Backend (:8000)|
                                             | Socket.io / BullMQ / Mongoose |
                                             +----------------+-------------------+
                                                              |
                                           +------------------+------------------+
                                           |                                     |
                                           v                                     v
                             +-------------+------------+         +--------------+-------------+
                             | MongoDB (27017 / Atlas)  |         |   Redis Queue (6379)       |
                             | Tenders, Bids, Reports   |         | OCR & Verification Workers |
                             +--------------------------+         +----------------------------+
```

---

## 🔌 Module & Network Port Matrix

| Module | Directory | Technology Stack | Network Port | Role & Primary Responsibility |
|---|---|---|---|---|
| **Bidder Portal** | `frontend/bidder-portal` | React 18, Vite, Tailwind CSS, Recharts | `5173` | Vendor onboarding, tender discovery, bid submission wizard, subscription console |
| **Officer Dashboard** | `frontend/officer-dashboard` | React 18, Vite, Tailwind CSS, Recharts | `5174` | Executive evaluation cockpit, 3-pane workbench, vigilance console, revenue analytics |
| **Backend REST API** | `backend` | Node.js (Express 5), Socket.io, BullMQ, Pino | `8000` | Core authentication, API gateways, BullMQ queues, Socket.io event engine |
| **Python Bridge** | `ai-engine` | FastAPI, Uvicorn, Pydantic, Python 3.13 | `8001` | OCR orchestration, multi-agent compliance pipeline endpoint |
| **OCR Pipeline** | `ocr-engine` | PyMuPDF (fitz), Tesseract OCR, PIL | Pipeline | PDF document parsing into structured JSON data payloads |
| **AI Graph Engine** | `ai-engine` | LangGraph 1.2+, LangChain, Groq API | Multi-Agent | 5-agent compliance state graph with 4-key Groq pool failover |
| **Database Store** | Local Docker / Atlas | MongoDB 7 / Mongoose | `27017` | Persistent data store for tenders, bids, reports, audit logs, and debarment |
| **Queue Broker** | Local / Cloud | Redis / BullMQ / ioredis | `6379` | Asynchronous queue management with in-memory fallback |

---

## 🎯 Detailed Feature Breakdown

### 1. Officer Dashboard (`frontend/officer-dashboard`)
- **Executive Control Center:** Real-time metrics overview, risk category pie charts, active tender timelines, and compliance distribution.
- **Tender Management Engine:** Full CRUD lifecycle management for CPCL procurement tenders with technical criteria setup.
- **3-Pane Bid Review Workbench:** Side-by-side view featuring PDF document viewer, extracted registry facts, and AI compliance scorecard.
- **Vigilance & Legal Console:** Issue show-cause notices for suspicious documents, track officer-bidder communications, hold escalation hearings, record decrees, and append vendors to the global debarment registry.
- **Revenue & Financial Analytics:** Comprehensive subscription analytics, revenue growth charts, MRR breakdowns, and payment audit tracking.
- **Audit Logs:** Immutable execution logs detailing every action performed across the platform.

### 2. Bidder Portal (`frontend/bidder-portal`)
- **Authentication & Profile:** JWT authentication supporting email/password and Google SSO login.
- **Tender Discovery & Bid Wizard:** Interactive multi-step bid submission wizard with real-time input validation and document upload.
- **Compliance Scorecard & Discrepancy View:** Real-time visibility into bid verification results, detailed discrepancy breakdowns, and submission status.
- **Subscription Management:** Plan selection (Free, Gold, Platinum), automated invoice downloads, and transaction history tracking.
- **Debarment Transparency:** Instant notifications and show-cause response forms for flagged vendors.

### 3. Multi-Agent AI & OCR Pipeline (`ai-engine` & `ocr-engine`)
- **5-Agent LangGraph Workflow:**
  1. *Validator Agent:* Validates payload completeness and document formats.
  2. *OCR Extractor Agent:* Uses PyMuPDF and Tesseract to extract structured JSON attributes.
  3. *Authority Verification Agent:* Performs live cross-checks against GSTN, PAN NSDL, Udyam, and GeM Blacklist records.
  4. *Policy Compliance Checker:* Enforces statutory rules including GeM Rule 144(xi), MSME Sambandh preferences, and Make-in-India guidelines.
  5. *Scoring & Report Generator:* Computes weighted technical scores, aggregates discrepancies, and generates audit reports.
- **Groq LLM Key Rotator Pool:** Automatic failover across 4 API keys for high throughput and fault tolerance.

### 4. Backend REST API & Event Bus (`backend`)
- **Express 5 REST Endpoints:** Secure, rate-limited APIs for authentication, tenders, bids, compliance, vigilance, and subscription analytics.
- **Socket.io Real-Time Engine:** Pushes instantaneous events for score generation, evaluation updates, and status changes to connected frontends.
- **BullMQ Queue Management:** Asynchronous background job processing for OCR extraction and multi-agent AI verification with Redis.

---

## 🛠️ Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Recharts, Lucide Icons, Axios
- **Backend:** Node.js (Express 5), Socket.io, BullMQ, ioredis, JWT, Passport.js Google OAuth, Multer, Pino
- **AI & ML:** Python 3.13, FastAPI, LangGraph 1.2+, LangChain, Groq LLM API, Pydantic
- **OCR:** PyMuPDF, Tesseract OCR (`pytesseract`), Pillow
- **Database & Storage:** MongoDB (Mongoose), Redis
- **DevOps & Scripting:** Docker, Bash scripts, Node.js runners

---

## 📁 Repository Structure

```
ComplyGeM/
├── frontend/
│   ├── bidder-portal/        # React 18 Bidder Portal (:5173)
│   └── officer-dashboard/    # React 18 Officer Cockpit (:5174)
├── backend/                  # Node.js Express 5 REST API & BullMQ Workers (:8000)
│   ├── src/
│   │   ├── controllers/      # Route controllers (Auth, Tender, Bid, Vigilance, etc.)
│   │   ├── models/           # Mongoose schemas (Tender, Bid, ComplianceReport, etc.)
│   │   ├── routes/           # Express API endpoints
│   │   ├── services/         # Business logic & registry verification engines
│   │   └── workers/          # BullMQ queue workers (verificationWorker.js)
│   ├── tests/                # Backend integration & unit tests
│   └── evaluate_all.js       # Bulk evaluation script
├── ai-engine/                # Python 3.13 FastAPI Bridge & LangGraph Agents (:8001)
│   ├── bridge_service.py     # FastAPI REST bridge server
│   ├── langgraph_app.py      # 5-Agent LangGraph workflow execution graph
│   ├── agents/               # Multi-agent implementations
│   └── tests/                # Pytest AI suite
├── ocr-engine/               # PDF text extraction & structured JSON parser
├── scripts/                  # Cross-platform startup, health check & test runners
│   ├── start-all.sh          # Master one-command platform launcher
│   ├── health-check.sh       # Visual CLI health dashboard
│   ├── run-backend.sh        # Backend standalone launcher
│   ├── run-bridge.sh         # Python bridge standalone launcher
│   └── run-frontend.sh       # Frontends standalone launcher
├── SynthDoc/                 # Benchmark synthetic tender & document generator
├── .planning/                # GSD workflow specification, roadmap, and state logs
├── .env.example              # Centralized environment template
├── run.sh                    # Top-level master launch shortcut
└── requirements.txt          # Unified Python dependencies
```

---

## 🚀 Quick Start Guide

### Prerequisites

- **Node.js**: `v18.x` or `v20.x`
- **Python**: `3.11` to `3.13`
- **Docker Desktop** (optional, for local MongoDB container)
- **Tesseract OCR** (installed on system PATH for native OCR fallback)

---

### One-Command Master Launch

Launch all services (MongoDB auto-probed/started, Python Bridge `:8001`, Express Backend `:8000`, Bidder Portal `:5173`, Officer Dashboard `:5174`) with a single command:

```bash
# Executable shortcut
./run.sh

# Or via Bash script directly
bash scripts/start-all.sh
```

---

### Manual Service Launch

If you prefer launching components in individual terminal windows:

#### 1. Database (MongoDB local Docker container)
```bash
docker run -d --name complygem-mongo -p 27017:27017 -v mongo_data:/data/db mongo:7
# or start existing container:
docker start complygem-mongo
```

#### 2. Python FastAPI Bridge (`:8001`)
```bash
# From project root
source venv/bin/activate    # or venv/Scripts/activate on Windows
cd ai-engine
uvicorn bridge_service:app --host 0.0.0.0 --port 8001 --reload
```

#### 3. Backend REST API (`:8000`)
```bash
cd backend
npm run dev
```

#### 4. Frontend Portals (`:5173` & `:5174`)
```bash
# In frontend directory
cd frontend
npm run dev
```

---

### Database Seeding & Pre-configured Credentials

Seed mock CPCL tenders, bidder profiles, sample bids, and government registry records:

```bash
# Seed core platform entities (Users, Tenders, Bids, Reports)
npm --prefix backend run seed

# Seed additional CPCL refinery tenders
node backend/src/db/seedTwoTenders.js

# Seed simulated government registry records (GSTN, PAN, Udyam, GeM Blacklist)
npm --prefix backend run seed:gov
```

#### Pre-seeded Demo Logins

| User Role | Email Address | Password | Portal URL |
|---|---|---|---|
| **CPCL Procurement Officer** | `officer@cpcl.co.in` | `password` | `http://localhost:5174` |
| **Enterprise Bidder** | `bidder@apexvalves.com` | `password` | `http://localhost:5173` |

---

## ⚙️ Environment Configuration

Copy `.env.example` to `.env` in the project root:

```bash
cp .env.example .env
```

### Dual Database Setup (`.env`)

ComplyGeM automatically routes database connections based on `NODE_ENV`:

```ini
NODE_ENV=development
PORT=8000
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
BACKEND_URL=http://localhost:8000

# Local Docker MongoDB used when NODE_ENV=development
MONGODB_LOCAL_URI=mongodb://127.0.0.1:27017/complygem

# MongoDB Atlas cluster used when NODE_ENV=production
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/complygem

# Authentication Secrets
ACCESS_TOKEN_SECRET=your_super_secret_access_key
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=your_super_secret_refresh_key
REFRESH_TOKEN_EXPIRY=7d

# Redis Queue Configuration
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# Google SSO Credentials
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:8000/api/v1/auth/officer/google/callback

# Python Bridge & Groq LLM Configuration
PYTHON_BRIDGE_HOST=127.0.0.1
PYTHON_BRIDGE_PORT=8001
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
```

---

## 🧪 Verification, Auditing & Testing

Check service availability, run unit test suites, or execute full end-to-end integration passes:

```bash
# 1. Visual health check across all endpoints & ports
bash scripts/health-check.sh

# 2. Python AI Engine unit test suite
./venv/bin/pytest ai-engine/tests/

# 3. 30-Check Backend sanity & API audit
cd backend && npm run audit

# 4. End-to-End full pipeline evaluation test
node backend/test_e2e_full.mjs

# 5. Re-evaluate all database bids through AI verification
node backend/evaluate_all.js
```

---

## 📈 Project Management & GSD Workflow

This repository uses the **GSD Workflow** for spec-driven engineering and milestone tracking located in `.planning/`:

```
.planning/
├── PROJECT.md        # Project vision, context, decision log, and validated requirements
├── REQUIREMENTS.md   # Functional & non-functional requirements matrix (v1 / v2)
├── ROADMAP.md        # Milestone tracking & phase execution timeline
├── STATE.md          # Active state log, system health, and current blockers
└── phases/           # Per-phase specs, execution plans, and UAT verification items
```

---

## 🔒 Compliance & Security Disclaimer

All document fixtures in `ocr-engine/`, test files, and seeded datasets are **synthetic benchmarks** created solely for platform evaluation and demonstration. No actual taxpayer details, confidential corporate data, or live government infrastructure credentials are contained within this repository.

---

<p align="center">
  <b>ComplyGeM — Smart India Hackathon 2026</b><br>
  <i>Built for Ministry of Petroleum & Natural Gas & CPCL</i>
</p>
