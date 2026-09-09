#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM Phase 2 Integration Test Suite
# Tests FastAPI Bridge Service (Port 8001), Node.js Client, and CLI Subprocess Fallback
# ==============================================================================

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

# Ensure local traffic bypasses proxy
export NO_PROXY="localhost,127.0.0.1,::1"
export no_proxy="localhost,127.0.0.1,::1"

PYTHON_VENV="$PROJECT_ROOT/venv/bin/python"
if [ ! -f "$PYTHON_VENV" ]; then
  if [ -f "$PROJECT_ROOT/venv/Scripts/python.exe" ]; then
    PYTHON_VENV="$PROJECT_ROOT/venv/Scripts/python.exe"
  elif [ -f "$PROJECT_ROOT/venv/Scripts/python" ]; then
    PYTHON_VENV="$PROJECT_ROOT/venv/Scripts/python"
  elif [ -f "$PROJECT_ROOT/ai-engine/venv_mac/bin/python" ]; then
    PYTHON_VENV="$PROJECT_ROOT/ai-engine/venv_mac/bin/python"
  elif [ -f "$PROJECT_ROOT/ai-engine/venv/bin/python" ]; then
    PYTHON_VENV="$PROJECT_ROOT/ai-engine/venv/bin/python"
  elif [ -f "$PROJECT_ROOT/ai-engine/venv/Scripts/python.exe" ]; then
    PYTHON_VENV="$PROJECT_ROOT/ai-engine/venv/Scripts/python.exe"
  elif command -v python >/dev/null 2>&1 && python --version >/dev/null 2>&1; then
    PYTHON_VENV="python"
  elif command -v python3 >/dev/null 2>&1 && python3 --version >/dev/null 2>&1; then
    PYTHON_VENV="python3"
  else
    PYTHON_VENV="py"
  fi
fi

CLR_RESET="\033[0m"
CLR_BOLD="\033[1m"
CLR_RED="\033[31m"
CLR_GREEN="\033[32m"
CLR_YELLOW="\033[33m"
CLR_CYAN="\033[36m"

log_info() { echo -e "${CLR_CYAN}[INFO]${CLR_RESET} $1"; }
log_ok()   { echo -e "${CLR_GREEN}[PASS]${CLR_RESET} $1"; }
log_fail() { echo -e "${CLR_RED}[FAIL]${CLR_RESET} $1"; exit 1; }

echo -e "${CLR_CYAN}${CLR_BOLD}"
echo "========================================================================"
echo "          ComplyGeM Phase 2 Integration Verification Suite              "
echo "========================================================================"
echo -e "${CLR_RESET}"

# Ensure port 8001 is free
lsof -ti :8001 | xargs kill -9 2>/dev/null || true

BRIDGE_PID=""

cleanup() {
  if [ -n "$BRIDGE_PID" ] && kill -0 "$BRIDGE_PID" 2>/dev/null; then
    kill -TERM "$BRIDGE_PID" 2>/dev/null || true
  fi
  lsof -ti :8001 | xargs kill -9 2>/dev/null || true
}
trap cleanup EXIT INT TERM

# -----------------------------------------------------------------------------
# Test 1: Start FastAPI Bridge on Port 8001
# -----------------------------------------------------------------------------
log_info "1/4 Starting FastAPI Bridge daemon on Port 8001..."
(cd "$PROJECT_ROOT/ai-engine" && "$PYTHON_VENV" -m uvicorn bridge_service:app --host 127.0.0.1 --port 8001 > /dev/null 2>&1) &
BRIDGE_PID=$!
sleep 2

