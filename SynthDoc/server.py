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
import time
import secrets
import hmac
import hashlib
import threading
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, unquote, parse_qs

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_DIR = os.path.join(BASE_DIR, "output")
WEB_DIR = os.path.join(BASE_DIR, "web")

def load_env_file():
    """Loads environment variables from .env if present."""
    env_path = os.path.join(BASE_DIR, ".env")
    if os.path.exists(env_path):
        try:
            with open(env_path, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith("#") and "=" in line:
                        k, v = line.split("=", 1)
                        k = k.strip()
                        v = v.strip().strip("'\"")
                        os.environ.setdefault(k, v)
        except Exception:
            pass

load_env_file()
VALID_PASSKEY = os.environ.get("SYNTHDOC_PASSKEY", "TeamForSIH2026")
VALID_PASSKEY_HASH = hashlib.sha256(VALID_PASSKEY.encode("utf-8")).digest()

# -----------------------------------------------------------------------------
# Brute-Force Rate Limiter (Locks out IP after 5 failed attempts in 5 mins)
# -----------------------------------------------------------------------------
FAILED_LOGIN_ATTEMPTS = {}
RATE_LIMIT_LOCK = threading.Lock()

def check_login_rate_limit(ip):
    now = time.time()
    with RATE_LIMIT_LOCK:
        attempts = FAILED_LOGIN_ATTEMPTS.get(ip, [])
        attempts = [t for t in attempts if now - t < 300]
        FAILED_LOGIN_ATTEMPTS[ip] = attempts
        if len(attempts) >= 5:
            remaining = int(300 - (now - attempts[0]))
            return False, max(1, remaining)
        return True, 0

def record_failed_login(ip):
    now = time.time()
    with RATE_LIMIT_LOCK:
        attempts = FAILED_LOGIN_ATTEMPTS.get(ip, [])
        attempts.append(now)
        FAILED_LOGIN_ATTEMPTS[ip] = attempts

def reset_login_rate_limit(ip):
    with RATE_LIMIT_LOCK:
        if ip in FAILED_LOGIN_ATTEMPTS:
            del FAILED_LOGIN_ATTEMPTS[ip]

# -----------------------------------------------------------------------------
# Cryptographically Secure Session Tokens (Opaque 64-char Hex)
# -----------------------------------------------------------------------------
ACTIVE_SESSIONS = {}
SESSION_LOCK = threading.Lock()

def create_session(member_name, ip):
    token = secrets.token_hex(32)
    now = time.time()
    with SESSION_LOCK:
        ACTIVE_SESSIONS[token] = {
            "token": token,
            "member_name": member_name or "Team Member",
            "ip": ip,
            "created_at": now,
            "last_active": now
        }
    return token

def validate_session(token):
    if not token:
        return None
    now = time.time()
    with SESSION_LOCK:
        sess = ACTIVE_SESSIONS.get(token)
        if sess:
            if now - sess["created_at"] < 30 * 86400: # 30 days
                sess["last_active"] = now
                return sess
            else:
                del ACTIVE_SESSIONS[token]
    return None

def destroy_session(token):
    with SESSION_LOCK:
        if token in ACTIVE_SESSIONS:
            del ACTIVE_SESSIONS[token]

# -----------------------------------------------------------------------------
# 6-Member Team Presence & Activity Tracker
# -----------------------------------------------------------------------------
TEAM_PRESENCE = {}
PRESENCE_LOCK = threading.Lock()

def track_team_activity(member_name, ip, action=None):
    name = (member_name or "Team Member").strip()
    now = time.time()
    with PRESENCE_LOCK:
        rec = TEAM_PRESENCE.get(name)
        if not rec:
            rec = {
                "name": name,
                "ip": ip,
                "first_seen": now,
                "last_seen": now,
                "action_count": 0,
                "recent_actions": []
            }
            TEAM_PRESENCE[name] = rec
        rec["last_seen"] = now
        rec["ip"] = ip
        if action:
            rec["action_count"] += 1
            rec["recent_actions"].insert(0, {
                "action": action,
                "time": time.strftime("%H:%M:%S", time.localtime(now)),
                "epoch": now
            })
            rec["recent_actions"] = rec["recent_actions"][:12]

# -----------------------------------------------------------------------------
# Resilient Asynchronous Task Engine (Crash-Proof Background Worker)
# -----------------------------------------------------------------------------
BACKGROUND_TASKS = {}
TASK_LOCK = threading.Lock()

def create_background_task(task_id, description, bidder_id=None):
    with TASK_LOCK:
        BACKGROUND_TASKS[task_id] = {
            "task_id": task_id,
            "description": description,
            "bidder_id": bidder_id,
            "status": "running",
            "percent": 0,
            "current_step": "Initializing generator...",
            "current_doc": "",
            "completed_docs": [],
            "total_docs": 11,
            "logs": [f"[{time.strftime('%H:%M:%S')}] Started task: {description}"],
            "error": None,
            "result": None,
            "started_at": time.time(),
            "finished_at": None
        }

def update_task_progress(task_id, percent=None, step=None, current_doc=None, completed_doc=None, log_msg=None):
    with TASK_LOCK:
        t = BACKGROUND_TASKS.get(task_id)
        if not t:
            return
        if percent is not None:
            t["percent"] = max(t["percent"], min(99, percent))
        if step is not None:
            t["current_step"] = step
        if current_doc is not None:
            t["current_doc"] = current_doc
        if completed_doc and completed_doc not in t["completed_docs"]:
            t["completed_docs"].append(completed_doc)
        if log_msg:
            t["logs"].append(f"[{time.strftime('%H:%M:%S')}] {log_msg}")

def complete_background_task(task_id, result=None):
    with TASK_LOCK:
        t = BACKGROUND_TASKS.get(task_id)
        if t:
            t["status"] = "completed"
            t["percent"] = 100
            t["current_step"] = "Generation finished successfully!"
            t["finished_at"] = time.time()
            t["result"] = result
            t["logs"].append(f"[{time.strftime('%H:%M:%S')}] Completed successfully.")

def fail_background_task(task_id, error_msg):
    with TASK_LOCK:
        t = BACKGROUND_TASKS.get(task_id)
        if t:
            t["status"] = "failed"
            t["error"] = error_msg
            t["finished_at"] = time.time()
            t["logs"].append(f"[{time.strftime('%H:%M:%S')}] FAILED: {error_msg}")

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

class SynthDocHandler(BaseHTTPRequestHandler):
    """HTTP Request Handler for GeM SynthDoc Studio with Hardened Passkey & Async Tasks."""
    
    def get_client_ip(self):
        forwarded = self.headers.get("X-Forwarded-For")
        if forwarded:
            return forwarded.split(",")[0].strip()
        return self.client_address[0] if self.client_address else "127.0.0.1"

    def is_authenticated(self):
        """Validates team session via Cookie, Session Header, or timing-safe Passkey comparison."""
        ip = self.get_client_ip()
        
        # 1. Session Token Cookie check
        cookie_header = self.headers.get("Cookie", "")
        for part in cookie_header.split(";"):
            part = part.strip()
            if part.startswith("synthdoc_token="):
                token = part.split("=", 1)[1].strip()
                sess = validate_session(token)
                if sess:
                    track_team_activity(sess["member_name"], ip)
                    return True

        # 2. X-Session-Token or Authorization Bearer header check
        auth_hdr = self.headers.get("X-Session-Token") or self.headers.get("Authorization", "")
        token = auth_hdr.replace("Bearer ", "").strip()
        sess = validate_session(token)
        if sess:
            track_team_activity(sess["member_name"], ip)
            return True

        # 3. Direct Passkey fallback with timing-safe SHA-256 comparison
        raw_passkey = self.headers.get("X-Passkey")
        if not raw_passkey:
            parsed = urlparse(self.path)
            params = parse_qs(parsed.query)
            raw_passkey = params.get("passkey", [""])[0]

        if raw_passkey:
            entered_hash = hashlib.sha256(raw_passkey.encode("utf-8")).digest()
            if hmac.compare_digest(entered_hash, VALID_PASSKEY_HASH):
                member_name = self.headers.get("X-Member-Name", "Team Member")
                track_team_activity(member_name, ip)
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

        # 2c. Background Task Progress Polling
        if path.startswith("/api/tasks/"):
            task_id = path.replace("/api/tasks/", "").strip()
            with TASK_LOCK:
                task = BACKGROUND_TASKS.get(task_id)
                if task:
                    return self.send_json(task)
            return self.send_json({"error": "Task not found"}, 404)

        # 2d. Check for Any Active Running Generation Task
        if path == "/api/task-active":
            with TASK_LOCK:
                for t in reversed(list(BACKGROUND_TASKS.values())):
                    if t["status"] == "running":
                        return self.send_json({"active_task": t})
            return self.send_json({"active_task": None})

        # 2e. 6-Member Team Presence & Activity Log
        if path == "/api/team/presence":
            now = time.time()
            with PRESENCE_LOCK:
                members_list = []
                online_count = 0
                for name, info in sorted(TEAM_PRESENCE.items(), key=lambda x: x[1]["last_seen"], reverse=True):
                    is_online = (now - info["last_seen"]) < 300 # active within 5 minutes
                    if is_online:
                        online_count += 1
                    diff = int(now - info["last_seen"])
                    if diff < 60:
                        rel_time = "Active now"
                    elif diff < 3600:
                        rel_time = f"{diff // 60}m ago"
                    elif diff < 86400:
                        rel_time = f"{diff // 3600}h ago"
                    else:
                        rel_time = f"{diff // 86400}d ago"
                        
                    members_list.append({
                        "name": info["name"],
                        "is_online": is_online,
                        "last_seen_str": rel_time,
                        "action_count": info.get("action_count", 0),
                        "recent_actions": info.get("recent_actions", [])
                    })
            return self.send_json({
                "online_count": online_count,
                "total_members": len(members_list),
                "members": members_list
            })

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
                    if not os.path.exists(file_path) and doc_type == "jpg":
                        base, ext = os.path.splitext(filename)
                        fallback = os.path.join(bidder_folder, sub_dir, f"{base}_page_1{ext}")
                        if os.path.exists(fallback):
                            file_path = fallback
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

        # 0. Passkey Verification with Rate Limiting & Session Tokens
        if path == "/api/verify-passkey":
            ip = self.get_client_ip()
            allowed, time_left = check_login_rate_limit(ip)
            if not allowed:
                return self.send_json({
                    "success": False,
                    "error": f"Security Lockout: Too many failed passkey attempts from this IP. Please wait {time_left} seconds before trying again.",
                    "rate_limited": True,
                    "retry_after": time_left
                }, 429)

            try:
                data = json.loads(raw_body) if raw_body else {}
                passkey = data.get("passkey", "").strip()
                member_name = data.get("member_name", "").strip() or "Team Member"

                entered_hash = hashlib.sha256(passkey.encode("utf-8")).digest()
                if hmac.compare_digest(entered_hash, VALID_PASSKEY_HASH):
                    reset_login_rate_limit(ip)
                    token = create_session(member_name, ip)
                    track_team_activity(member_name, ip, action="Unlocked Studio")

                    self.send_response(200)
                    self.send_header("Content-Type", "application/json; charset=utf-8")
                    self.send_header("Set-Cookie", f"synthdoc_token={token}; Path=/; Max-Age=2592000; SameSite=Lax")
                    self.send_header("Access-Control-Allow-Origin", "*")
                    self.send_header("Access-Control-Allow-Credentials", "true")
                    body = json.dumps({
                        "success": True,
                        "token": token,
                        "member_name": member_name,
                        "message": f"Welcome {member_name}! Studio unlocked."
                    }).encode("utf-8")
                    self.send_header("Content-Length", str(len(body)))
                    self.end_headers()
                    self.wfile.write(body)
                    return
                else:
                    record_failed_login(ip)
                    _, time_left = check_login_rate_limit(ip)
                    return self.send_json({
                        "success": False,
                        "error": "Invalid team passkey. Access denied."
                    }, 401)
            except Exception as e:
                return self.send_json({"error": str(e)}, 400)

        if path == "/api/logout":
            cookie_header = self.headers.get("Cookie", "")
            for part in cookie_header.split(";"):
                part = part.strip()
                if part.startswith("synthdoc_token="):
                    token = part.split("=", 1)[1].strip()
                    destroy_session(token)
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Set-Cookie", "synthdoc_token=; Path=/; Max-Age=0; SameSite=Lax")
            self.send_header("Access-Control-Allow-Origin", "*")
            body = json.dumps({"success": True, "message": "Logged out"}).encode("utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        # 0b. Team Member Identity Update
        if path == "/api/team/identify":
            try:
                data = json.loads(raw_body) if raw_body else {}
                name = data.get("name", "").strip()
                if name:
                    ip = self.get_client_ip()
                    track_team_activity(name, ip, action="Joined Studio Session")
                    # Update session if available
                    cookie_header = self.headers.get("Cookie", "")
                    for part in cookie_header.split(";"):
                        if "synthdoc_token=" in part:
                            token = part.split("=")[1].strip()
                            sess = validate_session(token)
                            if sess:
                                sess["member_name"] = name
                    return self.send_json({"success": True, "member_name": name})
                return self.send_json({"error": "Name required"}, 400)
            except Exception as e:
                return self.send_json({"error": str(e)}, 400)

        # Check authentication for all other POST actions
        if not self.is_authenticated():
            return self.send_json({"error": "Unauthorized. Team passkey required.", "auth_required": True}, 401)

        # 1. Create Bidder via Form Modal (Background Worker)
        if path == "/api/bidder/create":
            try:
                data = json.loads(raw_body)
                normalized = normalize_bidder_dict(data)
                task_id = f"task_{int(time.time())}_{secrets.token_hex(4)}"
                bidder_name = normalized.get("name", "Custom Bidder")
                member_name = self.headers.get("X-Member-Name", "Team Member")
                
                create_background_task(task_id, f"Manual Form: {bidder_name}", bidder_id=normalized.get("bidder_id"))
                track_team_activity(member_name, self.get_client_ip(), action=f"Generating {bidder_name}")

                def worker():
                    def cb(step, doc_key, doc_name, current, total, message, percent):
                        update_task_progress(
                            task_id,
                            percent=percent,
                            step=message,
                            current_doc=doc_name,
                            completed_doc=doc_key if step == "completed_doc" else None,
                            log_msg=message
                        )
                    try:
                        results = import_and_generate_bidders([normalized], OUTPUT_DIR, progress_callback=cb)
                        complete_background_task(task_id, result=results[0])
                        track_team_activity(member_name, self.get_client_ip(), action=f"Generated {normalized['bidder_id']}")
                    except Exception as e:
                        fail_background_task(task_id, str(e))

                thread = threading.Thread(target=worker, daemon=True)
                thread.start()

                return self.send_json({
                    "success": True,
                    "async": True,
                    "task_id": task_id,
                    "bidder_id": normalized["bidder_id"],
                    "message": "Generation started in background on server."
                })
            except Exception as e:
                return self.send_json({"error": f"Failed to initialize bidder generation: {str(e)}"}, 500)

        # 1b. Create Custom Test Case via Fault Injection Studio (Background Worker)
        if path == "/api/bidder/create-test-case":
            try:
                data = json.loads(raw_body)
                fault_keys = data.get("fault_keys", [])
                entity_info = data.get("entity", data)
                task_id = f"task_{int(time.time())}_{secrets.token_hex(4)}"
                bidder_name = entity_info.get("name", "Custom Bidder")
                member_name = self.headers.get("X-Member-Name", "Team Member")
                
                create_background_task(task_id, f"Fault Injection: {bidder_name}", bidder_id=entity_info.get("bidder_id"))
                track_team_activity(member_name, self.get_client_ip(), action=f"Fault Injection: {bidder_name}")

                def worker():
                    def cb(step, doc_key, doc_name, current, total, message, percent):
                        update_task_progress(
                            task_id,
                            percent=percent,
                            step=message,
                            current_doc=doc_name,
                            completed_doc=doc_key if step == "completed_doc" else None,
                            log_msg=message
                        )
                    try:
                        res = create_test_case_bidder(entity_info, fault_keys, OUTPUT_DIR, progress_callback=cb)
                        complete_background_task(task_id, result=res)
                        track_team_activity(member_name, self.get_client_ip(), action=f"Generated {res['bidder_id']}")
                    except Exception as e:
                        fail_background_task(task_id, str(e))

                thread = threading.Thread(target=worker, daemon=True)
                thread.start()

                return self.send_json({
                    "success": True,
                    "async": True,
                    "task_id": task_id,
                    "bidder_id": entity_info.get("bidder_id"),
                    "message": "Generation started in background on server."
                })
            except Exception as e:
                return self.send_json({"error": f"Failed to initialize test case task: {str(e)}"}, 500)

        # 2. Upload CSV Data (Background Worker)
        if path == "/api/bidder/upload-csv":
            try:
                csv_text = raw_body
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
                    
                task_id = f"task_{int(time.time())}_{secrets.token_hex(4)}"
                member_name = self.headers.get("X-Member-Name", "Team Member")
                create_background_task(task_id, f"Batch CSV Import ({len(bidders)} bidders)")
                track_team_activity(member_name, self.get_client_ip(), action=f"CSV Import ({len(bidders)} bidders)")

                def worker():
                    def cb(step, doc_key, doc_name, current, total, message, percent):
                        update_task_progress(
                            task_id,
                            percent=percent,
                            step=message,
                            current_doc=doc_name,
                            completed_doc=doc_key if step == "completed_doc" else None,
                            log_msg=message
                        )
                    try:
                        results = import_and_generate_bidders(bidders, OUTPUT_DIR, progress_callback=cb)
                        complete_background_task(task_id, result=results)
                        track_team_activity(member_name, self.get_client_ip(), action=f"Imported {len(results)} bidders")
                    except Exception as e:
                        fail_background_task(task_id, str(e))

                thread = threading.Thread(target=worker, daemon=True)
                thread.start()

                return self.send_json({
                    "success": True,
                    "async": True,
                    "task_id": task_id,
                    "count": len(bidders),
                    "message": f"Batch generation for {len(bidders)} bidders started in background."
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
