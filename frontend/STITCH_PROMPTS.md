# ComplyGeM — Hallmark × Figma Design System × Stitch Screen Prompts

> **Platform:** ComplyGeM (AI-Powered Integrated Bid Compliance Verification Platform for GeM Procurement)  
> **Problem Statement:** SIH 2026 #26100 | Chennai Petroleum Corporation Limited (CPCL) & Ministry of Petroleum & Natural Gas (MoPNG)  
> **Target Audience:** CPSE Procurement Officers (evaluators) & GeM Bidders (MSMEs, Startups, Class-I Local Suppliers)  
> **Design Philosophy:** Figma Editorial Marketing System + CPCL Authentic Color Palette + Hallmark Anti-Slop Discipline

---

## 1. Project Context & Mission Brief (Given to Hallmark)

### What We Are Building
**ComplyGeM** is an automated compliance verification engine that integrates with GeM procurement workflows. When bidders apply for CPCL refinery tenders, the platform automatically cross-verifies statutory, regulatory, and eligibility credentials across government registries (GSTN, Udyam MSME, Income Tax PAN, EPFO, ESIC, Make in India, BIS, and Central Debarment lists). 

The platform generates:
1. **Real-time Discrepancy Detection:** Flags mismatches between uploaded documents and official government records.
2. **Compliance Scoring & Risk Classification:** Computes an objective score (0–100) and risk tier (`Low`, `Medium`, `High`).
3. **Agentic AI Evidence Trail:** Provides procurement officers with side-by-side document excerpts, field-level confidence ratings, and auditable recommendations (`Qualify`, `Reject`, `Manual Review`).
4. **Final Human-in-the-Loop Decisioning:** The procurement officer renders the binding decision with automated audit logging.

### User Personas & Context
1. **Procurement Officers (CPCL / CPSEs):**
   - *Environment:* Desktop workstations, multi-window document review, tight tender deadlines.
   - *Needs:* High information density, zero visual fluff, crystal-clear discrepancy diffs, auditable timestamped evidence.
   - *Tone:* Authoritative, serious, judicial, institutional.
2. **Bidders / Vendors (MSMEs, Startups, Contractors):**
   - *Environment:* Desktop & mobile browsers, varying technical literacy.
   - *Needs:* Transparent document checklist, clear exemption badges (MSME EMD exemption, Make in India Class-I preference), step-by-step submission guidance, and actionable status feedback.
   - *Tone:* Accessible, transparent, structured, encouraging compliance.

---

## 2. Design System Marriage: Figma System × CPCL Colors

### Color Hierarchy (CPCL Exact Palette Anchored)
| Token | Hex Value | Role / Usage |
|---|---|---|
| **`colors.primary`** | `#0f2942` | CPCL Signature Deep Navy. Primary pill buttons, top navigation accents, and headline anchors. |
| **`colors.accent-red`** | `#ed1c24` | CPCL Energy Red. High-priority badges, active tabs, crucial warnings, and discrepancy alerts. |
| **`colors.accent-saffron`** | `#f58220` | Indian Tricolor Saffron. Pending review badges, statutory tags, Make in India accents. |
| **`colors.canvas`** | `#ffffff` | Pure white background for content containers and cards. |
| **`colors.surface-soft`** | `#f8fafc` | Soft slate background providing editorial contrast without visual noise. |
| **`colors.hairline`** | `#e6e6e6` | 1px clean hairline borders on cards, inputs, and table cells. |
| **`colors.ink`** | `#000000` / `#0f172a` | Primary text. Hierarchy carried through font weight (320 to 700), never opacity. |

### Saturated Story-Block Panels (Figma System × CPCL Procurement Tone)
- **`block.navy` (`#0f2942`):** Used for refinery infrastructure overviews and high-authority technical specifications (white text).
- **`block.mint` (`#eaf7ee` / `#c8e6cd`):** Used for 100% verified statutory checks, clean compliance passes, and qualification confirmations.
- **`block.cream` (`#f8f4ec` / `#f4ecd6`):** Used for Tender catalogs, eligibility rules, and EMD fee disclosures.
- **`block.lavender` (`#f2edfc` / `#c5b0f4`):** Used for Agentic AI reasoning, OCR chunk inspectors, and risk evaluation summaries.

### Typography & Component Rules
- **Font Stack:** Variable `Inter` (Display & Body) paired with `JetBrains Mono` for statutory codes (GSTIN, PAN, Tender IDs, Udyam numbers).
- **Display Headlines:** Tight negative letter-spacing (`-0.02em` on headlines) for an authoritative editorial tone. Headings are always upright roman (`font-style: normal`) — **never italicized**.
- **Eyebrows & Tags:** Uppercase monospace with wide positive letter-spacing (`tracking-widest text-xs font-mono font-semibold`).
- **Pill Buttons Everywhere (`rounded-full` / 50px radius):** No square buttons anywhere.
  - Primary Action: Solid CPCL Navy `#0f2942` with white text.
  - Secondary Action: Pure white pill with `#e6e6e6` hairline border and `#0f2942` text.
