# ComplyGeM: Complete User Flow, Functional Architecture & System Specification
**Smart India Hackathon (SIH) 2026 | Problem Statement 26100**  
*AI-Powered Integrated Bid Compliance & Statutory Verification Platform for GeM Procurement*

---

## Executive Summary & Core Objective
**ComplyGeM** is an AI-powered compliance co-pilot and tamper-proof verification system designed for the **Government e-Marketplace (GeM)**. It automates statutory document verification, cross-checks bidder declarations against government databases, evaluates technical and financial eligibility criteria using a 7-agent AI orchestration pipeline, and maintains an immutable cryptographic blockchain audit trail for every procurement event.

### Key Operating Principles
1. **AI as Co-Pilot**: AI analyzes evidence, computes scores, and flags risks, but the **authorized Procurement Officer makes the final legal qualification or disqualification decision**. AI never independently rejects or awards bids.
2. **Source over Submitted Claim**: Official government databases (GSTN, UDYAM, PAN/Income Tax, MCA21, EPFO, ESIC) take precedence over self-declared bidder statements.
3. **Evidence-First Architecture**: Every AI conclusion maps directly to a specific document, page number, OCR chunk, bounding box, or government API response.
4. **Deterministic Evaluation**: Financial thresholds and numeric operator rules (`gte`, `lte`, `eq`) are evaluated deterministically, while LLMs handle natural language interpretation, contradiction investigation, and narrative synthesis.
5. **Asynchronous Non-Blocking Workers**: Heavy OCR and AI tasks run in background Redis/BullMQ queues so the web UI remains lightning fast (~50ms POST responses).

---

## 1. High-Level System Architecture & Flow

```mermaid
flowchart TD
    subgraph Users ["User Portals & Roles"]
        ADMIN["Procurement Officer / Admin"]
        BIDDER["Bidder / Vendor / Contractor"]
    end

    subgraph AdminFlow ["Admin Workbenches"]
        A_DASH["Admin Cockpit Dashboard"]
        A_TENDER["Create Tender (PDF Upload + Auto-Fill)"]
        A_MANAGE["Tender Management"]
        A_BCHECK["Bidder Check (Pre-Bid Compliance)"]
        A_VCHECK["Bid Check (3-Pane Evaluation Workbench)"]
        A_CHAT["AI Procurement Assistant Chatbot"]
        A_ANALYSIS["Rigorous Analytics (6 Dimensions)"]
        A_NOTIF["Notification Management"]
        A_LOGS["Blockchain Audit Log Explorer"]
        A_HEALTH["System Health & Queue Monitor"]
    end

    subgraph BidderFlow ["Bidder Workbenches"]
        B_DASH["Overview Dashboard (Deadlines & Matches)"]
        B_DISC["Tender Discovery & Watchlist"]
        B_VERIF["Tender Document Upload & Pre-Verification"]
        B_BID["Place Financial & Technical Bid"]
        B_STAT["Bidder Statistics & Performance"]
        B_VAULT["Compliance Document Vault"]
        B_NOTIF["Notification Center"]
        B_RESOL["Feedback & Dispute Resolution Centre"]
        B_SUB["Subscription & Promoted Bids"]
    end

    subgraph Backend ["Async Backend Engine"]
        EXPRESS["Express API Gateway"]
        MONGO[("MongoDB Atlas")]
        REDIS_OCR[["Redis Queue: ocrQueue"]]
        OCR_W["OCR Worker (Python Pipeline)"]
        REDIS_AI[["Redis Queue: aiVerificationQueue"]]
        AI_W["Verification Worker (LangGraph Orchestrator)"]
        GOV["Government API Adapters (GSTN, UDYAM, PAN, MCA)"]
        CHAIN[("Cryptographic Blockchain Ledger")]
        WS["Socket.IO Gateway"]
    end

    ADMIN --> A_DASH
    A_DASH --> A_TENDER
    A_DASH --> A_MANAGE
    A_DASH --> A_BCHECK
    A_DASH --> A_VCHECK
    A_DASH --> A_CHAT
    A_DASH --> A_ANALYSIS
    A_DASH --> A_NOTIF
    A_DASH --> A_LOGS
    A_DASH --> A_HEALTH

    BIDDER --> B_DASH
    B_DASH --> B_DISC
    B_DASH --> B_VERIF
    B_VERIF --> B_BID
    B_DASH --> B_STAT
    B_DASH --> B_VAULT
    B_DASH --> B_NOTIF
    B_DASH --> B_RESOL
    B_DASH --> B_SUB

    B_BID -->|POST /bids/submit ~50ms| EXPRESS
    A_TENDER -->|Upload PDF| EXPRESS
    EXPRESS --> MONGO
    EXPRESS --> REDIS_OCR
    REDIS_OCR --> OCR_W
    OCR_W --> MONGO
    OCR_W --> REDIS_AI
    REDIS_AI --> AI_W
    AI_W --> GOV
    AI_W --> MONGO
    AI_W --> CHAIN
    AI_W --> WS
    WS --> A_DASH
    WS --> B_DASH
```

