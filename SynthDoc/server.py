#!/usr/bin/env python3
"""
GeM SynthDoc Studio - Supplementary Input Document & Test Oracle Server
------------------------------------------------------------------------
Zero-dependency HTTP server allowing the engineering team to:
- Preview high-fidelity statutory documents (PDF & 200 DPI JPG scans)
- Inspect ground-truth test oracles & machine-readable JSON feeds
- Inject custom flaws via Fault Injection Studio
- Dynamically import bidders via Web Form or Batch CSV
- Download master & individual bidder test packages
"""

import os
import sys
import json
import mimetypes
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, unquote

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_DIR = os.path.join(BASE_DIR, "output")
WEB_DIR = os.path.join(BASE_DIR, "web")

sys.path.insert(0, BASE_DIR)
from config.personas import BIDDERS, DEFAULT_TENDERS
from core.importer import (
    get_sample_csv_text,
    parse_csv_bidders,
    normalize_bidder_dict,
    import_and_generate_bidders,
    create_test_case_bidder
)
from core.fault_injector import DEFECT_CATALOG, FAULT_PRESETS

VALID_PASSKEY = "TeamForSIH2026"

class SynthDocHandler(BaseHTTPRequestHandler):
    """HTTP Request Handler for GeM SynthDoc Studio with Passkey Protection."""
    
    def is_authenticated(self):
        """Validates team passkey from Cookie, X-Passkey header, Authorization header, or URL query."""
        cookie_header = self.headers.get("Cookie", "")
        if f"synthdoc_auth={VALID_PASSKEY}" in cookie_header:
            return True
        if self.headers.get("X-Passkey") == VALID_PASSKEY:
            return True
        auth_header = self.headers.get("Authorization", "")
        if auth_header in [f"Bearer {VALID_PASSKEY}", VALID_PASSKEY]:
            return True
        parsed = urlparse(self.path)
        from urllib.parse import parse_qs
        params = parse_qs(parsed.query)
        if params.get("passkey", [""])[0] == VALID_PASSKEY:
            return True
        return False

    def send_json(self, data, status=200, headers=None):
        body = json.dumps(data, indent=2, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, HEAD")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Passkey, Authorization, ngrok-skip-browser-warning")
        if headers:
            for k, v in headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def send_file_response(self, file_path, as_attachment=False, download_name=None):
        if not os.path.exists(file_path):
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b"404 Not Found")
            return
            
        mime_type, _ = mimetypes.guess_type(file_path)
        if not mime_type:
            mime_type = "application/octet-stream"
            
        file_size = os.path.getsize(file_path)
        self.send_response(200)
        self.send_header("Content-Type", mime_type)
        self.send_header("Content-Length", str(file_size))
        self.send_header("Access-Control-Allow-Origin", "*")
        if as_attachment:
            filename = download_name or os.path.basename(file_path)
            self.send_header("Content-Disposition", f'attachment; filename="{filename}"')
        self.end_headers()
        
        with open(file_path, "rb") as f:
            while chunk := f.read(65536):
                self.wfile.write(chunk)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, HEAD")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Passkey, Authorization, ngrok-skip-browser-warning")
        self.end_headers()

    def do_HEAD(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        
        # 1. Root dashboard UI (Publicly accessible so lock screen can render)
        if path in ["/", "/index.html"]:
            index_path = os.path.join(WEB_DIR, "index.html")
            return self.send_file_response(index_path)

        # 1b. Check authentication status
        if path == "/api/auth-status":
            return self.send_json({"authenticated": self.is_authenticated()})

        # Protected endpoints require valid team passkey
        if not self.is_authenticated():
            return self.send_json({"error": "Unauthorized. Team passkey required.", "auth_required": True}, 401)
            
        # 2. Download Sample CSV
        if path in ["/download/sample-csv", "/api/sample-csv"]:
            sample_bytes = get_sample_csv_text().encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/csv; charset=utf-8")
            self.send_header("Content-Disposition", 'attachment; filename="sample_bidders_template.csv"')
            self.send_header("Content-Length", str(len(sample_bytes)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(sample_bytes)
            return

        # 2b. Fault Presets & Defect Catalog API
        if path == "/api/fault-presets":
            return self.send_json({"presets": FAULT_PRESETS, "defects": DEFECT_CATALOG})

        # 3. List all bidders API (Dynamic + Built-in)
        if path == "/api/bidders":
            all_bidders_map = {}
            for b in BIDDERS:
                all_bidders_map[b["bidder_id"]] = {
                    "bidder_id": b["bidder_id"],
                    "name": b["name"],
                    "constitution": b.get("constitution", "Private Limited Company"),
                    "profile_summary": b.get("profile_summary", ""),
                    "expected_risk": b.get("expected_risk", "LOW"),
                    "expected_score": b.get("expected_score", 100),
                    "udyam_no": b.get("udyam_no", ""),
                    "pan": b.get("pan", ""),
                    "gstin": b.get("gstin", "")
                }
            
            # Scan output directory for any dynamically created custom bidders
            if os.path.exists(OUTPUT_DIR):
                for item in sorted(os.listdir(OUTPUT_DIR)):
                    folder_path = os.path.join(OUTPUT_DIR, item)
                    if os.path.isdir(folder_path) and "_" in item:
                        bidder_id = item.split("_")[0]
                        gt_file = os.path.join(folder_path, "ground_truth.json")
                        eval_file = os.path.join(folder_path, "compliance_evaluation.json")
                        if os.path.exists(gt_file) and os.path.exists(eval_file):
                            try:
                                with open(gt_file, "r", encoding="utf-8") as f:
                                    gt = json.load(f)
                                with open(eval_file, "r", encoding="utf-8") as f:
                                    ev = json.load(f)
                                all_bidders_map[bidder_id] = {
                                    "bidder_id": bidder_id,
                                    "name": gt.get("name", item),
                                    "constitution": gt.get("constitution", "Private Limited Company"),
                                    "profile_summary": gt.get("profile_summary", ""),
                                    "expected_risk": ev.get("risk_level", "LOW"),
                                    "expected_score": ev.get("compliance_score", 100),
                                    "udyam_no": gt.get("udyam_no", ""),
                                    "pan": gt.get("pan", ""),
                                    "gstin": gt.get("gstin", "")
                                }
                            except Exception:
                                pass
            return self.send_json(list(all_bidders_map.values()))
            
        # 4. Specific bidder details API
        if path.startswith("/api/bidder/"):
            bidder_id = path.split("/")[-1]
            bidder_folder = None
            if os.path.exists(OUTPUT_DIR):
                for item in os.listdir(OUTPUT_DIR):
                    if item.startswith(bidder_id) and os.path.isdir(os.path.join(OUTPUT_DIR, item)):
                        bidder_folder = os.path.join(OUTPUT_DIR, item)
                        break
                        
            if not bidder_folder:
                return self.send_json({"error": "Bidder not found in output directory"}, 404)
                
            def load_json(fname):
                p = os.path.join(bidder_folder, fname)
                if os.path.exists(p):
                    with open(p, "r", encoding="utf-8") as f:
                        return json.load(f)
                return {}
                
            resp_data = {
                "bidder_id": bidder_id,
                "ocr": load_json("raw_ocr_extracted.json"),
                "tender": load_json("tender_data.json"),
                "portal": load_json("portal_api_responses.json"),
                "evaluation": load_json("compliance_evaluation.json"),
                "ground_truth": load_json("ground_truth.json"),
                "test_oracle": load_json("ground_truth_test_oracle.json")
            }
            return self.send_json(resp_data)
            
        # 5. View Document PDF / JPG
        if path.startswith("/file/"):
            parts = path.split("/")[2:] # [<bidder_id>, <pdf|jpg>, <filename>]
            if len(parts) >= 3:
                bidder_id, doc_type, filename = parts[0], parts[1], parts[2]
                bidder_folder = None
                if os.path.exists(OUTPUT_DIR):
                    for item in os.listdir(OUTPUT_DIR):
                        if item.startswith(bidder_id) and os.path.isdir(os.path.join(OUTPUT_DIR, item)):
                            bidder_folder = os.path.join(OUTPUT_DIR, item)
                            break
                            
                if bidder_folder:
                    sub_dir = "documents_pdf" if doc_type == "pdf" else "documents_jpg"
                    file_path = os.path.join(bidder_folder, sub_dir, filename)
                    return self.send_file_response(file_path)
            return self.send_json({"error": "File not found"}, 404)
            
        # 6. Download Bidder Zip or Test Oracle
        if path.startswith("/download/"):
            if path.endswith("/test-oracle"):
                bidder_id = path.split("/")[2]
                bidder_folder = None
                if os.path.exists(OUTPUT_DIR):
                    for item in os.listdir(OUTPUT_DIR):
                        if item.startswith(bidder_id) and os.path.isdir(os.path.join(OUTPUT_DIR, item)):
                            bidder_folder = os.path.join(OUTPUT_DIR, item)
                            break
                if bidder_folder:
                    p = os.path.join(bidder_folder, "ground_truth_test_oracle.json")
                    if os.path.exists(p):
                        return self.send_file_response(p, as_attachment=True, download_name=f"{bidder_id}_ground_truth_test_oracle.json")
                return self.send_json({"error": "Test oracle JSON not found"}, 404)

            bidder_id = path.split("/")[-1]
            if bidder_id in ["master", "all", "GeM_SynthDoc_Studio_All_Test_Packs"]:
                zip_path = os.path.join(OUTPUT_DIR, "GeM_SynthDoc_Studio_All_Test_Packs.zip")
                if not os.path.exists(zip_path):
                    zip_path = os.path.join(OUTPUT_DIR, "ComplyGeM_All_Demo_Bidders_Pack.zip")
                return self.send_file_response(zip_path, as_attachment=True, download_name="GeM_SynthDoc_Studio_All_Test_Packs.zip")
            else:
                if os.path.exists(OUTPUT_DIR):
                    for item in os.listdir(OUTPUT_DIR):
                        if item.startswith(bidder_id) and item.endswith(".zip"):
                            zip_path = os.path.join(OUTPUT_DIR, item)
                            return self.send_file_response(zip_path, as_attachment=True, download_name=item)
            return self.send_json({"error": "ZIP package not found"}, 404)
            
        self.send_response(404)
        self.end_headers()
        self.wfile.write(b"404 Not Found")

    def do_POST(self):
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        content_len = int(self.headers.get("Content-Length", 0))
        raw_body = self.rfile.read(content_len).decode("utf-8", errors="ignore")

        # 0. Passkey Verification & Session Handling
        if path == "/api/verify-passkey":
            try:
                data = json.loads(raw_body) if raw_body else {}
                passkey = data.get("passkey", "").strip()
                if passkey == VALID_PASSKEY:
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json; charset=utf-8")
                    self.send_header("Set-Cookie", f"synthdoc_auth={VALID_PASSKEY}; Path=/; Max-Age=2592000; SameSite=Lax")
                    self.send_header("Access-Control-Allow-Origin", "*")
                    self.send_header("Access-Control-Allow-Credentials", "true")
                    body = json.dumps({"success": True, "message": "Authenticated successfully"}).encode("utf-8")
                    self.send_header("Content-Length", str(len(body)))
                    self.end_headers()
                    self.wfile.write(body)
                    return
                else:
                    return self.send_json({"success": False, "error": "Invalid team passkey"}, 401)
            except Exception as e:
                return self.send_json({"error": str(e)}, 400)

        if path == "/api/logout":
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Set-Cookie", "synthdoc_auth=; Path=/; Max-Age=0; SameSite=Lax")
            self.send_header("Access-Control-Allow-Origin", "*")
            body = json.dumps({"success": True, "message": "Logged out"}).encode("utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        # Check authentication for all other POST actions
        if not self.is_authenticated():
            return self.send_json({"error": "Unauthorized. Team passkey required.", "auth_required": True}, 401)

        # 1. Create Bidder via Form Modal
        if path == "/api/bidder/create":
            try:
                data = json.loads(raw_body)
                normalized = normalize_bidder_dict(data)
                results = import_and_generate_bidders([normalized], OUTPUT_DIR)
                return self.send_json({
                    "success": True,
                    "message": f"Bidder {normalized['bidder_id']} generated successfully!",
                    "bidder": results[0]
                })
            except Exception as e:
                return self.send_json({"error": f"Failed to generate bidder: {str(e)}"}, 500)

        # 1b. Create Custom Test Case via Fault Injection Studio
        if path == "/api/bidder/create-test-case":
            try:
                data = json.loads(raw_body)
                fault_keys = data.get("fault_keys", [])
                entity_info = data.get("entity", data)
                res = create_test_case_bidder(entity_info, fault_keys, OUTPUT_DIR)
                return self.send_json({
                    "success": True,
                    "message": f"Test Case {res['bidder_id']} generated with {len(res.get('planted_defects', []))} planted flaws!",
                    "bidder": res
                })
            except Exception as e:
                return self.send_json({"error": f"Failed to create test case: {str(e)}"}, 500)

        # 2. Upload CSV Data (File or pasted raw CSV)
        if path == "/api/bidder/upload-csv":
            try:
                csv_text = raw_body
                # Check if wrapped in JSON { "csv_text": "..." }
                if raw_body.strip().startswith("{"):
                    try:
                        obj = json.loads(raw_body)
                        if "csv_text" in obj:
                            csv_text = obj["csv_text"]
                    except Exception:
                        pass
                        
                bidders = parse_csv_bidders(csv_text)
                if not bidders:
                    return self.send_json({
                        "error": "No valid bidder rows found in CSV. Please verify column headers against the sample CSV."
                    }, 400)
                    
                results = import_and_generate_bidders(bidders, OUTPUT_DIR)
                return self.send_json({
                    "success": True,
                    "message": f"Successfully imported and generated {len(results)} bidder packages!",
                    "count": len(results),
                    "bidders": results
                })
            except Exception as e:
                return self.send_json({"error": f"CSV import error: {str(e)}"}, 500)

        self.send_response(404)
        self.end_headers()
        self.wfile.write(b"404 Not Found")

# Backward compatibility alias
ComplyGeMHandler = SynthDocHandler

def run(port=8765):
    server = ThreadingHTTPServer(("0.0.0.0", port), SynthDocHandler)
    server.daemon_threads = True
    print(f"============================================================")
    print(f"[START] GeM SynthDoc Studio Server Running at http://localhost:{port}")
    print(f"============================================================")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")
        server.server_close()

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    run(port)
