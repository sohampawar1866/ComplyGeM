#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM OCR Pipeline Runner
# Executes document OCR extraction & generates the 4 standardized JSONs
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

cd "$PROJECT_ROOT/ocr-engine"

# If no arguments provided, default to --folder company_1
if [ $# -eq 0 ]; then
  echo -e "\033[36m[INFO]\033[0m Running OCR pipeline with default test dataset (company_1)..."
  echo -e "       (Usage: bash scripts/run-ocr.sh --folder <company_1|company_2|company_3|path>)"
  "$PYTHON_VENV" pipeline.py --folder company_1
else
  "$PYTHON_VENV" pipeline.py "$@"
fi