---

## 2. Procurement Officer / Admin Workflow

### 2.1 Admin Authentication & Access Control
- **Login Routes**: JWT-based authentication via `/officer/login` or Intranet SSO.
- **Security**: Tokens issued in `httpOnly` secure cookies; RBAC enforces `PROCUREMENT_OFFICER` and `ADMIN` privileges.

### 2.2 Admin Cockpit / Main Dashboard
- **Top-Level KPI Counters**: Total Tenders, Active Tenders, Closed Tenders, Total Bids Submitted, Bids Under Verification, Verified Bidders, Pending Manual Reviews, High-Risk Bids, Flagged Bids.
- **Interactive Analytics Graphs**:
  - Tenders created over time & Bid submission volume.
  - Compliance score distribution (0–100 histogram).
  - Risk distribution (Low, Medium, High).
  - Verified vs. Flagged Bidders pie chart.
  - Discrepancy categories breakdown.
  - Government API availability matrix.
  - Average processing latency & queue turnaround times.
- **Quick Action Bar**: Create Tender, Check Bidder, Check Bids, Open Notifications, View Critical Alerts, Launch Analytics.

### 2.3 Create New Tender (PDF Auto-Fill Pipeline)
1. **Upload Tender PDF/DOCX**: Officer drops official tender document.
2. **Asynchronous OCR & Text Parsing**: OCR engine extracts text blocks and structural components.
3. **Requirement Gathering Agent Execution**: Reads raw tender text and extracts eligibility criteria into machine-evaluable operator rules:
   - Example: `annual_turnover_inr >= 100000000` (Mandatory: Yes)
   - Example: `is_msme == true` (Mandatory: No, Preference: Yes)
   - Example: `local_content_percent >= 50` (Mandatory: Yes)
   - Example: `similar_work_experience_years >= 3` (Mandatory: Yes)
4. **Auto-Fill & Review**: System autofills tender parameters, required documents list, EMD details, and statutory conditions. The officer can review and manually adjust rules.
5. **Publishing**: Publishing triggers active tender status, alerts matching bidders, and records an immutable block on the audit chain (`POST /api/v1/tenders/create`).

### 2.4 Tender Management
- Search, filter by department/status (Draft, Published, Closed), edit metadata, view participating bidders, close/archive tenders, and open tender-specific audit logs.

### 2.5 Bidder Check (Pre-Bid Compliance Verification)
- Purpose: Inspect a bidder's documents and statutory standing *before* or *during* bid preparation.
- Features: Side-by-side view of uploaded PDFs, OCR extractions, and Government Registry results (GSTN, UDYAM, PAN, MCA21, EPFO, ESIC).
- Status Model: Explicitly distinguishes `VERIFIED`, `PASS`, `CONTRADICTION`, `PARTIAL`, `MISSING`, `VERIFICATION_UNAVAILABLE`, `MANUAL_REVIEW`, `UNRESOLVED`.
- *Crucial Rule*: A `VERIFICATION_UNAVAILABLE` result (due to government portal downtime) is flagged for manual review and is **NOT** automatically scored as a compliance failure.

### 2.6 Bid Check (Post-Submission Evaluation & 3-Pane Workbench)
Activated after tender submission closing round. Loads all submitted bids into a unified evaluation workbench:
- **Left Pane (Bidder Dossier)**: Uploaded certificates, parsed text chunks, declared figures, financial statements.
- **Center Pane (Statutory Diff Matrix)**: Side-by-side comparison of bidder declarations vs official government registries. Discrepancies (Name Mismatch, Address Mismatch, Status Inactive) are highlighted.
- **Right Pane (AI Compliance Scorecard & Agentic Audit)**: Overall score (0-100), risk tier, 7-node LangGraph audit breakdown, Critic agent report, and mandatory requirement checklist.
- **Officer Decision Action**: Officer reviews evidence and submits formal decision: **Qualify**, **Disqualify**, or **Hold for Verification** (`PATCH /api/v1/compliance/decision/:reportId`).

