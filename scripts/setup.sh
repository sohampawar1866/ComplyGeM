#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM Complete Environment Setup & Installation Script
# Configures Node.js, Python 3 virtual environment, OCR tools, and all modules.
# ==============================================================================

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

# ANSI Colors
CLR_RESET="\033[0m"
CLR_BOLD="\033[1m"
CLR_RED="\033[31m"
CLR_GREEN="\033[32m"
CLR_YELLOW="\033[33m"
CLR_CYAN="\033[36m"
CLR_GRAY="\033[90m"

log_info() { echo -e "${CLR_CYAN}[INFO]${CLR_RESET} $1"; }
log_ok()   { echo -e "${CLR_GREEN}[OK]${CLR_RESET}   $1"; }
log_warn() { echo -e "${CLR_YELLOW}[WARN]${CLR_RESET} $1"; }
log_err()  { echo -e "${CLR_RED}[ERR]${CLR_RESET}  $1"; }

echo -e "${CLR_CYAN}${CLR_BOLD}"
echo "========================================================================"
echo "          ComplyGeM Platform - Complete Environment Setup"
echo "========================================================================"
echo -e "${CLR_RESET}"

# 1. System Prerequisites Check
log_info "1/5 Checking system runtime tools..."

# Node.js
if command -v node &>/dev/null; then
  NODE_VER=$(node -v)
  log_ok "Node.js detected: $NODE_VER"
else
  log_err "Node.js is not installed. Please install Node.js 18+ (brew install node / apt install nodejs)."
  exit 1
fi

# npm
if command -v npm &>/dev/null; then
  NPM_VER=$(npm -v)
  log_ok "npm detected: v$NPM_VER"
else
  log_err "npm is not installed."
  exit 1
fi

# Python 3
if command -v python3 &>/dev/null; then
  PY_VER=$(python3 --version)
  log_ok "Python 3 detected: $PY_VER"
else
  log_err "Python 3 is not installed. Please install Python 3.10+."
  exit 1
fi

# Tesseract OCR
TESS_FOUND=0
if command -v tesseract &>/dev/null; then
  TESS_FOUND=1
  log_ok "Tesseract OCR binary found: $(command -v tesseract)"
elif [ -f "/opt/homebrew/bin/tesseract" ] || [ -f "/usr/local/bin/tesseract" ]; then
  TESS_FOUND=1
  log_ok "Tesseract OCR binary found in homebrew path"
else
  log_warn "Tesseract OCR binary not found in standard PATH."
  log_warn "  -> On macOS: run 'brew install tesseract'"
  log_warn "  -> On Ubuntu/Debian: run 'sudo apt-get install -y tesseract-ocr'"
fi

# MongoDB advisory
if python3 -c "import socket; s = socket.socket(); s.settimeout(0.5); exit(0 if s.connect_ex(('127.0.0.1', 27017)) == 0 else 1)" 2>/dev/null; then
  log_ok "MongoDB is running on port 27017"
else
  log_warn "MongoDB is not currently running on port 27017."
  log_warn "  -> Optional for frontend demo mode (uses built-in mock fallback)."
  log_warn "  -> To start on macOS: brew services start mongodb-community"
fi

# Redis advisory
if python3 -c "import socket; s = socket.socket(); s.settimeout(0.5); exit(0 if s.connect_ex(('127.0.0.1', 6379)) == 0 else 1)" 2>/dev/null; then
  log_ok "Redis is running on port 6379"
else
  log_warn "Redis is not currently running on port 6379."
  log_warn "  -> Optional for frontend demo mode; to start on macOS: brew services start redis"
fi

# 2. Node.js Dependencies Installation
log_info "2/5 Installing Node.js module dependencies..."

install_npm() {
  local target_dir="$1"
  local label="$2"
  echo "  -> Checking $label dependencies ($target_dir)..."
  if [ -d "$target_dir/node_modules" ]; then
    log_ok "$label dependencies already present."
  else
    (cd "$target_dir" && npm install --silent) || {
      log_warn "npm install in $target_dir encountered network/policy restrictions. Run unsandboxed if packages are missing."
    }
    if [ -d "$target_dir/node_modules" ]; then
      log_ok "$label dependencies installed."
    fi
  fi
}

