/**
 * pythonBridge.service.js
 * 
 * ComplyGeM Python Service Bridge Client (Node.js)
 * Connects Express backend with Python OCR and LangGraph AI services.
 * 
 * Dual-Mode Execution Strategy:
 * 1. Primary: High-speed HTTP calls to FastAPI Bridge Server on Port 8001 (http://127.0.0.1:8001)
 * 2. Fallback: Direct CLI subprocess execution using ai-engine/venv_mac/bin/python ai-engine/bridge_cli.py
 */

import http from "http";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "../../../");

const BRIDGE_HOST = process.env.PYTHON_BRIDGE_HOST || "127.0.0.1";
const BRIDGE_PORT = parseInt(process.env.PYTHON_BRIDGE_PORT || "8001", 10);
const BRIDGE_BASE_URL = `http://${BRIDGE_HOST}:${BRIDGE_PORT}`;

// Resolve Python Virtualenv binary
function getPythonExecutable() {
    const candidates = [
        path.join(PROJECT_ROOT, "venv/bin/python"),
        path.join(PROJECT_ROOT, "venv/Scripts/python.exe"),
        path.join(PROJECT_ROOT, "venv/Scripts/python"),
        path.join(PROJECT_ROOT, ".venv/bin/python"),
        path.join(PROJECT_ROOT, ".venv/Scripts/python.exe"),
        path.join(PROJECT_ROOT, ".venv/Scripts/python"),
        path.join(PROJECT_ROOT, "ai-engine/venv_mac/bin/python"),
        path.join(PROJECT_ROOT, "ai-engine/venv/bin/python"),
        path.join(PROJECT_ROOT, "ai-engine/venv/Scripts/python.exe"),
    ];
    for (const c of candidates) {
        if (fs.existsSync(c)) return c;
    }
    return process.platform === "win32" ? "python" : "python3";
}

const PYTHON_BIN = getPythonExecutable();
const BRIDGE_CLI_PATH = path.join(PROJECT_ROOT, "ai-engine/bridge_cli.py");

/**
 * Check if the FastAPI bridge daemon is running and responsive.
 * @param {number} timeoutMs
 * @returns {Promise<boolean>}
 */
export async function isBridgeAlive(timeoutMs = 600) {
    return new Promise((resolve) => {
        const req = http.get(
            {
                host: BRIDGE_HOST,
                port: BRIDGE_PORT,
                path: "/health",
                timeout: timeoutMs,
                agent: false,
            },
            (res) => {
                resolve(res.statusCode === 200);
            }
        );
        req.on("error", () => resolve(false));
        req.on("timeout", () => {
            req.destroy();
            resolve(false);
        });
    });
}

/**
 * Perform an HTTP POST request to the Python bridge service.
 */
function httpPostJson(urlPath, data, timeoutMs = 60000) {
    return new Promise((resolve, reject) => {
        const payload = JSON.stringify(data);
        const req = http.request(
            {
                host: BRIDGE_HOST,
                port: BRIDGE_PORT,
                path: urlPath,
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Content-Length": Buffer.byteLength(payload),
                },
                timeout: timeoutMs,
                agent: false,
            },
            (res) => {
                let responseData = "";
                res.setEncoding("utf8");
                res.on("data", (chunk) => {
                    responseData += chunk;
                });
                res.on("end", () => {
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        try {
                            resolve(JSON.parse(responseData));
                        } catch (err) {
                            reject(new Error(`Failed to parse bridge JSON response: ${err.message}`));
                        }
                    } else {
                        reject(new Error(`Bridge returned HTTP ${res.statusCode}: ${responseData}`));
                    }
                });
            }
        );

        req.on("error", (err) => reject(err));
        req.on("timeout", () => {
            req.destroy();
            reject(new Error(`Bridge HTTP request timed out after ${timeoutMs}ms`));
        });

        req.write(payload);
        req.end();
    });
}

/**
 * Perform an HTTP GET request to the Python bridge service.
 */
