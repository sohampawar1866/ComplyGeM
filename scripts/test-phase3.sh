#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM Phase 3 Integration Test Suite
# Tests BullMQ / In-Memory Queue Workers, OCR to AI Handoff, and End-to-End Pipeline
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
echo "          ComplyGeM Phase 3 Integration Verification Suite              "
echo "========================================================================"
echo -e "${CLR_RESET}"

# Ensure port 8001 is running the FastAPI bridge
BRIDGE_PID=""
cleanup() {
  if [ -n "$BRIDGE_PID" ] && kill -0 "$BRIDGE_PID" 2>/dev/null; then
    kill -TERM "$BRIDGE_PID" 2>/dev/null || true
  fi
  lsof -ti :8001 | xargs kill -9 2>/dev/null || true
}
trap cleanup EXIT INT TERM

# Check if port 8001 is already listening
PORT_8001_OPEN=$(lsof -ti :8001 || true)
if [ -z "$PORT_8001_OPEN" ]; then
  log_info "Starting Python Bridge daemon on Port 8001 for test..."
  (cd "$PROJECT_ROOT/ai-engine" && "$PYTHON_VENV" -m uvicorn bridge_service:app --host 127.0.0.1 --port 8001 > /dev/null 2>&1) &
  BRIDGE_PID=$!
  sleep 2
else
  log_info "Python Bridge is already active on Port 8001."
fi

# Run Node.js Phase 3 integration test
log_info "Executing Node.js Queue & Worker Integration Test..."
cd "$PROJECT_ROOT/backend"
node scripts/test-phase3-integration.js

log_ok "Phase 3 Pipeline Verification Complete!"
