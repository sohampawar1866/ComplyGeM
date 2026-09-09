#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM Backend Runner
# Launches the Express REST API server on Port 8000
# ==============================================================================

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT/backend"

NPM_CMD="npm"
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" || "$OSTYPE" == "win32" ]] || command -v npm.cmd >/dev/null 2>&1; then
  NPM_CMD="npm.cmd"
  unset SHELL
fi

echo -e "\033[36m[INFO]\033[0m Starting ComplyGeM Backend API on port 8000..."
"$NPM_CMD" run dev