function httpGetJson(urlPath, timeoutMs = 10000) {
    return new Promise((resolve, reject) => {
        const req = http.get(
            {
                host: BRIDGE_HOST,
                port: BRIDGE_PORT,
                path: urlPath,
                timeout: timeoutMs,
                agent: false,
            },
            (res) => {
                let responseData = "";
                res.setEncoding("utf8");
                res.on("data", (chunk) => {
                    responseData += chunk;
                });
                res.on("end", () => {
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        try {
                            resolve(JSON.parse(responseData));
                        } catch (err) {
                            reject(new Error(`Failed to parse bridge JSON response: ${err.message}`));
                        }
                    } else {
                        reject(new Error(`Bridge returned HTTP ${res.statusCode}: ${responseData}`));
                    }
                });
            }
        );

        req.on("error", (err) => reject(err));
        req.on("timeout", () => {
            req.destroy();
            reject(new Error(`Bridge HTTP GET request timed out after ${timeoutMs}ms`));
        });
    });
}

/**
 * Parse delimited JSON from subprocess stdout.
 */
function extractDelimitedJson(rawOutput) {
    const startMarker = "###COMPLYGEM_JSON_START###";
    const endMarker = "###COMPLYGEM_JSON_END###";

    const startIndex = rawOutput.indexOf(startMarker);
    const endIndex = rawOutput.indexOf(endMarker);

    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
        const jsonBlock = rawOutput.substring(startIndex + startMarker.length, endIndex).trim();
        return JSON.parse(jsonBlock);
    }

    // Fallback: try parsing entire string or find first '{'
    const firstBrace = rawOutput.indexOf("{");
    const lastBrace = rawOutput.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        return JSON.parse(rawOutput.substring(firstBrace, lastBrace + 1));
    }

    throw new Error("No valid JSON payload found in Python subprocess output");
}

/**
 * Execute Python bridge via CLI subprocess (fallback mode).
 */
function executeSubprocess(args, stdinInput = null, timeoutMs = 120000) {
    return new Promise((resolve, reject) => {
        const child = spawn(PYTHON_BIN, [BRIDGE_CLI_PATH, ...args], {
            cwd: PROJECT_ROOT,
            env: { ...process.env, PYTHONUNBUFFERED: "1" },
            stdio: ["pipe", "pipe", "pipe"],
        });

        let stdoutData = "";
        let stderrData = "";

        child.stdout.setEncoding("utf8");
        child.stderr.setEncoding("utf8");

        child.stdout.on("data", (chunk) => {
            stdoutData += chunk;
        });

        child.stderr.on("data", (chunk) => {
            stderrData += chunk;
        });

        const timer = setTimeout(() => {
            child.kill("SIGKILL");
            reject(new Error(`Python subprocess timed out after ${timeoutMs}ms`));
        }, timeoutMs);

        child.on("close", (code) => {
            clearTimeout(timer);
            if (code !== 0) {
                return reject(new Error(`Python subprocess exited with code ${code}: ${stderrData || stdoutData}`));
            }
            try {
                const parsed = extractDelimitedJson(stdoutData);
                resolve(parsed);
            } catch (parseErr) {
                reject(new Error(`Failed to parse subprocess output: ${parseErr.message}\nRaw: ${stdoutData.substring(0, 300)}`));
            }
        });

        if (stdinInput) {
            child.stdin.write(JSON.stringify(stdinInput));
            child.stdin.end();
        } else {
            child.stdin.end();
        }
    });
}

// ---------------------------------------------------------------------------
// Public API Methods
// ---------------------------------------------------------------------------

/**
 * Run OCR extraction on a bidder folder.
 * @param {Object} params
 * @param {string} params.folderPath - Target folder path (e.g. "company_1" or absolute path)
 * @param {string} [params.tenderId]
 * @param {string} [params.mockMode] - "altered" | "match" | "discrepancy"
 */
