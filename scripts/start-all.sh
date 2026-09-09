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

# 0. Environment Check & Interactive Prompt
if [ ! -f "$PROJECT_ROOT/.env" ]; then
  if [ -f "$PROJECT_ROOT/.env.example" ]; then
    echo -e "${CLR_YELLOW}[WARN] Root .env not found. Initializing from .env.example...${CLR_RESET}"
    cp "$PROJECT_ROOT/.env.example" "$PROJECT_ROOT/.env"
  else
    touch "$PROJECT_ROOT/.env"
  fi
fi

# Single root .env is used by all components

GROQ_VAL=$(grep -E "^GROQ_API_KEY=" "$PROJECT_ROOT/.env" | cut -d'=' -f2- | tr -d ' "' || true)
if [ -z "$GROQ_VAL" ] || [ "$GROQ_VAL" = "your_groq_api_key_here" ]; then
  echo -e "${CLR_YELLOW}${CLR_BOLD}[ACTION REQUIRED] GROQ_API_KEY is not configured in root .env!${CLR_RESET}"
  echo -e "${CLR_YELLOW}The AI compliance engine requires at least one Groq API key (free at https://console.groq.com).${CLR_RESET}"
  if [ -t 0 ]; then
    read -r -p "Enter your GROQ_API_KEY (or press Enter to continue with fallback): " USER_KEY
    if [ -n "$USER_KEY" ]; then
      sed -i '' "s|^GROQ_API_KEY=.*|GROQ_API_KEY=$USER_KEY|" "$PROJECT_ROOT/.env" 2>/dev/null || sed -i "s|^GROQ_API_KEY=.*|GROQ_API_KEY=$USER_KEY|" "$PROJECT_ROOT/.env"
      echo -e "${CLR_GREEN}[OK] Saved GROQ_API_KEY to root .env!${CLR_RESET}"
    fi
  else
    echo -e "${CLR_YELLOW}[WARN] Running non-interactively. Please configure GROQ_API_KEY in .env.${CLR_RESET}"
  fi
fi

# Helper to check TCP port
is_port_open() {
  local host="$1"
  local port="$2"
  if command -v nc >/dev/null 2>&1; then
    nc -z "$host" "$port" 2>/dev/null && return 0
  fi
  "$PYTHON_VENV" -c "import socket; s = socket.socket(); s.settimeout(0.5); exit(0 if s.connect_ex(('$host', int($port))) == 0 else 1)" 2>/dev/null
  return $?
}

# Verify or start MongoDB (Port 27017)
if ! is_port_open "127.0.0.1" 27017; then
  echo -e "${CLR_YELLOW}[INFO] MongoDB not running on 127.0.0.1:27017. Attempting auto-start via Docker...${CLR_RESET}"
  if command -v docker >/dev/null 2>&1; then
    docker start complygem-mongo 2>/dev/null || docker run -d --name complygem-mongo -p 27017:27017 -v mongo_data:/data/db mongo:7 2>/dev/null || true
    sleep 2
  fi
fi

if is_port_open "127.0.0.1" 27017; then
  echo -e "${CLR_GREEN}[OK] MongoDB is active on port 27017.${CLR_RESET}"
else
  echo -e "${CLR_YELLOW}[WARN] MongoDB is offline. Start MongoDB locally or launch Docker Desktop to enable database.${CLR_RESET}"
fi

NPM_CMD="npm"
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" || "$OSTYPE" == "win32" ]] || command -v npm.cmd >/dev/null 2>&1; then
  NPM_CMD="npm.cmd"
  unset SHELL
fi

# 1. Start Python Bridge Service (Port 8001)
echo -e "${CLR_CYAN}[1/4] Launching Python FastAPI Bridge on port 8001...${CLR_RESET}"
(cd "$PROJECT_ROOT/ai-engine" && "$PYTHON_VENV" -m uvicorn bridge_service:app --host 0.0.0.0 --port 8001 > "$LOGS_DIR/bridge.log" 2>&1) &
BRIDGE_PID=$!

# 2. Start Backend Server (Port 8000)
echo -e "${CLR_CYAN}[2/4] Launching Backend REST API on port 8000...${CLR_RESET}"
(cd "$PROJECT_ROOT/backend" && "$NPM_CMD" run dev > "$LOGS_DIR/backend.log" 2>&1) &
BACKEND_PID=$!

# 3. Start Frontend Portals (Bidder on 5173, Officer on 5174)
echo -e "${CLR_CYAN}[3/4] Launching Frontend Portals (Bidder :5173, Officer :5174)...${CLR_RESET}"
(cd "$PROJECT_ROOT/frontend" && "$NPM_CMD" run dev > "$LOGS_DIR/frontend.log" 2>&1) &
FRONTEND_PID=$!

# 4. Wait briefly for services to spin up and bind ports
echo -e "${CLR_CYAN}[4/4] Probing module ports and verifying health status...${CLR_RESET}"
sleep 5

# Run the health check script to render the visual table
if [ -f "$PROJECT_ROOT/scripts/health-check.sh" ]; then
  "$BASH" "$PROJECT_ROOT/scripts/health-check.sh"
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