### 2.7 Notification Management Tab
- Real-time and persistent alerts for: New bidder registrations, bid submissions, high-risk flags, mandatory failures, API downtime, clarification requests, and deadline reminders. Filter by priority (High, Medium, Low) and click to jump directly to target bids.

### 2.8 Blockchain Audit Trail & Explorer
- Cryptographic hash-chain ledger for zero-tampering guarantee.
- Every major action (Tender Publish, Bid Submit, OCR Complete, AI Evaluation, Officer Decision) generates a hashed block payload stored immutably.
- Built-in **Block Explorer** lets officers and external auditors verify block integrity (`prevHash`, `currentHash`, `nonce`, `timestamp`) and prove zero record alteration.

### 2.9 Admin AI Procurement Chatbot
- Conversational assistant for officers. Answers complex analytical queries:
  - *"Why was ABC Infrastructure flagged as High Risk?"*
  - *"Compare financial eligibility between Bidder A and Bidder B."*
  - *"Show all unresolved EPFO name mismatches for Tender #00871."*
- Responses include direct clickable evidence links (document ID, page number, OCR chunk).

### 2.10 Admin Analysis Tab (6-Dimensional Intelligence)
1. **Tender Analysis**: Participation rates, average compliance score, requirement-wise failure distribution.
2. **Bidder Analysis**: Historical compliance trends, flag counts, document failure patterns across tenders.
3. **Requirement Analysis**: Most frequently failed clauses, common missing certificates, turnover shortfalls.
4. **Risk Analysis**: Low/Med/High risk matrix, unresolved contradictions, manual review backlogs.
5. **Process Analytics**: Latency breakdown (OCR runtime, AI runtime, API lookup latency, queue backlog).
6. **Audit Analysis**: Automated checks count, human review ratio, resolution rates.

### 2.11 System Health & Monitoring Tab
- Live diagnostic dashboard tracking Redis queue depths (`ocrQueue`, `aiVerificationQueue`), active background worker nodes, Government API response rates (GSTN, UDYAM, PAN), socket connections, and database storage usage.

---

## 3. Bidder / Vendor Workflow

### 3.1 Registration, Login & Profile Setup
- Bidder registers, verifies email, and completes company profile (Legal Name, PAN, GSTIN, Udyam No, MCA/CIN, MSME status, Startup India status, contact details).

### 3.2 Bidder Overview Dashboard
- Customized command center featuring:
  - Category-matched tender recommendations.
  - Deadline countdown timer for watchlisted tenders.
  - Active application status trackers (Under Verification, Approved, Rejected).
  - Bidding statistics widgets (Success rate, verified document count).

### 3.3 Tender Discovery
- Search and filter tenders by keyword, industry category, issuing organization, location, eligibility, and deadline. Save tenders to Watchlist.

### 3.4 Tender-Specific Document Upload & Pre-Verification
- Bidder selects a tender and uploads required certificates (PAN, GST, Udyam, Audited Financials, Work Orders, ISO, EPFO, ESIC).
- Asynchronous pre-check runs OCR and preliminary rule evaluation.
- Results displayed clearly: `Verified`, `Clarification Required`, or `Rejected` with guidance on how to fix issues before deadline.

### 3.5 Approval, Rejection & Clarification Flow
- **Approved**: Bidder is unlocked to place financial & technical bids.
- **Clarification Required**: Notification sent with exact missing doc / field requirement. Bidder re-uploads supporting document; verification re-runs automatically while preserving audit history.
- **Rejected**: Detailed explanation provided. Bidder can lodge a ticket in the Resolution Centre.

### 3.6 Bid Placement Workflow
- Approved bidders submit final financial quote, local content percentage declaration, and statutory affirmations.
- Trigger: `POST /bids/submit` (returns HTTP 201 in ~50ms; enqueues into Redis for full background AI compliance evaluation).

### 3.7 Bidder Statistics Tab
- Personal analytics showing total tenders applied, approval rate, average compliance score, processing turnaround times, and monthly bidding activity charts.

### 3.8 Feedback & Resolution Centre
- Integrated dispute portal to raise issues regarding document verification, API mismatches, or platform glitches. Includes an AI support chatbot that explains status and guides document resubmissions 24/7 without altering official procurement decisions.