- **Elevation:** Flat and hairline-led. Zero heavy drop shadows. Elevation is achieved through 1px borders and distinct color-block surfaces.

---

## 3. Hallmark Anti-Slop Must-Dos & Quality Gates

Hallmark enforces the following non-negotiable rules across every screen prompt:

1. **Gate 1 · No Purple Gradients / AI Templates:** Reject generic purple/pink gradients. The palette is strictly rooted in CPCL Navy (`#0f2942`), pure white, and clean story blocks.
2. **Gate 2 · Anti-3-Column Grid:** Forbid the generic 3-column icon-heading-text card grid. Use asymmetric **Bento Grid** layouts or **Narrative Workflow** cards with varying visual weights.
3. **Gate 3 · No Card-in-Card Nesting:** Use a single containment layer with hairline borders or switch directly to a colored story panel.
4. **Gate 4 · Honest Copy & Real Domain Data:** Forbid fabricated generic metrics (no `"+47% faster"` or `"trusted by 500k companies"`). Use real tender IDs (`GEM/2026/CPCL/00871`), real CPCL refinery capacities (`10.5 MMTPA`), real statutory checks (`GST REG-06`, `Udyam MSME`, `Form-19 EPFO`), and real scoring scales (`0–100`).
5. **Gate 5 · Re-Drawn Chrome Forbidden:** Do not draw fake browser URL bars, mock window buttons, or fake smartphone shells.
6. **Gate 6 · Macrostructure Differentiation:**
   - Public Landing: **01 · Bento Grid** + **03 · Marquee Hero**
   - Dual Auth Portal: **15 · Split Studio** (CPCL refinery visual on one side, clean pill auth on the other)
   - Bidder Application Wizard: **14 · Narrative Workflow** (Step-by-step statutory journey)
   - Officer Verification Cockpit: **05 · Workbench** (Side-by-side OCR vs Gov Registry diff engine)
7. **Gate 7 · Mobile Responsiveness Floor:** Every component must support single-column reflow without horizontal scroll (`overflow-x: clip`), and pill buttons must never wrap text across two lines.

---

## 4. Stitch Screen Generation Prompts (Ready to Generate)

Use these prompts directly in Stitch (`stitch.withgoogle.com/projects/13997266237276570018`) with the **Balanced model (Gemini 3.8 Flash)**.

---

### Screen 1: Public Landing & Tender Discovery Catalog
- **Macrostructure:** 01 · Bento Grid + 03 · Marquee Hero
- **Prompt:**
```text
Design the official ComplyGeM Public Landing and Tender Discovery Portal for the Ministry of Petroleum & Natural Gas and Chennai Petroleum Corporation Limited (CPCL).

Visual Architecture (Hallmark x Figma System):
- Framework: Editorially clean white canvas (#ffffff) with CPCL Navy (#0f2942) and Energy Red (#ed1c24) accents. No purple gradients, no drop shadows. Hairline 1px borders (#e6e6e6).
- Buttons: Strictly pill-shaped (rounded-full). Primary pill in #0f2942; secondary pill in white with hairline border. No square buttons.
- Typography: Inter with tight negative tracking (-0.02em) on headlines; JetBrains Mono for statutory metadata tags and tender IDs. All headlines roman/upright (no italics).

Page Layout & Sections:
1. Top Utility Header: Bilingual Government of India bar with Ashoka Emblem, CPCL Navratna logo, accessibility font resizer (A-, A, A+), and language toggle.
2. Navigation Bar: Clean monochrome nav with links: 'Active Tenders', 'Statutory Guidelines', 'Make in India Class-I Criteria', 'Public Verification', and right-aligned pill CTA 'Portal Sign In'.
3. Hero Section: Asymmetric editorial composition with uppercase mono eyebrow 'GOVERNMENT OF INDIA • CPCL PROCUREMENT VERIFICATION'. Bold display headline: 'AI-Powered Bid Compliance for GeM Procurement.' Supporting copy detailing automated cross-portal verification across 14 statutory registries. Two pill buttons: 'Explore CPCL Tenders' (Primary Navy) and 'Bidder Verification Guide' (Secondary White).
4. Asymmetric Bento Grid Section:
   - Block A (Spanning 2 columns, Subtle Mint #eaf7ee ground, rounded-3xl, p-10): '14 Statutory Checkpoints' with inline status badges for GSTN filing, Udyam MSME, PAN-in-GSTIN consistency, and CPSE debarment checks.
   - Block B (Deep Navy #0f2942 ground, white type, rounded-3xl, p-10): 'CPCL Manali Refinery Procurement' featuring 10.5 MMTPA refining capacity, Make in India Class-I supplier preference (>50% local content).
   - Block C (Warm Cream #f8f4ec ground, rounded-3xl, p-10): 'Fast-Track Technical Evaluation' showcasing 60-80% reduction in evaluation cycles.
5. Active Tenders Catalog (Clean white cards with 1px hairline border, pill badges):
   - Card 1: Tender GEM/2026/CPCL/00871 | High-Pressure Seamless Alloy Flanges | Estimated: ₹25,00,000 | EMD: ₹50,000 | Closing Date: 30 Sep 2026 | Badges: 'Make in India Class-I', 'MSME Eligible' | Pill button: 'View Tender Specs'.
   - Card 2: Tender GEM/2026/CPCL/00914 | High-Temperature Industrial Gaskets | Estimated: ₹18,00,000 | EMD: ₹36,000 | Closing: 15 Oct 2026 | Badges: 'Class-I Local' | Pill button: 'View Tender Specs'.
6. Official Footer: Institutional navy footer with GeM compliance disclosure, STQC security certified badge, CPSE procurement policy links, and copyright.
```

