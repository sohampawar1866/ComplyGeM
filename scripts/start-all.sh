#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM All-in-One Platform Master Runner
# Starts Backend API, Bidder Portal, and Officer Dashboard,
# then displays a live health dashboard with all ports and endpoints.
# ==============================================================================

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

LOGS_DIR="$PROJECT_ROOT/logs"
mkdir -p "$LOGS_DIR"

# ANSI Colors
CLR_RESET="\033[0m"
CLR_BOLD="\033[1m"
CLR_RED="\033[31m"
CLR_GREEN="\033[32m"
CLR_YELLOW="\033[33m"
CLR_BLUE="\033[34m"
CLR_CYAN="\033[36m"
CLR_GRAY="\033[90m"

echo -e "${CLR_CYAN}${CLR_BOLD}"
echo "========================================================================"
echo "          Starting ComplyGeM Unified Multi-Module Platform"
echo "========================================================================"
echo -e "${CLR_RESET}"

# Cleanup handler on exit or Ctrl+C
BACKEND_PID=""
FRONTEND_PID=""
BRIDGE_PID=""

cleanup() {
  echo ""
  echo -e "${CLR_YELLOW}[INFO] Stopping all background services...${CLR_RESET}"
  if [ -n "$BRIDGE_PID" ] && kill -0 "$BRIDGE_PID" 2>/dev/null; then
    kill -TERM "$BRIDGE_PID" 2>/dev/null || true
  fi
  if [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill -TERM "$BACKEND_PID" 2>/dev/null || true
  fi
  if [ -n "$FRONTEND_PID" ] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
    kill -TERM "$FRONTEND_PID" 2>/dev/null || true
  fi
  
  # Ensure child processes on ports are cleaned up
  lsof -ti :8001 | xargs kill -9 2>/dev/null || true
  lsof -ti :8000 | xargs kill -9 2>/dev/null || true
  lsof -ti :5173 | xargs kill -9 2>/dev/null || true
  lsof -ti :5174 | xargs kill -9 2>/dev/null || true

  echo -e "${CLR_GREEN}[OK] All ComplyGeM services stopped successfully.${CLR_RESET}"
  exit 0
}

trap cleanup SIGINT SIGTERM

PYTHON_VENV="$PROJECT_ROOT/ai-engine/venv_mac/bin/python"
if [ ! -f "$PYTHON_VENV" ]; then
  PYTHON_VENV="python3"
fi

# 1. Start Python Bridge Service (Port 8001)
echo -e "${CLR_CYAN}[1/4] Launching Python FastAPI Bridge on port 8001...${CLR_RESET}"
(cd "$PROJECT_ROOT/ai-engine" && "$PYTHON_VENV" -m uvicorn bridge_service:app --host 0.0.0.0 --port 8001 > "$LOGS_DIR/bridge.log" 2>&1) &
BRIDGE_PID=$!

# 2. Start Backend Server (Port 8000)
echo -e "${CLR_CYAN}[2/4] Launching Backend REST API on port 8000...${CLR_RESET}"
(cd "$PROJECT_ROOT/backend" && npm run dev > "$LOGS_DIR/backend.log" 2>&1) &
BACKEND_PID=$!

# 3. Start Frontend Portals (Bidder on 5173, Officer on 5174)
echo -e "${CLR_CYAN}[3/4] Launching Frontend Portals (Bidder :5173, Officer :5174)...${CLR_RESET}"
(cd "$PROJECT_ROOT/frontend" && npm run dev > "$LOGS_DIR/frontend.log" 2>&1) &
FRONTEND_PID=$!

# 4. Wait briefly for services to spin up and bind ports
echo -e "${CLR_CYAN}[4/4] Probing module ports and verifying health status...${CLR_RESET}"
sleep 3

# Run the health check script to render the visual table
if [ -f "$PROJECT_ROOT/scripts/health-check.sh" ]; then
  bash "$PROJECT_ROOT/scripts/health-check.sh"
fi

echo -e "${CLR_GREEN}${CLR_BOLD}All services are running!${CLR_RESET}"
echo -e "Logs are streaming to:"
echo -e "  - Bridge log:   ${CLR_GRAY}tail -f logs/bridge.log${CLR_RESET}"
echo -e "  - Backend log:  ${CLR_GRAY}tail -f logs/backend.log${CLR_RESET}"
echo -e "  - Frontend log: ${CLR_GRAY}tail -f logs/frontend.log${CLR_RESET}"
echo ""
echo -e "${CLR_YELLOW}Press Ctrl+C at any time to cleanly stop all services.${CLR_RESET}"
echo ""

# Keep master script alive while children run
wait