### 3.9 Subscription Model & Featured Bid Promotion
- **Freemium Tier**: Basic profile, standard tender search, standard verification.
- **Premium Bidding Pass**: Unlocks unlimited monthly/annual bid submissions, priority AI verification queueing, advanced bidder analytics, and reusable Document Vault storage.
- **Promoted Bid Ads**: Premium bidders can feature their verified profiles on tender recommendation sections. *Platform Policy Guarantee*: Promoted status **NEVER** alters official procurement scores, compliance algorithms, or officer decisions.

### 3.10 Additional Bidder Value-Add Features
- **Document Vault**: Store frequently used statutory documents with automated expiration reminders and single-click reuse across tenders.
- **Eligibility Profile**: Dynamic matching matrix showing which active GeM tenders the bidder is currently qualified for based on saved credentials.
- **Help & Knowledge Centre**: Plain-language guides explaining complex tender terms, statutory clauses, and compliance best practices.

---

## 4. System Data Contracts & JSON Schemas

### 4.1 Bidder Raw OCR Data Contract
```json
{
  "bidder_id": "BID-2026-04532",
  "documents": [
    {
      "doc_type": "PAN_CARD",
      "source_file": "pan_card.pdf",
      "ocr_confidence": 0.94,
      "extracted_fields": {
        "name": "Mr Claude Fernandes",
        "pan_number": "ABCDE1234F",
        "date_of_birth": "1985-03-14"
      }
    },
    {
      "doc_type": "GST_CERTIFICATE",
      "source_file": "gst_cert.pdf",
      "ocr_confidence": 0.89,
      "extracted_fields": {
        "legal_name": "Sir Claude Fernandes",
        "gstin": "27ABCDE1234F1Z5",
        "registration_date": "2019-07-01"
      }
    }
  ],
  "declared_attributes": {
    "is_msme": true,
    "is_startup_india": false,
    "annual_turnover_inr": 1200000,
    "local_content_percent_claimed": 62
  }
}
```

### 4.2 Tender Data Contract (Parsed Operator Requirements)
```json
{
  "tender_id": "GEM/2026/CPCL/00871",
  "organization": "Chennai Petroleum Corporation Limited",
  "eligibility_criteria": [
    {
      "criterion_id": "C1",
      "field": "annual_turnover_inr",
      "operator": "gte",
      "value": 500000,
      "mandatory": true
    },
    {
      "criterion_id": "C2",
      "field": "is_msme",
      "operator": "eq",
      "value": true,
      "mandatory": false,
      "note": "MSME preference, not required"
    },
    {
      "criterion_id": "C3",
      "field": "local_content_percent",
      "operator": "gte",
      "value": 50,
      "mandatory": true
    },
    {
      "criterion_id": "C4",
      "field": "similar_work_experience_years",
      "operator": "gte",
      "value": 3,
      "mandatory": true
    }
  ],
  "required_documents": ["PAN_CARD", "GST_CERTIFICATE", "UDYAM_CERTIFICATE"]
}
```

### 4.3 Government Portal API Common Response Envelope
```json
{
  "verification_id": "VER-9921",
  "type": "gst_verification",
  "api": "gst_network_api",
  "identifier": "27AACCA1234A1Z5",
  "status": "VERIFIED",
  "api_response": {
    "legal_name": "ABC Infrastructure Private Limited",
    "trade_name": "ABC Infra",
    "gstin_status": "Active",
    "registration_date": "2018-05-12",
    "taxpayer_type": "Regular"
  },
  "discrepancy": {
    "field": "legal_name",
    "bidder_declared": "ABC Infrastructure Pvt Ltd",
    "api_returned": "ABC Infra",
    "discrepancy_type": "NAME_MISMATCH",
    "severity": "MEDIUM"
  }
}
```

### 4.4 OCR Pipeline Output Schema
```json
{
  "document_id": "DOC-1029",
  "document_type": "GST_CERTIFICATE",
  "filename": "gst_registration_abc_infra.pdf",
  "pages": 2,
  "parsed_text_chunks": [
    {
      "chunk_id": "DOC-1029-CH-01",
      "page": 1,
      "text": "Government of India. Form GST REG-06. Registration Certificate. Registration Number: 27AACCA1234A1Z5...",
      "bounding_box": {
        "x1": 45.2,
        "y1": 100.5,
        "x2": 550.0,
        "y2": 150.2
      }
    }
  ]
}
```