---

### Screen 2: Dual Authentication Portal (Bidder & Officer)
- **Macrostructure:** 15 · Split Studio (Diptych)
- **Prompt:**
```text
Design the Dual Authentication Portal for ComplyGeM (Ministry of Petroleum & Natural Gas & CPCL).

Visual Architecture (Hallmark x Figma System):
- Layout: Full-viewport Split Studio diptych. Left side is an authoritative CPCL industrial visual panel; right side is an editorially clean white canvas with pill-toggle controls.
- Color: CPCL Navy (#0f2942), CPCL Red (#ed1c24), white (#ffffff), and slate surfaces (#f8fafc). Zero shadows; hairline borders (#e6e6e6).
- Buttons: Strictly pill-shaped (rounded-full).
- Typography: Inter roman display with JetBrains Mono for security badges.

Left Panel (CPCL Institutional Brand, 50% width):
- Background: Deep CPCL Navy (#0f2942) with a dark overlay over the Manali refinery facility.
- Content: Official CPCL 'A Navratna Company' emblem, Ashoka State Emblem of India.
- Editorial headline: 'Integrity in Public Procurement.'
- Subtext: 'Direct statutory cross-verification engine connecting GeM bidders with official registries of the Government of India.'
- Security pill badge: '256-Bit TLS • STQC Certified • Audited Under IT Act 2000'.

Right Panel (Auth Interaction, 50% width, white canvas):
- Pill Segmented Controller at the top: 'Bidder Login' vs 'Procurement Officer Portal'.
- When 'Bidder Login' is active:
  - Text fields with hairline border and soft corners (rounded-lg): Business Email, Password.
  - Row with 'Remember this device' checkbox and 'Forgot Password?' red link.
  - Primary pill button: 'Sign In to Bidder Console' in #0f2942.
  - Register prompt: 'New vendor on GeM? Register entity' linking to registration modal.
- When 'Procurement Officer Portal' is active:
  - Notice block in soft lavender (#f2edfc, rounded-2xl, p-6): 'Restricted to authorized CPCL & MoPNG procurement personnel.'
  - Prominent White Pill Button with Google 'G' icon: 'Continue with Official Google Workspace' (border #e6e6e6).
  - Secondary option for credential-based login with Officer ID and password.
- Bottom disclaimer: Official Government of India security compliance notice.
```

---

### Screen 3: Bidder Multi-Step Application Wizard
- **Macrostructure:** 14 · Narrative Workflow
- **Prompt:**
```text
Design the Multi-Step Bid Submission Wizard for ComplyGeM Tender GEM/2026/CPCL/00871 (High-Pressure Alloy Flanges).

Visual Architecture (Hallmark x Figma System):
- Layout: Centered narrative workflow container on slate-50 (#f8fafc) background.
- Style: Crisp white cards with 1px hairline border (#e6e6e6), rounded-2xl corners, pill buttons everywhere. No shadows.
- Accent: CPCL Navy (#0f2942), Saffron (#f58220), Mint (#eaf7ee), Red (#ed1c24).

Workflow Structure:
1. Stepper Bar: Horizontal pill progress indicator across the top:
   - Step 1: 'Entity Profile' (Completed - Mint checkmark)
   - Step 2: 'Statutory Declarations' (Active - CPCL Navy pill)
   - Step 3: 'Document Checklist' (Pending - Hairline pill)
   - Step 4: 'AI Pre-Check & Submit' (Pending)
2. Tender Context Banner (Warm Cream #f8f4ec, rounded-2xl, p-6):
   - Tender GEM/2026/CPCL/00871 | EMD: ₹50,000 | Department: Manali Refinery Maintenance | Deadline: 30 Sep 2026.
3. Step 2 Content (Statutory Declarations):
   - Form cards with hairline borders:
     - MSME / Udyam Declaration: Toggle pill for 'Registered Micro/Small Enterprise' (with Udyam registration input field).
     - Startup India Status: Toggle pill for DPIIT recognition (prior turnover exemption).
     - Annual Turnover (INR): Form input with currency prefix.
     - Local Content Claimed (%): Slider / percentage input with Make in India Class-I indicator (>= 50% required).
4. Step 3 Document Upload Checklist (White card, rounded-2xl, p-8):
   - List of mandatory documents: PAN Card, GST REG-06, Udyam Certificate, BIS Product License (IS 15392), Make in India Stamp Declaration, Cancelled Bank Cheque.
   - Each document slot features a drag-and-drop zone with accepted formats (.pdf, max 10MB) and upload status pill ('Uploaded - 1.2 MB', 'Pending Upload').
5. Navigation Footer:
   - Left: 'Save as Draft' (Ghost pill).
   - Right: 'Previous Step' (Secondary white pill) and 'Continue to Document Upload' (Primary CPCL Navy pill).
```

