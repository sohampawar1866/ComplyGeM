#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM AI Compliance Engine Runner
# Executes LangGraph multi-agent compliance evaluation profiles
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

cd "$PROJECT_ROOT/ai-engine"

# If no arguments provided, default to --profile profile_1_perfect_match
if [ $# -eq 0 ]; then
  echo -e "\033[36m[INFO]\033[0m Running AI compliance evaluation with default profile (profile_1_perfect_match)..."
  echo -e "       (Available profiles: profile_1_perfect_match, profile_2_incorrect_data, profile_3_missing_fields, profile_4_complex_scenario, or --all)"
  "$PYTHON_VENV" run_profile.py --profile profile_1_perfect_match
else
  "$PYTHON_VENV" run_profile.py "$@"
fi
