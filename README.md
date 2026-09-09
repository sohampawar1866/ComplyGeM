# ComplyGeM

> **AI-Powered Integrated Bid Compliance Verification Platform for GeM Procurement**
> *Smart India Hackathon 2026 — Problem Statement ID: 26100*
> *Organization: Ministry of Petroleum & Natural Gas | Department: Chennai Petroleum Corporation Limited (CPCL)*

---

## Executive Summary

**ComplyGeM** is an enterprise-grade automated compliance evaluation and document verification platform for public procurement on the Government e-Marketplace (GeM). Built for CPCL, it automates statutory, regulatory, financial, and technical bid evaluations — eliminating manual cross-portal verification and reducing tender qualification from weeks to seconds.

---

## Platform Architecture & Ports

| Module | Directory | Stack | Port | Function |
|---|---|---|---|---|
| **Bidder Portal** | `frontend/bidder-portal` | React 18, Vite, Tailwind, Recharts | `5173` | Vendor onboarding, bid wizard, live tracking, subscription console |
| **Officer Dashboard** | `frontend/officer-dashboard` | React 18, Vite, Tailwind, Recharts | `5174` | Evaluation cockpit, vigilance console, revenue analytics, audit logs |
| **Backend REST API** | `backend` | Node.js (Express 5), Socket.io, BullMQ | `8000` | Auth, AI pipeline, registry APIs, real-time events |
| **Python Bridge** | `ai-engine` | FastAPI, Uvicorn, Python 3.13 | `8001` | OCR extraction & LangGraph AI compliance loop |
| **Database** | Local / Atlas | MongoDB (Mongoose) | `27017` | Tenders, bids, compliance reports, debarment records, audit logs |
| **Queue Broker** | Local / Cloud | Redis (BullMQ / ioredis) | `6379` | OCR and AI verification queues; in-memory fallback |
| **OCR Engine** | `ocr-engine` | Python 3.13, PyMuPDF, Tesseract | Pipeline | PDF text extraction → structured JSON |
| **AI Engine** | `ai-engine` | LangGraph 1.2+, LangChain, Groq LLM | Multi-Agent | 5-agent compliance graph with Groq key rotation |

---

## Features Built

### Officer Dashboard
- Tender creation and management (CRUD)
- Real-time bid monitoring with animated metrics, carousels, and charts
- 3-pane Bid Review Workbench with AI compliance scorecard
- Vigilance Console — show-cause notices, escalation, final decree, debarment
- Revenue Analytics — subscription MRR, payment history, growth metrics
- Shortlisting and decisioning with full officer audit trail
- Audit log with complete action history

### Bidder Portal
- Email/password and Google SSO authentication
- Tender discovery, detail view, bid submission wizard
- My Bids with compliance score display and discrepancy viewer
- Bid Status page with live timeline tracking
- Bidder Dashboard with charts and activity
- Subscription Console — plan selection, invoices, payment history
- Debarment banner and show-cause response flow

### AI & OCR Pipeline
- Tesseract + PyMuPDF OCR → structured JSON
- LangGraph 5-agent compliance evaluation loop
- Real GSTIN, PAN, Udyam from declared_attributes enriched into payloads
- Government registry cross-check (GSTN, PAN NSDL, Udyam, GeM Blacklist)
- Groq LLM 4-key rotation pool
- BullMQ background queues with Redis; in-memory async fallback
- ComplianceReport persisted to MongoDB with full agent output

### Backend
- JWT auth (access 15m + refresh 7d tokens)
- BullMQ OCR and AI verification workers
- Vigilance escalation and debarment registry
- Revenue and subscription engine with payment transactions
- Analytics API (procurement stats, risk breakdown, revenue metrics)
- Socket.io real-time events (compliance ready, bid status changed)
- Full immutable audit log

---

## Quick Start

### One-Command Launch

```bash
./run.sh
# or
bash scripts/start-all.sh
```

### Manual Service Start

```bash
# 1. MongoDB (local Docker)
docker start complygem-mongo
# first time:
docker run -d --name complygem-mongo -p 27017:27017 mongo:7

# 2. Python Bridge — run from ai-engine/
./venv/bin/python3 -m uvicorn bridge_service:app --host 0.0.0.0 --port 8001 --reload

# 3. Backend
cd backend && npm run dev

# 4. Bidder Portal
cd frontend/bidder-portal && npm run dev

# 5. Officer Dashboard
cd frontend/officer-dashboard && npm run dev
```

### Health Check

```bash
bash scripts/health-check.sh
curl http://localhost:8001/health
```

### Database Seeding

```bash
npm --prefix backend run seed          # CPCL officers, bidders, tenders, bids, reports
node backend/src/db/seedTwoTenders.js  # 2 additional CPCL refinery tenders
```

**Seeded credentials:**
- Officer: `officer@cpcl.co.in` / `password`
- Bidder: `bidder@apexvalves.com` / `password`

---

## Environment Configuration

Copy `.env.example` to `.env`. Keep both MongoDB URIs at all times — `NODE_ENV` picks the right one automatically.

| `NODE_ENV` | MongoDB used | Target |
|---|---|---|
| `development` | `MONGODB_LOCAL_URI` | Local Docker `127.0.0.1:27017` |
| `production` | `MONGODB_URI` | MongoDB Atlas |

```ini
NODE_ENV=development
PORT=8000
CORS_ORIGIN=http://localhost:5173,http://localhost:5174
BACKEND_URL=http://localhost:8000

MONGODB_LOCAL_URI=mongodb://127.0.0.1:27017/complygem
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/complygem

ACCESS_TOKEN_SECRET=your_super_secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_SECRET=your_super_secret
REFRESH_TOKEN_EXPIRY=7d

REDIS_HOST=127.0.0.1
REDIS_PORT=6379

GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:8000/api/v1/auth/officer/google/callback

PYTHON_BRIDGE_HOST=127.0.0.1
PYTHON_BRIDGE_PORT=8001
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
```

---

## Project Planning

This project uses the **GSD workflow** with `.planning/` lifecycle tracking.

```
.planning/
├── PROJECT.md        — vision, requirements, key decisions
├── REQUIREMENTS.md   — v1 / v2 / out-of-scope registry
├── ROADMAP.md        — phased delivery with status
├── STATE.md          — current phase and active blockers
└── phases/           — per-phase context, plans, and UAT
```

---

## Testing

```bash
node backend/test_e2e_full.mjs      # Full E2E pipeline test
node backend/reprocess.js           # Reprocess all bids through AI pipeline
node backend/evaluate_all.js        # Evaluate all bids
./venv/bin/pytest ai-engine/tests/  # Python AI unit tests
cd backend && npm run audit         # 30-check backend sanity audit
```

---

## Compliance & Security Disclaimer

All documents in `ocr-engine/` and test datasets are synthetic benchmark fixtures for evaluation and development only. No actual taxpayer or confidential corporate data is stored.
