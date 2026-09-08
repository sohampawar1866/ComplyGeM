# GeM SynthDoc Studio — Supplementary Input Document & Test Oracle Suite

[![SIH 2026](https://img.shields.io/badge/SIH-2026-orange.svg)](https://github.com/sohampawar1866)
[![Python](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://python.org)
[![License](https://img.shields.io/badge/Data-Synthetic%20%2F%20Demo%20Only-green.svg)]()

Supplementary synthetic document generator and ground-truth verification benchmark engine built for **Smart India Hackathon 2026 (Problem Statement 26100: Chennai Petroleum Corporation Limited / Ministry of Petroleum & Natural Gas)**.

---

## Core Purpose

This software is a **supplementary test data & ground-truth oracle studio** built to support the primary AI verification system:
1. **Safety & Compliance**: Public LLMs refuse to generate realistic Indian statutory documents (PAN, GSTIN, Udyam, etc.) due to safety policies.
2. **Deterministic Entity Consistency**: Generates complete bundles where legal names, signatory names, addresses, PAN, and GSTIN align deterministically across all documents.
3. **Dual Formats**: Generates both vector PDFs and 200 DPI realistic scan images alongside structured machine-readable JSON feeds (`raw_ocr_extracted.json`, `tender_data.json`, `portal_api_responses.json`).
4. **Automated Testing Benchmark**: Embeds a machine-readable Ground Truth Test Oracle (`ground_truth_test_oracle.json`) in every bidder package with planted statutory flaws (omissions, expirations, mismatches, debarment) to benchmark automated verification pipelines.

---

## 11 Statutory Documents Generated Per Bidder

Each test package contains vector PDFs and high-fidelity 200 DPI scans:

| Document | Statutory Format / Authority | Output File |
|---|---|---|
| **PAN Card** | Income Tax Department (Govt of India, QR, Photo, Signature) | `pan_card.pdf` / `pan_card.jpg` |
| **GST Registration Certificate** | Form GST REG-06 under Rule 10(1) (3 Pages) | `gst_certificate.pdf` / `gst_certificate.jpg` |
| **Udyam MSME Certificate** | Ministry of MSME 2-Page Layout with NIC Classification | `udyam_certificate.pdf` / `udyam_certificate_page_1.jpg`, `page_2.jpg` |
| **BIS Product License** | Bureau of Indian Standards CM/L endorsement | `bis_license.pdf` / `bis_license.jpg` |
| **ESIC Identity Certificate** | Employees' State Insurance Corp Temporary Identity (TIC) | `esic_certificate.pdf` / `esic_certificate.jpg` |
| **EPFO Statement** | Employees' Provident Fund Organisation Form-19 (UAN) | `epfo_form.pdf` / `epfo_form.jpg` |
| **Cancelled Bank Cheque** | CTS-2010 Cheque with IFSC, MICR, CANCELLED stamp, and Mandate | `bank_cheque.pdf` / `bank_cheque.jpg` |
| **ITR-V Acknowledgement** | Income Tax Return e-Filing Acknowledgement with Barcode | `itr_acknowledgement.pdf` / `itr_acknowledgement.jpg` |
| **Make in India Declaration** | ₹100 Non-Judicial Stamp Paper with Local Content Table & Notary Seal | `mii_declaration.pdf` / `mii_declaration.jpg` |
| **OEM Manufacturer Authorization** | Manufacturer Authorization Form (MAF) on Official Letterhead | `oem_authorization.pdf` / `oem_authorization.jpg` |
| **MCA21 Incorporation** | Certificate of Incorporation issued by Registrar of Companies | `mca_certificate.pdf` / `mca_certificate.jpg` |

---

## Pre-Configured Benchmark Personas

The suite provides 5 deterministic baseline bidder personas defined in `config/personas.py`:

| Bidder ID | Legal Entity Name | Scenario & Ground Truth Assertion | Expected Score | Risk Level |
|---|---|---|:---:|:---:|
| `BID-2026-00101` | Nagpur Precision Traders Pvt Ltd | Fully Compliant Micro MSME (Baseline clean case, all portal cross-checks match) | 100 / 100 | LOW |
| `BID-2026-00202` | Shakti Engineering Works | Regulatory Failures (Expired BIS license, overdue GST return filings >90 days) | 28 / 100 | CRITICAL |
| `BID-2026-00303` | Vidarbha Startup Innovations LLP | DPIIT Startup India Case (Eligible for prior turnover / experience exemptions) | 71 / 100 | MEDIUM |
| `BID-2026-00505` | Apex Petro-Industrial Supplies Pvt Ltd | CPCL Class-I Make in India Champion (82% local content, valid certifications) | 100 / 100 | LOW |
| `BID-2026-04532` | Central India Metal Fabricators Pvt Ltd | Cross-Document Mismatch & Debarment (PAN vs GST name discrepancy, 24m ban) | 28 / 100 | CRITICAL |

### On-Demand Fault Injection Studio & Custom Personas
In addition to baseline personas, custom personas and injected fault bundles (e.g. `TC-FAULT-007` or user-defined cases) can be generated on the fly via `core/fault_injector.py` and the Web UI. Users can plant defects across:
- **Document Omissions:** Missing mandatory BIS license, OEM Authorization, Make in India certificate, etc.
- **Statutory Expirations:** Expired BIS certificates, delinquent GST returns (>90 days overdue).
- **Cross-Document Discrepancies:** Name spelling mismatches between PAN and GST REG-06, PAN-in-GSTIN mismatches.
- **Regulatory Debarment:** Blacklisting flags in CPSE/MoPNG vigilance registries.

### Customizable Owner / Signatory Names
The studio supports custom signatory names in both the test case generation modal and bidder modal. This ensures documents and signature blocks can be customized dynamically while maintaining cross-document entity consistency.

---

## Standard JSON Feeds & Test Oracles

Every bidder directory provides structured feeds:

1. **`ground_truth_test_oracle.json`**: Complete ground truth manifest detailing all deliberately planted defects, expected error codes, score deductions, and physical document omission lists for automated unit test assertions.
2. **`raw_ocr_extracted.json`**: Simulated high-confidence OCR output for every document page.
3. **`tender_data.json`**: Operator-based evaluation criteria for Tender GEM/2026/CPCL/00871.
4. **`portal_api_responses.json`**: Direct external government gateway responses (GSTN, UDYAM, BIS, EPFO, ESIC, ITD, MCA21, Vigilance).
5. **`compliance_evaluation.json`**: Statutory evaluation against the 14 mandatory checkpoints.
6. **`ai_recommendation.json`**: Decision support output (`RECOMMEND_QUALIFICATION`, `REQUIRES_MANUAL_SCRUTINY`, `RECOMMEND_DISQUALIFICATION`).

---

## Getting Started

### 1. Requirements
- Python 3.10+
- Dependencies: `reportlab`, `pymupdf` (`fitz`), `pillow`

```bash
pip install -r requirements.txt
```

### 2. Generate All Test Packages
```bash
python3 generate.py --all
```
This generates all test packages in `./output/`, renders all PDFs and 200 DPI JPG scans, builds the JSON datasets, and creates ZIP archives.

To inspect available personas:
```bash
python3 generate.py --list
```

### 3. Launch Web Dashboard & Inspector
```bash
python3 server.py 8080
```
Open **http://localhost:8080** to inspect documents, test oracles, configure custom signatory names, and use the Fault Injection Studio.

---

## Synthetic Data Notice
All documents generated are synthetic and intended strictly for hackathon testing and AI verification pipeline evaluation. Entity names, registration numbers, and addresses are synthetically generated test data.
