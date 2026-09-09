#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM Frontend Dual-Portal Runner
# Launches Bidder Portal (5173) and Officer Dashboard (5174)
# ==============================================================================

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT/frontend"

NPM_CMD="npm"
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" || "$OSTYPE" == "win32" ]] || command -v npm.cmd >/dev/null 2>&1; then
  NPM_CMD="npm.cmd"
  unset SHELL
fi

echo -e "\033[36m[INFO]\033[0m Starting ComplyGeM Portals:"
echo -e "  - Bidder Portal:     \033[34mhttp://localhost:5173\033[0m"
echo -e "  - Officer Dashboard: \033[32mhttp://localhost:5174\033[0m"
echo ""

"$NPM_CMD" run dev