---

## 5. Agentic AI Architecture & LangGraph Pipeline

The AI engine executes as a multi-agent orchestration pipeline rather than a single black-box LLM call:

```text
               Tender Document Text + Bidder PDF Chunks
                                  │
                                  ▼
                    [ 1. REQUIREMENT AGENT ]
             Structures criteria into operator rules
                                  │
                                  ▼
                      [ 2. EVIDENCE AGENT ]
            Maps PDF chunks & page numbers to criteria
                                  │
                                  ▼
                    [ 3. COMPLIANCE ENGINE ]
          Evaluates deterministic rules (PASS/FAIL/PARTIAL)
                                  │
                                  ▼
                    [ 4. INVESTIGATOR AGENT ]
          Resolves identity mismatches & name abbreviations
                                  │
                                  ▼
                      [ 5. SCORING ENGINE ]
            Calculates weighted score (0-100) & risk tier
                                  │
                                  ▼
                 [ 6. RECOMMENDATION / REPORT AGENT ]
            Generates 3-section narrative compliance report
                                  │
                                  ▼
                       [ 7. CRITIC AGENT ]
         Audits report against ground-truth criteria & rules
                       │                     │
                       ▼                     ▼
               [ VALID REPORT ]     [ RE-EVALUATE ]
                       │
                       ▼
              Human Procurement Officer (Final Decision)
```

### Agent Roles:
1. **Requirement Agent**: Reads tender text, identifies mandatory vs optional rules, structures operator logic (`gte`, `lte`, `eq`).
2. **Evidence Agent**: Scans bidder document OCR chunks, extracts values, records page number and bounding box references.
3. **Compliance Engine**: Performs exact mathematical comparison of evidence against rules.
4. **Investigator Agent**: Triggered on discrepancies (e.g. `NAME_MISMATCH`). Queries historical cross-checks to determine if discrepancy is a harmless abbreviation (e.g. "ABC Infra" vs "ABC Infrastructure Pvt Ltd") or a genuine entity mismatch.
5. **Scoring Engine**: Calculates total score (0-100) based on weighted mandatory and optional requirements.
6. **Recommendation Agent**: Synthesizes findings into an executive summary narrative.
7. **Critic Agent**: Audits the generated report to verify that mandatory failures were not overlooked and numerical values match raw OCR evidence.

---

## 6. End-to-End Async Queue Processing Flow

```text
[ BIDDER CLICKS "SUBMIT BID" ]
       │
       ▼
 1. HTTP POST /bids/submit (takes ~50ms)
    - Express saves Bid in MongoDB with status: "submitted"
    - Express enqueues job into Redis: 'ocrQueue'
    - Express immediately returns HTTP 201 to Bidder with bidId
    - Bidder UI transitions to "Application Received - Being Reviewed"
       │
       ▼
 2. REDIS: 'ocrQueue' (BEFORE OCR)
    - Redis holds the pending OCR job.
    - 'ocrWorker' pops the job from Redis.
    - 'ocrWorker' executes ocr-engine/pipeline.py on the uploaded PDF files.
    - Extracted chunks, tables, and fields are saved into MongoDB Document model.
       │
       ▼
 3. REDIS: 'aiVerificationQueue' (AFTER OCR / BEFORE AI)
    - Once OCR finishes, 'ocrWorker' enqueues the next job into Redis: 'aiVerificationQueue'.
    - Redis holds the pending AI evaluation job.
    - 'verificationWorker' pops the job from Redis.
    - 'verificationWorker' passes extracted chunks and tender text into ai-engine/orchestrator.py.
       │
       ▼
 4. AI AGENTIC EXECUTION
    - LangGraph runs: Requirement Agent -> Evidence Agent -> Compliance Engine -> Investigator Agent -> Scoring Engine -> Recommendation Agent -> Critic Agent.
    - Output: 3-Section EvaluationReport.
       │
       ▼
 5. FINALIZATION & WEBSOCKET EMIT
    - Backend saves ComplianceReport to MongoDB.
    - Backend updates Bid status to "verified" or "flagged".
    - Backend records transaction to Blockchain Audit Ledger.
    - Backend emits WebSocket event to Officer Cockpit & Bidder status screen.
    - Job is marked completed in Redis.
```

---

## 7. 3-Section Compliance Report Structure

