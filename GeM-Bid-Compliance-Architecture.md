# AI-Powered Bid Compliance Verification Platform - Full Architecture

See full document in [`docs/GeM-Bid-Compliance-Architecture.md`](docs/GeM-Bid-Compliance-Architecture.md).

## 1. High-Level Stack

- **Bidder Portal:** React 18 (Vite) + TailwindCSS, Lucide Icons, Socket.io-client on Port `5173`
- **Procurement Officer Dashboard:** React 18 (Vite) + TailwindCSS, 3-Pane Inspection Workbench on Port `5174`
- **Backend API:** Node.js + Express 5 (MVC Architecture), MongoDB + Mongoose on Port `8000`
- **Realtime Gateway:** Socket.io WebSockets
- **Background Jobs & Worker Queues:** BullMQ + Redis (`ioredis`) on Port `6379` (with in-memory async fallback)
- **Document OCR Engine:** PyMuPDF + Tesseract OCR pipeline in `ocr-engine/`
- **Agentic AI Compliance Layer:** LangGraph 1.2+ multi-agent state graph (5 LLM agents + 2 deterministic verification engines) in `ai-engine/`
- **Authentication:** JWT (access + refresh tokens in `httpOnly` cookies) + Google OAuth 2.0 (`passport-google-oauth20`) for Officers + Email verification / Password reset (`nodemailer`)
- **Synthetic Ground-Truth Oracle Suite:** `SynthDoc` (Python 3.10+, ReportLab, PyMuPDF, Pillow) on Port `8080`
- **Operations & Management:** Unified script suite in `scripts/` and root `./run.sh` with live ASCII service health monitoring

## 2. Platform Port Allocations

| Subsystem | Port | Protocol | Status Monitor Command |
|---|---|---|---|
| **Bidder Portal UI** | `5173` | HTTP | `bash scripts/health-check.sh` |
| **Officer Dashboard UI** | `5174` | HTTP | `bash scripts/health-check.sh` |
| **Backend REST API** | `8000` | HTTP | `curl http://localhost:8000/api/v1/health` |
| **MongoDB Store** | `27017`| TCP | `nc -z 127.0.0.1 27017` |
| **Redis Broker** | `6379` | TCP | `redis-cli ping` |
| **SynthDoc Studio** | `8080` | HTTP | `curl http://localhost:8080/` |

For full architectural details, schemas, and diagrams, see [`docs/GeM-Bid-Compliance-Architecture.md`](docs/GeM-Bid-Compliance-Architecture.md).
