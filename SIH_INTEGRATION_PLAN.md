# ComplyGeM: Master Integration Plan & System Architecture

**Document Version:** 2.1.0  
**Status:** Phase 1 Complete (Environment & Structure) | Ready for Phase 2 (Service Bridge)  
**Target:** CPCL / SIH 2026 Procurement Directorate Automation Platform  

See full document in [`docs/SIH_INTEGRATION_PLAN.md`](docs/SIH_INTEGRATION_PLAN.md).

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
├── ocr-engine/                     # Unified Document Extraction Engine
├── ai-engine/                      # LangGraph Agentic Intelligence System
├── SynthDoc/                       # Ground-Truth Synthetic Test Studio (Port 8080)
├── docs/                           # Architecture diagrams, specifications, user flows
└── archive/                        # Safely preserved legacy files
```

For full details, please refer to [`docs/SIH_INTEGRATION_PLAN.md`](docs/SIH_INTEGRATION_PLAN.md).