# Probe /health endpoint using python
HEALTH_OK=$("$PYTHON_VENV" -c "
import urllib.request, json
try:
    with urllib.request.urlopen('http://127.0.0.1:8001/health', timeout=2) as res:
        data = json.loads(res.read())
        if data.get('status') == 'ok':
            print('HEALTH_OK')
            exit(0)
except Exception as e:
    print('ERROR:', e)
exit(1)
" 2>/dev/null || echo "FAIL")

if [[ "$HEALTH_OK" == *"HEALTH_OK"* ]]; then
  log_ok "FastAPI Bridge is running on http://localhost:8001/health"
else
  log_fail "FastAPI Bridge failed to start. Response: $HEALTH_OK"
fi

# -----------------------------------------------------------------------------
# Test 2: Test OCR Extraction via FastAPI HTTP POST
# -----------------------------------------------------------------------------
log_info "2/4 Testing OCR Extraction via HTTP POST /api/v1/ocr/extract..."
OCR_RES=$("$PYTHON_VENV" -c "
import urllib.request, json
payload = json.dumps({'folder_path': 'company_1', 'tender_id': 'TENDER-TEST-001'}).encode('utf-8')
req = urllib.request.Request('http://127.0.0.1:8001/api/v1/ocr/extract', data=payload, headers={'Content-Type': 'application/json'})
try:
    with urllib.request.urlopen(req, timeout=10) as res:
        data = json.loads(res.read())
        docs = data.get('bidder_documents', {}).get('documents', [])
        print(f'OCR_SUCCESS: {len(docs)} documents extracted in {data.get(\"latency_seconds\")}s')
        exit(0)
except Exception as e:
    print('OCR_FAIL:', e)
    exit(1)
" 2>/dev/null || echo "FAIL")

if [[ "$OCR_RES" == *"OCR_SUCCESS"* ]]; then
  log_ok "$OCR_RES"
else
  log_fail "HTTP OCR Extraction failed: $OCR_RES"
fi

# -----------------------------------------------------------------------------
# Test 3: Test Node.js Bridge Client in HTTP Mode
# -----------------------------------------------------------------------------
log_info "3/4 Testing Node.js pythonBridge.service.js in HTTP Mode..."
NODE_HTTP_RES=$(cd "$PROJECT_ROOT/backend" && node -e "
import('./src/services/pythonBridge.service.js').then(async m => {
  const isAlive = await m.isBridgeAlive(1000);
  if (!isAlive) throw new Error('Bridge should be detected as alive');
  const res = await m.extractOcrData({ folderPath: 'company_1' });
  if (res.execution_mode !== 'http') throw new Error('Expected execution_mode: http, got: ' + res.execution_mode);
  console.log('NODE_HTTP_SUCCESS: mode=' + res.execution_mode + ' in ' + res.latency_seconds + 's');
}).catch(e => {
  console.error('NODE_ERROR:', e.message);
  process.exit(1);
});
")

if [[ "$NODE_HTTP_RES" == *"NODE_HTTP_SUCCESS"* ]]; then
  log_ok "Node.js service successfully called FastAPI Bridge via HTTP!"
else
  log_fail "Node.js HTTP mode failed: $NODE_HTTP_RES"
fi

# -----------------------------------------------------------------------------
# Test 4: Test Subprocess Fallback (Kill Bridge on 8001, verify fallback works)
# -----------------------------------------------------------------------------
log_info "4/4 Testing Node.js Subprocess Fallback (simulating offline HTTP bridge)..."
if [ -n "$BRIDGE_PID" ] && kill -0 "$BRIDGE_PID" 2>/dev/null; then
  kill -9 "$BRIDGE_PID" 2>/dev/null || true
fi
lsof -ti :8001 | xargs kill -9 2>/dev/null || true
BRIDGE_PID=""
sleep 1

NODE_FALLBACK_RES=$(cd "$PROJECT_ROOT/backend" && node -e "
import('./src/services/pythonBridge.service.js').then(async m => {
  const isAlive = await m.isBridgeAlive(300);
  if (isAlive) throw new Error('Bridge should be offline');
  const res = await m.extractOcrData({ folderPath: 'company_1' });
  if (res.execution_mode !== 'subprocess') throw new Error('Expected execution_mode: subprocess, got: ' + res.execution_mode);
  console.log('NODE_FALLBACK_SUCCESS: mode=' + res.execution_mode + ' in ' + res.latency_seconds + 's');
}).catch(e => {
  console.error('NODE_ERROR:', e.message);
  process.exit(1);
});
")

if [[ "$NODE_FALLBACK_RES" == *"NODE_FALLBACK_SUCCESS"* ]]; then
  log_ok "Node.js service seamlessly fell back to CLI subprocess execution with zero errors!"
else
  log_fail "Node.js Subprocess Fallback failed: $NODE_FALLBACK_RES"
fi

echo ""
echo -e "${CLR_GREEN}${CLR_BOLD}========================================================================${CLR_RESET}"
echo -e "${CLR_GREEN}${CLR_BOLD}   Phase 2 Verification Complete: All 4 Tests Passed Successfully!     ${CLR_RESET}"
echo -e "${CLR_GREEN}${CLR_BOLD}========================================================================${CLR_RESET}"
echo ""