export async function extractOcrData({ folderPath, tenderId = "TENDER-MOWR-2025-089", mockMode = "altered" }) {
    const t0 = Date.now();
    const alive = await isBridgeAlive(600);

    if (alive) {
        try {
            console.log(`[PythonBridge] Calling FastAPI /api/v1/ocr/extract for ${folderPath}...`);
            const res = await httpPostJson("/api/v1/ocr/extract", {
                folder_path: folderPath,
                tender_id: tenderId,
                mock_mode: mockMode,
            });
            console.log(`[PythonBridge] OCR extracted via HTTP in ${(Date.now() - t0) / 1000}s`);
            return { ...res, execution_mode: "http" };
        } catch (httpErr) {
            console.warn(`[PythonBridge] HTTP call failed (${httpErr.message}). Falling back to subprocess...`);
        }
    } else {
        console.log(`[PythonBridge] HTTP bridge offline on :${BRIDGE_PORT}. Executing via CLI subprocess fallback...`);
    }

    // Subprocess Fallback
    const res = await executeSubprocess([
        "ocr",
        "--folder", folderPath,
        "--tender-id", tenderId,
        "--mock-mode", mockMode,
    ]);
    console.log(`[PythonBridge] OCR extracted via Subprocess in ${(Date.now() - t0) / 1000}s`);
    return { ...res, execution_mode: "subprocess" };
}

/**
 * Run AI compliance evaluation through LangGraph multi-agent loop.
 * @param {Object} params
 */
export async function evaluateCompliance({
    tenderId,
    bidderId,
    bidderName,
    tenderText,
    selectedLegalPresetIds = [],
    bidderDocuments = [],
    rawApiResponses = [],
}) {
    const t0 = Date.now();
    const alive = await isBridgeAlive(600);

    const payload = {
        tender_id: tenderId,
        bidder_id: bidderId,
        bidder_name: bidderName,
        tender_text: tenderText,
        selected_legal_preset_ids: selectedLegalPresetIds,
        bidder_documents: bidderDocuments,
        raw_api_responses: rawApiResponses,
    };

    if (alive) {
        try {
            console.log(`[PythonBridge] Calling FastAPI /api/v1/ai/evaluate for ${bidderName}...`);
            const res = await httpPostJson("/api/v1/ai/evaluate", payload);
            console.log(`[PythonBridge] AI evaluation completed via HTTP in ${(Date.now() - t0) / 1000}s`);
            return { ...res, execution_mode: "http" };
        } catch (httpErr) {
            console.warn(`[PythonBridge] HTTP call failed (${httpErr.message}). Falling back to subprocess...`);
        }
    } else {
        console.log(`[PythonBridge] HTTP bridge offline on :${BRIDGE_PORT}. Executing via CLI subprocess fallback...`);
    }

    // Subprocess Fallback
    const res = await executeSubprocess(["ai"], payload);
    console.log(`[PythonBridge] AI evaluation completed via Subprocess in ${(Date.now() - t0) / 1000}s`);
    return { ...res, execution_mode: "subprocess" };
}

/**
 * Run the entire composite pipeline (OCR -> Mock Gov APIs -> AI Evaluation).
 * @param {Object} params
 */
export async function processBidEndToEnd({
    folderPath,
    tenderId = "TENDER-MOWR-2025-089",
    bidderName = null,
    mockMode = "altered",
}) {
    const t0 = Date.now();
    const alive = await isBridgeAlive(600);

    if (alive) {
        try {
            console.log(`[PythonBridge] Calling FastAPI /api/v1/pipeline/process-bid for ${folderPath}...`);
            const res = await httpPostJson("/api/v1/pipeline/process-bid", {
                folder_path: folderPath,
                tender_id: tenderId,
                bidder_name: bidderName,
                mock_mode: mockMode,
            });
            console.log(`[PythonBridge] Composite pipeline completed via HTTP in ${(Date.now() - t0) / 1000}s`);
            return { ...res, execution_mode: "http" };
        } catch (httpErr) {
            console.warn(`[PythonBridge] HTTP call failed (${httpErr.message}). Falling back to subprocess...`);
        }
    }

    const res = await executeSubprocess([
        "process-bid",
        "--folder", folderPath,
        "--tender-id", tenderId,
        "--mock-mode", mockMode,
        ...(bidderName ? ["--bidder-name", bidderName] : []),
    ]);
    console.log(`[PythonBridge] Composite pipeline completed via Subprocess in ${(Date.now() - t0) / 1000}s`);
    return { ...res, execution_mode: "subprocess" };
}

/**
 * Fetch detailed diagnostic health from the Python Bridge including Groq key health.
 */
