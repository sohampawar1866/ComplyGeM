#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM Phase 5 Verification & End-to-End Hardening Test Suite
# Tests:
# 1. Groq Key Rotator (Concurrency, Cooldown, Health)
# 2. All 4 Standard Compliance Evaluation Profiles
# 3. Python FastAPI Bridge & CLI Subprocess Fallback Resiliency
# 4. Asynchronous Queue Workers Pipeline
# 5. Backend Logic Audit (30/30 checks)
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
CLR_MAGENTA="\033[35m"

log_info()    { echo -e "${CLR_CYAN}[INFO]${CLR_RESET} $1"; }
log_ok()      { echo -e "${CLR_GREEN}[PASS]${CLR_RESET} $1"; }
log_warn()    { echo -e "${CLR_YELLOW}[WARN]${CLR_RESET} $1"; }
log_fail()    { echo -e "${CLR_RED}[FAIL]${CLR_RESET} $1"; exit 1; }
log_heading() { echo -e "\n${CLR_MAGENTA}${CLR_BOLD}=== $1 ===${CLR_RESET}"; }

echo -e "${CLR_CYAN}${CLR_BOLD}"
echo "========================================================================"
echo "          ComplyGeM Phase 5 End-to-End Verification Suite               "
echo "========================================================================"
echo -e "${CLR_RESET}"

# Cleanup handler on exit
BRIDGE_PID=""
cleanup() {
  if [ -n "$BRIDGE_PID" ] && kill -0 "$BRIDGE_PID" 2>/dev/null; then
    kill -TERM "$BRIDGE_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

# Step 1: Run Key Rotator Unit & Concurrency Suite
log_heading "Step 1: Groq Key Rotator Concurrency & Cooldown Tests"
"$PYTHON_VENV" ai-engine/test_key_rotator.py
log_ok "Key Rotator mechanics verified."

# Step 2: Ensure Python Bridge on 8001 is active or start it
log_heading "Step 2: Python Service Bridge Verification"
PORT_8001_OPEN=$(lsof -ti :8001 || true)
if [ -z "$PORT_8001_OPEN" ]; then
  log_info "Starting Python Bridge daemon on Port 8001..."
  (cd "$PROJECT_ROOT/ai-engine" && "$PYTHON_VENV" -m uvicorn bridge_service:app --host 127.0.0.1 --port 8001 > /dev/null 2>&1) &
  BRIDGE_PID=$!
  sleep 2
else
  log_info "Python Bridge is already listening on Port 8001."
fi

# Step 3: Run Phase 5 Node.js End-to-End Verification
log_heading "Step 3: Comprehensive Node.js Phase 5 Verification"
cd "$PROJECT_ROOT/backend"
node scripts/test-phase5-verification.js
log_ok "Phase 5 Node.js Verification Suite passed."

# Step 4: Run Full Backend Logic Audit
log_heading "Step 4: Backend Logic Integrity Audit (30/30 checks)"
cd "$PROJECT_ROOT/backend"
node scripts/audit-backend-logic.js
log_ok "All 30/30 backend logic checks passed."

echo -e "\n${CLR_GREEN}${CLR_BOLD}"
echo "========================================================================"
echo "          ALL PHASE 5 VERIFICATION CHECKS PASSED (100% OK)              "
echo "========================================================================"
echo -e "${CLR_RESET}"
