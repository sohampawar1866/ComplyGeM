# ComplyGeM

> **AI-Powered Integrated Bid Compliance Verification Platform for GeM Procurement**  
> *Smart India Hackathon 2026 - Problem Statement ID: 26100*  
> *Organization: Ministry of Petroleum & Natural Gas | Department: Chennai Petroleum Corporation Limited (CPCL)*

---

## Overview

**ComplyGeM** is an intelligent, automated compliance verification engine designed for the Government e-Marketplace (GeM). It automates statutory, regulatory, and technical bid evaluations to eliminate manual cross-portal verification, mitigate human error, and accelerate tender evaluations for CPSE procurement officers.

This monorepo contains:
- [`backend/`](backend/): Modular Node.js / Express backend with MongoDB, Redis (BullMQ) asynchronous job workers, Socket.io realtime events, and mock government registry APIs.
- [`SynthDoc/`](SynthDoc/): Comprehensive Python synthetic statutory document generator, test oracle studio, and fault injection benchmark suite.
- [`ComplyGeM.md`](ComplyGeM.md): Official Problem Statement specification and key capabilities.
- [`GeM-Bid-Compliance-Architecture.md`](GeM-Bid-Compliance-Architecture.md): Complete architectural specifications and data flow designs.

---

## System Architecture

```text
                              ┌───────────────────────────────┐
                              │     Procurement Portal UI     │
                              │    (Bidder & Officer Roles)   │
                              └───────────────┬───────────────┘
                                              │ REST / WebSocket
                                              ▼
                              ┌───────────────────────────────┐
                              │       Express.js Backend      │
                              │       (MVC Architecture)      │
                              └───────┬───────────────┬───────┘
                                      │               │
                    ┌─────────────────┴─┐           ┌─┴─────────────────┐
                    ▼                   ▼           ▼                   ▼
            ┌───────────────┐   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
            │ MongoDB Store │   │ Redis / BullMQ│ │ Mock Gov DB  │ │ SynthDoc     │
            │ (Mongoose)    │   │ (Async Jobs) │ │ (GSTN/Udyam) │ │ Test Studio  │
            └───────────────┘   └───────┬──────┘ └──────────────┘ └──────────────┘
                                        │
                         ┌──────────────┴──────────────┐
                         ▼                             ▼
                 ┌───────────────┐             ┌───────────────┐
                 │  OCR Worker   │             │ AI Evaluation │
                 │ (Tesseract.js)│             │     Worker    │
                 └───────────────┘             └───────────────┘
```

---

## Monorepo Components

### 1. Backend (`backend/`)
Built with **Node.js, Express 5, MongoDB, BullMQ, Redis, and Socket.io**:
- **Authentication & RBAC:** Bidder & Officer roles, Google OAuth 2.0 (`passport-google-oauth20`), JWT access/refresh tokens in `httpOnly` cookies, email verification, and password reset flows.
- **Tender & Bid Engine:** Endpoints for creating/publishing tenders, setting eligibility criteria, submitting bids with document attachments, and retrieving candidate rankings.
- **Asynchronous Task Queues:** BullMQ queues backed by Redis (`ocrQueue`, `aiVerificationQueue`) for background document processing without blocking the HTTP event loop.
- **Simulated Government Gateway:** Mock registry endpoints simulating official APIs (`GSTN`, `UDYAM`, `PAN`, `EPFO`, `ESIC`, `MCA21`) to perform automated validation against test datasets.
- **Audit & Analytics:** Realtime officer/bidder dashboard metrics and immutable audit logging for every decision.

### 2. SynthDoc Studio (`SynthDoc/`)
Built with **Python 3.10+, ReportLab, PyMuPDF, Pillow**:
- **11 Statutory Documents Generated:** High-fidelity vector PDFs and 200 DPI scan images for PAN, GST REG-06, Udyam MSME, BIS License, ESIC TIC, EPFO Form-19, Cancelled Cheque, ITR-V, Make in India Stamp Paper, OEM Authorization, and MCA Incorporation.
- **Pre-Configured Personas:** 5 deterministic benchmark personas (`BID-2026-00101` clean micro MSME, `BID-2026-00202` regulatory failures, `BID-2026-00303` startup exemptions, `BID-2026-00505` Class-I local champion, `BID-2026-04532` debarment & mismatch).
- **Fault Injection Studio & Web UI:** Interactive local server (`python3 server.py 8080`) allowing users to inject custom defects, configure signatory names, and export complete test bundles with `ground_truth_test_oracle.json`.

---

## Prerequisites

Ensure the following runtimes and services are installed:
- **Node.js:** v18.0.0 or later
- **npm:** v9.0.0 or later
- **MongoDB:** v6.0 or later (running locally or MongoDB Atlas URI)
- **Redis:** v6.0 or later (required for BullMQ queues)
- **Python:** v3.10 or later (for `SynthDoc`)

---

## Quick Start

### 1. Backend Setup

