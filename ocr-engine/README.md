# 📄 Document Extraction Engine (`ocr-engine/`)

An automated Python pipeline that ingests bidder PDF certificate dossiers, tender specification documents (`.docx`, `.pdf`, `.json`), and extracts, structures, and outputs standardized compliance JSON artifacts.

---

## 📂 Subsystem Structure

```text
ocr-engine/
├── pipeline.py                 # Main unified extraction pipeline
├── requirements.txt            # Python dependencies (PyMuPDF, Pillow, pytesseract)
├── company_1/ ... company_3/   # Benchmark test dossiers (statutory PDF certificates)
│   ├── bank_cheque.pdf
│   ├── bis_license.pdf
│   ├── epfo_form.pdf
│   ├── esic_certificate.pdf
│   ├── gst_certificate.pdf
│   ├── itr_acknowledgement.pdf
│   ├── mca_certificate.pdf
│   ├── mii_declaration.pdf
│   ├── oem_authorization.pdf
│   ├── pan_card.pdf
│   └── udyam_certificate.pdf
└── outputs/                    # Output directory for extracted structured JSONs
    └── company_1/
        ├── tender.json
        ├── bidder_documents.json
        ├── verification.json
        └── selected_presets.json
```

---

## 🎯 The 4 Standardized Output Contracts

When executed on a bidder certificate dossier, the pipeline produces the 4 authoritative JSON contracts consumed by the `ai-engine`:

1. **`tender.json`**: Standardized tender criteria, estimated procurement values, and section texts.
2. **`bidder_documents.json`**: Authoritative bidder submission records containing extracted key-values and text chunks for 11 statutory document types.
3. **`verification.json`**: Synthetic Government API responses (GSTN, PAN, EPFO, ESIC, Udyam MSME).
4. **`selected_presets.json`**: Inferred statutory presets (`LEG_GST`, `LEG_PAN`, `LEG_EPFO`, `LEG_ESIC`, `LEG_MCA21`, `LEG_UDYAM`, `LEG_ITR`).

---

## 🚀 Execution

### Using the Platform Script Runner (Recommended)

From the project root:

```bash
# Process company_1 (default)
bash scripts/run-ocr.sh --folder company_1

# Process company_2
bash scripts/run-ocr.sh --folder company_2

# Process company_3
bash scripts/run-ocr.sh --folder company_3
```

### Direct Python Execution

```bash
# Using the verified virtual environment
../ai-engine/venv_mac/bin/python pipeline.py --folder company_1
```

---

## ⚙️ CLI Options & Flags

| Flag | Description | Default |
|---|---|---|
| `--folder` | Folder containing bidder PDF certificates | `company_1` |
| `--tender-file` | Path to custom tender file (`.docx`, `.pdf`, or `.json`) | Built-in tender template |
| `--mock-mode` | Government mock registry mode (`match`, `altered`, `discrepancy`) | `altered` |
| `--tesseract` | Explicit path to Tesseract binary | Auto-detected (`/opt/homebrew/bin/tesseract`) |
