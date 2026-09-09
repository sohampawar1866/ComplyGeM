#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM Platform Health Check Script
# Checks connectivity, ports, endpoints, and environment health across all modules.
# ==============================================================================

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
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

# ANSI Colors
CLR_RESET="\033[0m"
CLR_BOLD="\033[1m"
CLR_RED="\033[31m"
CLR_GREEN="\033[32m"
CLR_YELLOW="\033[33m"
CLR_BLUE="\033[34m"
CLR_MAGENTA="\033[35m"
CLR_CYAN="\033[36m"
CLR_WHITE="\033[37m"
CLR_GRAY="\033[90m"

# Helper to check TCP port using lsof (robust across sandboxes) or python fallback
check_port() {
  local host="$1"
  local port="$2"
  if command -v lsof &>/dev/null; then
    if lsof -nP -iTCP:"$port" -sTCP:LISTEN &>/dev/null; then
      return 0
    fi
  fi
  "$PYTHON_VENV" -c "import socket; s = socket.socket(); s.settimeout(0.5); exit(0 if s.connect_ex(('$host', int($port))) == 0 else 1)" 2>/dev/null
  return $?
}

# Helper to check HTTP endpoint
check_http() {
  local url="$1"
  if command -v curl &>/dev/null; then
    curl -s -o /dev/null -w "%{http_code}" --connect-timeout 1 "$url" 2>/dev/null
  else
    "$PYTHON_VENV" -c "import urllib.request; urllib.request.urlopen('$url', timeout=1)" 2>/dev/null
    if [ $? -eq 0 ]; then echo "200"; else echo "000"; fi
  fi
}

echo -e "${CLR_CYAN}${CLR_BOLD}"
echo "========================================================================================================"
echo "                        ComplyGeM Platform Health & Module Status Monitor"
echo "========================================================================================================"
echo -e "${CLR_RESET}"
printf "${CLR_BOLD}%-26s %-16s %-16s %-40s${CLR_RESET}\n" "MODULE / SERVICE" "PORT / ADDR" "STATUS" "ENDPOINT / DETAILS"
echo -e "${CLR_GRAY}--------------------------------------------------------------------------------------------------------${CLR_RESET}"

# 1. MongoDB Check
if check_port "127.0.0.1" "27017"; then
  STATUS="${CLR_GREEN}[ ONLINE  ]${CLR_RESET}"
  DETAILS="mongodb://127.0.0.1:27017 (Tender & Bid store)"
else
  STATUS="${CLR_YELLOW}[ STOPPED ]${CLR_RESET}"
  DETAILS="Optional for UI mock; required for DB persist"
fi
printf "%-26s %-16s %-25b %-40s\n" "MongoDB Database" "27017 (TCP)" "$STATUS" "$DETAILS"

# 2. Redis Check
if check_port "127.0.0.1" "6379"; then
  STATUS="${CLR_GREEN}[ ONLINE  ]${CLR_RESET}"
  DETAILS="redis://127.0.0.1:6379 (BullMQ queue broker)"
else
  STATUS="${CLR_YELLOW}[ STOPPED ]${CLR_RESET}"
  DETAILS="Optional for mock mode; queue fallback ready"
fi
printf "%-26s %-16s %-25b %-40s\n" "Redis Broker" "6379 (TCP)" "$STATUS" "$DETAILS"

# 3. Backend REST API
HTTP_CODE=$(check_http "http://localhost:8000/")
if [ "$HTTP_CODE" = "200" ] || check_port "127.0.0.1" "8000"; then
  STATUS="${CLR_GREEN}[ ONLINE  ]${CLR_RESET}"
  DETAILS="http://localhost:8000/ (Express REST API)"
else
  STATUS="${CLR_RED}[ OFFLINE ]${CLR_RESET}"
  DETAILS="Run: bash scripts/run-backend.sh"
fi
printf "%-26s %-16s %-25b %-40s\n" "Backend REST API" "8000 (HTTP)" "$STATUS" "$DETAILS"

# 4. Python Bridge API (FastAPI)
BRIDGE_CODE=$(check_http "http://localhost:8001/health")
if [ "$BRIDGE_CODE" = "200" ] || check_port "127.0.0.1" "8001"; then
  STATUS="${CLR_GREEN}[ ONLINE  ]${CLR_RESET}"
  DETAILS="http://localhost:8001/ (FastAPI OCR & AI bridge)"
else
  STATUS="${CLR_YELLOW}[ CLI-MODE]${CLR_RESET}"
  DETAILS="Subprocess fallback active; run scripts/run-bridge.sh"
fi
printf "%-26s %-16s %-25b %-40s\n" "Python Bridge API" "8001 (HTTP)" "$STATUS" "$DETAILS"

# 5. Bidder Portal UI
if check_port "127.0.0.1" "5173"; then
  STATUS="${CLR_GREEN}[ ONLINE  ]${CLR_RESET}"
  DETAILS="http://localhost:5173 (React / Vite)"
else
  STATUS="${CLR_RED}[ OFFLINE ]${CLR_RESET}"
  DETAILS="Run: npm --prefix frontend/bidder-portal run dev"
