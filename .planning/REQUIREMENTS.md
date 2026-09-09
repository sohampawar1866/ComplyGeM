# Requirements

## Overview
Comprehensive requirements matrix for ComplyGeM covering statutory validation, AI multi-agent verification, procurement officer evaluation workflows, and vendor engagement for GeM / CPCL tenders.

## V1 — Core Platform Requirements (Implemented & Verified)

| ID | Requirement | Phase | Status |
|---|---|---|---|
| REQ-01 | Dual-Portal role separation (Bidder Portal on `:5173`, Officer Dashboard on `:5174`) | Phase 1 | Complete |
| REQ-02 | Dual Database connectivity (Local Docker `:27017` in dev, MongoDB Atlas in prod via `NODE_ENV`) | Phase 1 | Complete |
| REQ-03 | OCR ingestion pipeline parsing tender PDFs to structured text & key-value fields | Phase 1 | Complete |
| REQ-04 | 5-agent LangGraph workflow for requirement parsing, evidence retrieval, and compliance scoring | Phase 1 | Complete |
| REQ-05 | Groq LLM Key Rotator pooling 4 API keys to prevent 429 rate limits | Phase 1 | Complete |
| REQ-06 | Zero fake score tolerance — honest failure handling displaying "Pipeline Pending" on errors | Phase 1 | Complete |
| REQ-07 | Enrichment of document payloads with actual declared bidder attributes (GSTIN, PAN, Udyam) | Phase 1 | Complete |
| REQ-08 | Automated registry cross-checks against GSTN, PAN NSDL, Udyam, and GeM Blacklist APIs | Phase 1 | Complete |
| REQ-09 | 3-Pane Discrepancy Workbench for officers with side-by-side claim vs evidence comparison | Phase 1 | Complete |
| REQ-10 | Real-time Socket.io notifications when evaluation completes or bid status updates | Phase 1 | Complete |
| REQ-11 | Vigilance Console for issuing Show-Cause notices, tracking responses, and issuing decrees | Phase 2 | Complete |
| REQ-12 | Debarment Registry preventing blacklisted vendors from bidding | Phase 2 | Complete |
| REQ-13 | Revenue & Subscription Console with vendor pricing tiers, invoice modals, and MRR metrics | Phase 3 | Complete |
| REQ-14 | Interactive visual charts (Risk Breakdown Donut, Score Histogram, Flagged Docs Bar Chart) | Phase 3 | Complete |

## V2 — Advanced Capabilities & Refinements

| ID | Requirement | Priority | Status |
|---|---|---|---|
| REQ-15 | Direct multipart file upload pipeline replacing synthetic test folders in `ocrWorker` | High | Planned |
| REQ-16 | Customizable multi-criteria evaluation formulas configured by officers per tender | Medium | Planned |
| REQ-17 | Digitally signed cryptographic PDF export of officer decrees and audit trails | Medium | Planned |
| REQ-18 | Real-time bidder collaboration during bid submission wizard | Low | Backlog |

## Out of Scope
- Direct banking portal integration with real financial deductions (simulated payment gateway used).
- Modifying baseline `SynthDoc/` synthetic generation scripts.

---
*Last updated: September 2026*