export async function getBridgeHealth(timeoutMs = 2000) {
    const alive = await isBridgeAlive(timeoutMs);
    if (!alive) return null;
    try {
        return await httpGetJson("/health", timeoutMs);
    } catch {
        return null;
    }
}

/**
 * List all available test profiles.
 */
export async function listTestProfiles() {
    const alive = await isBridgeAlive(1000);
    if (alive) {
        try {
            return await httpGetJson("/api/v1/profiles/list");
        } catch {}
    }
    const candidateDirs = [
        path.join(PROJECT_ROOT, "profiles"),
        path.join(PROJECT_ROOT, "ai-engine/data/profiles"),
        path.join(PROJECT_ROOT, "SynthDoc/profiles")
    ];
    const allProfiles = new Set();
    for (const cDir of candidateDirs) {
        if (fs.existsSync(cDir)) {
            const dirs = fs.readdirSync(cDir).filter((f) => !f.startsWith(".") && fs.statSync(path.join(cDir, f)).isDirectory());
            dirs.forEach(d => allProfiles.add(d));
        }
    }
    return { profiles: Array.from(allProfiles).sort() };
}

/**
 * Trigger evaluation of a specific test profile directly via Python Bridge.
 */
export async function runTestProfile(profileName, timeoutMs = 120000) {
    const alive = await isBridgeAlive(1000);
    if (alive) {
        return await httpPostJson(`/api/v1/profiles/run/${profileName}`, {}, timeoutMs);
    }
    // Subprocess fallback by reading the profile data files
    const candidatePaths = [
        path.join(PROJECT_ROOT, "profiles", profileName),
        path.join(PROJECT_ROOT, "ai-engine/data/profiles", profileName),
        path.join(PROJECT_ROOT, "SynthDoc/profiles", profileName)
    ];
    let profilePath = candidatePaths.find(p => fs.existsSync(p));
    if (!profilePath) {
        throw new Error(`Profile '${profileName}' not found in any known profile directory.`);
    }
    const tender = JSON.parse(fs.readFileSync(path.join(profilePath, "tender.json"), "utf8"));
    const verification = JSON.parse(fs.readFileSync(path.join(profilePath, "verification.json"), "utf8"));
    const bidderData = JSON.parse(fs.readFileSync(path.join(profilePath, "bidder_documents.json"), "utf8"));
    const selectedPresets = JSON.parse(fs.readFileSync(path.join(profilePath, "selected_presets.json"), "utf8"));

    return await evaluateCompliance({
        tenderId: tender.tender_id || "TND-DEFAULT",
        bidderId: bidderData.bidder_id || "BIDDER-AUTO",
        bidderName: bidderData.bidder_name || "Test Bidder",
        tenderText: tender.tender_text || "",
        selectedLegalPresetIds: selectedPresets,
        bidderDocuments: bidderData.documents || [],
        rawApiResponses: verification.verifications || [],
    });
}

/**
 * Parse a tender document (.pdf, .docx, .json) to extract full text, page count, and metadata.
 * Uses HTTP bridge if available, otherwise executes PyMuPDF directly via Python subprocess.
 * @param {string} filePath
 * @returns {Promise<{ full_text: string, page_count: number, character_count: number, auto_detected: object }>}
 */