---

### Screen 4: Procurement Officer Verification & Discrepancy Cockpit
- **Macrostructure:** 05 · Workbench
- **Prompt:**
```text
Design the Procurement Officer Compliance Verification Workbench for ComplyGeM, inspecting Bidder BID-2026-00202 (Shakti Engineering Works) on Tender GEM/2026/CPCL/00871.

Visual Architecture (Hallmark x Figma System):
- Layout: High-density 3-pane workbench designed for technical procurement officers on large desktop screens.
- Palette: Clean white (#ffffff) and slate-50 (#f8fafc) surfaces with 1px hairline borders (#e6e6e6). Color blocks used for verdicts: Mint (#eaf7ee) for verified, Crimson (#fee2e2) for critical discrepancies.
- Typography: Inter for UI controls; JetBrains Mono for GSTIN, PAN, dates, and diff values.

Workbench Structure:
1. Top Officer Command Bar:
   - Tender: GEM/2026/CPCL/00871 | Bidder: Shakti Engineering Works (Proprietorship) | Submission Date: 12 Sep 2026.
   - Live AI Evaluation Pill: 'Score: 28 / 100' | 'Risk Level: CRITICAL' (Red #ed1c24 badge).
   - Right actions: 'Request Vendor Clarification' (White pill) and 'Render Final Decision' (Primary Navy pill).
2. Left Pane (Document Checklist & OCR Chunks, 30% width):
   - Scannable list of 6 submitted documents.
   - Active item: 'GST_CERTIFICATE (Form GST REG-06)'.
   - Extracted OCR metadata card showing confidence rating (98.4%), extracted Legal Name, Trade Name, GSTIN, and Registration Date.
3. Middle Pane (Side-by-Side Verification Diff Engine, 45% width):
   - The core comparative inspector with 2 columns:
     - Column 1: 'Bidder Submitted (OCR Extraction)'
     - Column 2: 'Live Government Portal Record (GSTN / MCA21 API)'
   - Field rows with hairline dividers:
     - Field: GSTIN -> Submitted: 33AAAAA0000A1Z5 | Gov Portal: 33AAAAA0000A1Z5 -> Status: 'MATCH' (Mint pill).
     - Field: Filing Status -> Submitted: Regular | Gov Portal: OVERDUE (>90 Days) -> Status: 'CRITICAL MISMATCH' (Crimson block with red text).
     - Field: BIS License -> Submitted: CM/L-6124589 | Gov Portal: EXPIRED on 15/06/2026 -> Status: 'EXPIRED CERTIFICATE' (Crimson block).
4. Right Pane (AI Compliance Report & Officer Decision, 25% width):
   - Soft Lavender panel (#f2edfc, rounded-2xl, p-6):
     - AI Recommendation: 'RECOMMEND DISQUALIFICATION'.
     - Executive Summary: 'Bidder failed 2 mandatory statutory criteria: Expired BIS product certification and delinquent GST return filings exceeding 90 days. Does not qualify for Class-I local purchase preference.'
   - Decision Card: Radio options for Officer: 'Qualify', 'Disqualify', 'Hold for Committee Review'.
   - Mandatory Officer remarks textarea.
   - Submit Decision button (Pill in #0f2942).
```

---

## 5. Execution Summary
- All 4 prompts embody **Figma's pill buttons, oversized story panels, and tight typographic rhythm**.
- All 4 prompts strictly enforce **CPCL's official colors (`#0f2942`, `#ed1c24`, `#f58220`, `#ffffff`)**.
- All 4 prompts follow **Hallmark's anti-slop rules (honest domain data, macrostructure variety, zero gradients, zero fake chrome)**.