1. **SECTION 1 — LEGAL & STATUTORY REQUIREMENTS**:
   - Requirement Name, Mandatory Flag, Bidder Declared Value, Government Registry Value, Match Status (`VERIFIED`, `CONTRADICTION`, `UNAVAILABLE`), Discrepancy Severity (`LOW`, `MEDIUM`, `HIGH`), Investigator Explanation, Evidence Links.
2. **SECTION 2 — TECHNICAL & FINANCIAL REQUIREMENTS**:
   - Turnover evaluation, similar experience years, ISO certificates, Make in India local content. Includes document source file, page number, chunk snippet, and calculation steps.
3. **SECTION 3 — FINAL EXECUTIVE SUMMARY**:
   - Overall Verdict (`QUALIFIED`, `HOLD_FOR_VERIFICATION`, `DISQUALIFIED`).
   - Compliance Score (e.g. `87.5 / 100`) & Score Percentage.
   - Risk Tier (`LOW`, `MEDIUM`, `HIGH`).
   - Mandatory Requirements Met (`YES` / `NO`).
   - Discrepancy Breakdown & Critic Agent Validation Stamp.

---

## 8. Status State Machine

- **Document Status**: `UPLOADED`, `PROCESSING`, `OCR_COMPLETED`, `VERIFIED`, `INVALID`, `EXPIRED`, `MISSING`, `REQUIRES_CLARIFICATION`.
- **Compliance Status**: `PASS`, `FAIL`, `PARTIAL`, `CONTRADICTION`, `VERIFICATION_UNAVAILABLE`, `MANUAL_REVIEW`, `UNRESOLVED`.
- **Bid Status**: `DRAFT`, `SUBMITTED`, `PROCESSING`, `VERIFIED`, `FLAGGED`, `HOLD_FOR_VERIFICATION`, `QUALIFIED`, `DISQUALIFIED`.
- **Risk Level**: `LOW`, `MEDIUM`, `HIGH` (*Analytical indicator only; does not replace officer decision*).

---

## 9. End-to-End 29-Step SIH Demonstration Flow

1. Admin logs into Procurement Officer Cockpit.
2. Dashboard renders active KPI counters, risk distribution graphs, and queue stats.
3. Admin clicks **Create New Tender** and uploads a Tender PDF.
4. AI Requirement Agent parses PDF text and extracts structured operator rules automatically.
5. Admin reviews auto-filled criteria, adjusts minimum turnover, and publishes the tender.
6. Bidder logs into Bidder Portal and discovers the new tender on Overview Dashboard.
7. Bidder clicks tender and views mandatory document checklist.
8. Bidder uploads statutory certificates (PAN, GST, Udyam, Financial Statements).
9. Background OCR extracts key-value fields and text chunks.
10. Government API adapters cross-check GSTN, UDYAM, and PAN registries.
11. Compliance engine flags an enterprise name abbreviation discrepancy on Udyam.
12. AI Investigator Agent resolves the abbreviation contradiction against MCA records.
13. Recommendation Agent generates executive summary; Critic Agent validates report consistency.
14. Bidder receives pre-verification approval notification and unlocks **Place Bid**.
15. Bidder submits financial bid (`POST /bids/submit` returns HTTP 201 in ~50ms).
16. Redis `ocrQueue` and `aiVerificationQueue` process the bid asynchronously.
17. Procurement Officer opens **Bid Check** (Post-Round Evaluation Workbench).
18. Officer views side-by-side 3-Pane Workbench (Dossier, Statutory Diff, AI Scorecard).
19. Officer reviews compliance score (e.g. 92.5/100) and evidence references.
20. Officer asks AI Chatbot: *"Explain why Bidder B received a partial score on work experience."*
21. AI Chatbot displays page-level evidence snippet showing missing client completion certificate.
22. Admin opens **Analysis Tab** to review 6-dimensional procurement metrics and vendor risk heatmaps.
23. Admin checks **System Health** tab to confirm Redis queue latency and API uptime.
24. Admin renders official decision: **Mark as Qualified**.
25. Backend writes block transaction to Cryptographic Blockchain Audit Ledger.
26. Admin opens **Blockchain Explorer** tab and verifies block hash proof.
27. WebSocket emits live status update to Bidder Dashboard ("Bid Qualified").
28. Bidder views final qualification result and downloads compliance summary report.
29. Complete audit log remains permanently verifiable and tamper-proof.