export async function parseTenderDocument(filePath) {
    const alive = await isBridgeAlive(1000);
    if (alive) {
        try {
            const res = await httpPostJson("/api/v1/tender/parse", { file_path: filePath });
            if (res && res.status === "success") {
                return res;
            }
        } catch (err) {
            console.warn("[pythonBridge] HTTP tender parse failed, falling back to Python CLI:", err.message);
        }
    }

    // Direct Python subprocess fallback using PyMuPDF (fitz)
    return new Promise((resolve, reject) => {
        const pythonScript = `
import sys
import json
import re
from pathlib import Path

file_path = sys.argv[1]
p = Path(file_path)

full_text = ""
page_count = 1
suffix = p.suffix.lower()

if suffix == ".pdf":
    import fitz
    doc = fitz.open(str(p))
    page_count = len(doc)
    pages = [page.get_text() for page in doc]
    doc.close()
    full_text = "\\n".join(pages)
elif suffix == ".docx":
    import docx
    doc = docx.Document(str(p))
    full_text = "\\n".join([p.text for p in doc.paragraphs])
    page_count = max(1, len(full_text) // 2500)
elif suffix == ".json":
    with open(str(p), "r", encoding="utf-8-sig") as f:
        data = json.load(f)
    full_text = data.get("tender_text", "")

auto_detected = {
    "tender_number": None,
    "title": None,
    "estimated_value": None,
    "min_turnover": None,
    "min_make_in_india_pct": None,
}

m_id = re.search(r'(?:Tender\\s*(?:ID|Ref|No|Reference|Number)[:\\s]*)([A-Z0-9/\\-_]+)', full_text, re.IGNORECASE)
if m_id:
    auto_detected["tender_number"] = m_id.group(1).strip()
else:
    m_id2 = re.search(r'(?:CPCL|GEM|TENDER)[/\\-_A-Za-z0-9]+', full_text)
    if m_id2:
        auto_detected["tender_number"] = m_id2.group(0).strip()

m_title = re.search(r'(?:Tender\\s*Title|Scope\\s*of\\s*Work|Subject)[:\\s]*([^\\n\\r]+)', full_text, re.IGNORECASE)
if m_title:
    auto_detected["title"] = m_title.group(1).strip()

m_val = re.search(r'(?:Estimated\\s*(?:Tender\\s*)?Value|Contract\\s*Value)[:\\s]*(?:Rs\\.?|INR|₹)?\\s*([\\d,.]+)\\s*(Crore|Cr|Lakh|Lac)?', full_text, re.IGNORECASE)
if m_val:
    try:
        num = float(m_val.group(1).replace(",", ""))
        unit = (m_val.group(2) or "").lower()
        if "cr" in unit:
            num *= 10000000
        elif "la" in unit:
            num *= 100000
        auto_detected["estimated_value"] = num
    except Exception:
        pass

m_to = re.search(r'(?:minimum\\s*(?:average\\s*)?(?:annual\\s*)?turnover)[:\\s]*(?:of\\s*)?(?:Rs\\.?|INR|₹)?\\s*([\\d,.]+)\\s*(Crore|Cr|Lakh|Lac)?', full_text, re.IGNORECASE)
if m_to:
    try:
        num = float(m_to.group(1).replace(",", ""))
        unit = (m_to.group(2) or "").lower()
        if "cr" in unit:
            num *= 10000000
        elif "la" in unit:
            num *= 100000
        auto_detected["min_turnover"] = num
    except Exception:
        pass

m_mii = re.search(r'(?:Make\\s*in\\s*India|Local\\s*Content)[^%\\n\\r]*?(\\d{1,3})\\s*%', full_text, re.IGNORECASE)
if m_mii:
    try:
        auto_detected["min_make_in_india_pct"] = int(m_mii.group(1))
    except Exception:
        pass

result = {
    "status": "success",
    "file_path": str(p),
    "page_count": page_count,
    "full_text": full_text.strip(),
    "character_count": len(full_text.strip()),
    "auto_detected": auto_detected,
}
print(json.dumps(result))
`;

        const proc = spawn(PYTHON_BIN, ["-c", pythonScript, filePath], {
            cwd: PROJECT_ROOT,
            env: { ...process.env },
        });

        let stdout = "";
        let stderr = "";

        proc.stdout.on("data", (data) => {
            stdout += data.toString();
        });
        proc.stderr.on("data", (data) => {
            stderr += data.toString();
        });

        proc.on("close", (code) => {
            if (code === 0) {
                try {
                    const parsed = JSON.parse(stdout.trim());
                    resolve(parsed);
                } catch (err) {
                    reject(new Error(`Failed to parse Python tender extraction output: ${err.message}`));
                }
            } else {
                reject(new Error(`Python tender parsing failed (code ${code}): ${stderr || stdout}`));
            }
        });

        proc.on("error", (err) => {
            reject(new Error(`Failed to spawn Python process: ${err.message}`));
        });
    });
}

export default {
    isBridgeAlive,
    getBridgeHealth,
    listTestProfiles,
    runTestProfile,
    extractOcrData,
    evaluateCompliance,
    processBidEndToEnd,
    parseTenderDocument,
};