fi
printf "%-26s %-16s %-25b %-40s\n" "Bidder Portal UI" "5173 (HTTP)" "$STATUS" "$DETAILS"

# 5. Officer Dashboard UI
if check_port "127.0.0.1" "5174"; then
  STATUS="${CLR_GREEN}[ ONLINE  ]${CLR_RESET}"
  DETAILS="http://localhost:5174 (React / Vite)"
else
  STATUS="${CLR_RED}[ OFFLINE ]${CLR_RESET}"
  DETAILS="Run: npm --prefix frontend/officer-dashboard run dev"
fi
printf "%-26s %-16s %-25b %-40s\n" "Officer Dashboard UI" "5174 (HTTP)" "$STATUS" "$DETAILS"

# 6. OCR Engine Check
TESS_BIN=""
if command -v tesseract &>/dev/null; then
  TESS_BIN="$(command -v tesseract)"
elif [ -f "/opt/homebrew/bin/tesseract" ]; then
  TESS_BIN="/opt/homebrew/bin/tesseract"
elif [ -f "/usr/local/bin/tesseract" ]; then
  TESS_BIN="/usr/local/bin/tesseract"
elif [ -f "/usr/bin/tesseract" ]; then
  TESS_BIN="/usr/bin/tesseract"
fi

OCR_READY=0
if [ -f "$PYTHON_VENV" ]; then
  "$PYTHON_VENV" -W ignore -c "import pymupdf, PIL, pytesseract; exit(0)" 2>/dev/null
  if [ $? -eq 0 ] && [ -n "$TESS_BIN" ]; then
    OCR_READY=1
  fi
fi

if [ $OCR_READY -eq 1 ]; then
  STATUS="${CLR_GREEN}[ READY   ]${CLR_RESET}"
  DETAILS="PyMuPDF + Tesseract ($TESS_BIN)"
elif [ -n "$TESS_BIN" ]; then
  STATUS="${CLR_YELLOW}[ VENV REQ]${CLR_RESET}"
  DETAILS="Tesseract ok; run: bash scripts/setup.sh"
else
  STATUS="${CLR_RED}[ NOT INST]${CLR_RESET}"
  DETAILS="brew install tesseract (macOS)"
fi
printf "%-26s %-16s %-25b %-40s\n" "OCR Extraction Engine" "Local Pipeline" "$STATUS" "$DETAILS"

# 7. AI Multi-Agent Compliance Engine Check
AI_READY=0
AI_MSG=""
if [ -f "$PYTHON_VENV" ]; then
  "$PYTHON_VENV" -c "import langgraph, langchain_groq, pydantic; exit(0)" 2>/dev/null
  if [ $? -eq 0 ]; then
    # Check GROQ API Key in root .env
    if [ -f "$PROJECT_ROOT/.env" ] && grep -q "GROQ_API_KEY=gsk_" "$PROJECT_ROOT/.env" 2>/dev/null; then
      AI_READY=2
      AI_MSG="LangGraph 1.2+ & Groq API configured"
    else
      AI_READY=1
      AI_MSG="LangGraph ready (add GROQ_API_KEY in .env)"
    fi
  else
    AI_MSG="Python deps missing; run: bash scripts/setup.sh"
  fi
else
  AI_MSG="venv missing; run: bash scripts/setup.sh"
fi

if [ $AI_READY -eq 2 ]; then
  STATUS="${CLR_GREEN}[ READY   ]${CLR_RESET}"
elif [ $AI_READY -eq 1 ]; then
  STATUS="${CLR_YELLOW}[ API KEY ]${CLR_RESET}"
else
  STATUS="${CLR_RED}[ NOT CONF]${CLR_RESET}"
fi
printf "%-26s %-16s %-25b %-40s\n" "AI Compliance Engine" "LangGraph Multi" "$STATUS" "$AI_MSG"

echo -e "${CLR_GRAY}========================================================================================================${CLR_RESET}"
echo -e "${CLR_BOLD}Quick Navigation & Action Links:${CLR_RESET}"
echo -e "  - Bidder Portal:       ${CLR_CYAN}http://localhost:5173${CLR_RESET}"
echo -e "  - Officer Dashboard:   ${CLR_CYAN}http://localhost:5174${CLR_RESET}"
echo -e "  - Backend REST API:    ${CLR_CYAN}http://localhost:8000${CLR_RESET}"
echo -e "  - Python Bridge Docs:  ${CLR_CYAN}http://localhost:8001/docs${CLR_RESET}"
echo -e "  - Start all services:  ${CLR_WHITE}bash scripts/start-all.sh${CLR_RESET} or ${CLR_WHITE}./run.sh${CLR_RESET}"
echo -e "  - Run OCR pipeline:    ${CLR_WHITE}bash scripts/run-ocr.sh --company company_1${CLR_RESET}"
echo -e "  - Run AI evaluation:   ${CLR_WHITE}bash scripts/run-ai.sh --profile profile_1_perfect_match${CLR_RESET}"
echo ""