```bash
cd backend

# 1. Install Node dependencies
npm install

# 2. Configure environment variables (create .env using template below)

# 3. Seed mock government registry database
npm run seed

# 4. Start backend in development mode (with nodemon)
npm run dev
```

The backend server starts by default at `http://localhost:8000`.

### 2. SynthDoc Setup

```bash
cd SynthDoc

# 1. Install Python dependencies
pip install -r requirements.txt

# 2. Generate all pre-configured test packages
python3 generate.py --all

# 3. Launch interactive web dashboard & test oracle viewer
python3 server.py 8080
```

Open `http://localhost:8080` to view generated packages and configure fault injection.

---

## Environment Variables Configuration

Create a `.env` file in the `backend/` directory with the following variables:

```ini
# Server Configuration
PORT=8000
CORS_ORIGIN=http://localhost:5173

# Database
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=complygem

# Redis Configuration (BullMQ Queues)
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT Secrets & Expiry
ACCESS_TOKEN_SECRET=your_super_secret_access_token_key_here
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_super_secret_refresh_token_key_here
REFRESH_TOKEN_EXPIRY=10d

# Google OAuth2 (Officer Authentication)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:8000/api/v1/auth/officer/google/callback

# SMTP / Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
FROM_EMAIL=noreply@complygem.gov.in
CLIENT_URL=http://localhost:5173
```

---

## Backend API Endpoints Reference

All API routes are prefixed with `/api/v1`:

| Module | Route | Method | Access | Description |
|---|---|---|---|---|
| **Auth** | `/auth/bidder/register` | `POST` | Public | Register new bidder account |
| | `/auth/bidder/login` | `POST` | Public | Authenticate bidder & set cookies |
| | `/auth/bidder/verify-email` | `GET` | Public | Verify bidder email via token link |
| | `/auth/officer/register` | `POST` | Public | Register procurement officer |
| | `/auth/officer/login` | `POST` | Public | Authenticate officer & set cookies |
| | `/auth/officer/google` | `GET` | Public | Google OAuth redirect for officers |
| | `/auth/officer/google/callback` | `GET` | Public | Google OAuth callback handler |
| | `/auth/officer/set-password` | `POST` | Auth | Set password for Google-authenticated officers |
| | `/auth/officer/verify-email` | `GET` | Public | Verify officer email via token link |
| | `/auth/forgot-password` | `POST` | Public | Request password reset email |
| | `/auth/reset-password` | `POST` | Public | Submit new password with reset token |
| | `/auth/refresh-token` | `POST` | Public | Refresh JWT access token |
| | `/auth/me` | `GET` | Auth | Get profile of logged-in user |
| | `/auth/logout` | `POST` | Auth | Invalidate refresh token & clear cookies |
| **Tenders** | `/tenders/` | `GET` | Public | List all active / published tenders |
| | `/tenders/create` | `POST` | Auth (Officer) | Create new tender with criteria |
| | `/tenders/:tender_id` | `GET` | Public | Get detailed tender specifications |
| | `/tenders/:tender_id/close`| `PATCH`| Auth (Officer) | Close tender to new bids |
| **Bids** | `/bids/submit` | `POST` | Auth (Bidder) | Submit bid & enqueue verification |
| | `/bids/my-bids` | `GET` | Auth (Bidder) | List logged-in bidder's submissions |
| | `/bids/tender/:tender_id` | `GET` | Auth (Officer) | List all bids submitted for a tender |
| | `/bids/:id` | `GET` | Auth | Get detailed bid submission |
| **Documents**| `/documents/upload` | `POST` | Auth | Upload document metadata |
| | `/documents/ocr-data` | `POST` | Auth | Save OCR extracted fields & chunks |
| | `/documents/:document_id` | `GET` | Auth | Get document details and OCR status |
| **Compliance**| `/compliance/report` | `POST` | Auth | Save agentic AI evaluation report |
| | `/compliance/report/:bidder_id`| `GET` | Auth | Fetch compliance report by bidder ID |
| | `/compliance/decision/:reportId`| `PATCH`| Auth (Officer)| Render final qualification decision |
| **Admin** | `/admin/shortlist/:tender_id` | `GET` | Auth (Officer) | Get ranked bids by score |
| | `/admin/audit-logs` | `GET` | Auth (Officer) | Query system audit trail |
| **Dashboard**| `/dashboard/admin` | `GET` | Auth (Officer) | Analytics counters for officer dashboard |
| | `/dashboard/bidder` | `GET` | Auth (Bidder) | Summary statistics for bidder dashboard |
| **Gov Mock** | `/gov/gstn/:gstin` | `GET` | Public | Query mock GSTN registry |
| | `/gov/udyam/:udyamNo` | `GET` | Public | Query mock Udyam registry |
| | `/gov/pan/:pan` | `GET` | Public | Query mock PAN registry |
| | `/gov/record` | `POST` | Auth (Officer) | Create or update mock registry record |

---

## License & Compliance Note
All documents generated by `SynthDoc` are synthetic test fixtures produced solely for evaluation, benchmarking, and development purposes. No actual taxpayer, company, or individual identity data is stored or processed.