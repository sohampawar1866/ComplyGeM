# 📄 Document Extraction Pipeline (3 JSON Outputs)

An automated Python pipeline that ingests bidder dossier files (`bidder.docx` / `.pdf`), tender specification files (`tender.docx` / `.pdf`), and government statutory PDF certificates to extract, structure, and output **3 distinct JSON files** in a single execution.

---

## 📂 Project Structure

```
d:\OCR\
├── pipeline.py          # Main single-file pipeline script
├── requirements.txt      # Python dependencies list
├── bidder.docx          # Bidder submission document (.docx or .pdf)
├── tender.docx          # Tender specification document (.docx or .pdf)
├── README.md            # Project documentation
├── company_1\           # Sample Bidder Folder 1 (PDF certificates)
├── company_2\           # Sample Bidder Folder 2 (PDF certificates)
└── company_3\           # Sample Bidder Folder 3 (PDF certificates)
```

---

## 🎯 Generated Output JSON Files

When executed on a bidder directory, the pipeline generates **3 separate JSON files** inside that directory:

1. **`bidder.json`** — Comprehensive bidder submission record (converted from `bidder.docx`/`.pdf` or compiled from the PDFs folder).
2. **`tender.json`** — Structured tender criteria and section text (converted from `tender.docx`/`.pdf`).
3. **`company_documents.json`** — Filtered dataset containing **only government statutory certificates** (GST, PAN, Udyam, EPFO, ESIC, MCA, ITR, Debarment) with extracted key-value fields.

---

## 🚀 Setup & Installation

### 1. Prerequisites
- Python 3.8+
- Tesseract OCR engine installed on Windows:
  - Standard location: `C:\Program Files\Tesseract-OCR\tesseract.exe` or `C:\Users\<User>\AppData\Local\Programs\Tesseract-OCR\tesseract.exe`

### 2. Install Python Dependencies
```bash
pip install -r requirements.txt
```

---

## 💻 Usage

Run the pipeline by pointing it to any bidder directory:

```bash
# Process company_1
python pipeline.py --folder "company_1"

# Process company_2
python pipeline.py --folder "company_2"

# Process company_3
python pipeline.py --folder "company_3"
```

### Optional Command Line Arguments:
- `--folder`: Path to folder containing bidder PDF certificates (Default: `sample_bidder_company`).
- `--tender-file`: Path to custom tender file (`.docx` or `.pdf`).
- `--bidder-file`: Path to custom bidder file (`.docx` or `.pdf`).
- `--tesseract`: Custom path to Tesseract executable if not auto-detected.

---

## 📦 Sharing with Others

To share this project with another team member so they can run it on their computer:

1. **Share these code files**:
   - `pipeline.py`
   - `requirements.txt`
   - `README.md`
2. **Share your data files**:
   - `tender.docx` / `bidder.docx`
   - Target bidder PDF folder (e.g. `company_1`)