install_npm "$PROJECT_ROOT/backend" "Backend"
install_npm "$PROJECT_ROOT/frontend" "Frontend Root"
install_npm "$PROJECT_ROOT/frontend/bidder-portal" "Bidder Portal"
install_npm "$PROJECT_ROOT/frontend/officer-dashboard" "Officer Dashboard"

# 3. Python Virtual Environment Setup
log_info "3/5 Configuring Python 3 virtual environment for OCR & AI Engine..."

VENV_DIR="$PROJECT_ROOT/ai-engine/venv_mac"
if [ ! -d "$VENV_DIR" ]; then
  echo "  -> Creating virtual environment at $VENV_DIR..."
  python3 -m venv "$VENV_DIR"
  log_ok "Python virtual environment created."
else
  log_ok "Python virtual environment already exists at $VENV_DIR."
fi

VENV_PIP="$VENV_DIR/bin/pip"
VENV_PY="$VENV_DIR/bin/python"

# Check if key python packages are already installed
if "$VENV_PY" -c "import pymupdf, pytesseract, langgraph, langchain_groq, fastapi, uvicorn" 2>/dev/null; then
  log_ok "Python OCR, AI, and FastAPI Bridge dependencies are already installed and verified."
else
  echo "  -> Upgrading pip & wheel..."
  "$VENV_PIP" install --quiet --upgrade pip setuptools wheel || true

  echo "  -> Installing OCR Engine requirements..."
  if [ -f "$PROJECT_ROOT/ocr-engine/requirements.txt" ]; then
    "$VENV_PIP" install --quiet -r "$PROJECT_ROOT/ocr-engine/requirements.txt" || true
    log_ok "OCR Engine requirements step finished."
  fi

  echo "  -> Installing AI Compliance Engine requirements..."
  if [ -f "$PROJECT_ROOT/ai-engine/requirements.txt" ]; then
    "$VENV_PIP" install --quiet -r "$PROJECT_ROOT/ai-engine/requirements.txt" || true
    log_ok "AI Compliance Engine requirements step finished."
  fi
fi

# 4. Environment (.env) Files Setup
log_info "4/5 Checking environment configuration files..."

# Backend .env
if [ ! -f "$PROJECT_ROOT/backend/.env" ]; then
  if [ -f "$PROJECT_ROOT/backend/.env.sample" ]; then
    cp "$PROJECT_ROOT/backend/.env.sample" "$PROJECT_ROOT/backend/.env"
    log_ok "Created backend/.env from .env.sample"
  fi
else
  log_ok "backend/.env is present."
fi

# AI Engine .env
if [ ! -f "$PROJECT_ROOT/ai-engine/.env" ]; then
  if [ -f "$PROJECT_ROOT/ai-engine/.env.example" ]; then
    cp "$PROJECT_ROOT/ai-engine/.env.example" "$PROJECT_ROOT/ai-engine/.env"
    log_ok "Created ai-engine/.env from .env.example"
  fi
else
  log_ok "ai-engine/.env is present."
fi

# 5. Make all scripts executable
log_info "5/5 Granting execution permissions to scripts..."
chmod +x "$PROJECT_ROOT/scripts"/*.sh 2>/dev/null || true
if [ -f "$PROJECT_ROOT/run.sh" ]; then
  chmod +x "$PROJECT_ROOT/run.sh"
fi
log_ok "Scripts permissions configured."

echo ""
echo -e "${CLR_GREEN}${CLR_BOLD}========================================================================${CLR_RESET}"
echo -e "${CLR_GREEN}${CLR_BOLD}          ComplyGeM Platform Setup Completed Successfully!             ${CLR_RESET}"
echo -e "${CLR_GREEN}${CLR_BOLD}========================================================================${CLR_RESET}"
echo ""
echo -e "Next Steps:"
echo -e "  1. Run health check:   ${CLR_CYAN}bash scripts/health-check.sh${CLR_RESET}"
echo -e "  2. Start all services: ${CLR_CYAN}./run.sh${CLR_RESET} or ${CLR_CYAN}bash scripts/start-all.sh${CLR_RESET}"
echo ""
