#!/usr/bin/env bash
# ==============================================================================
# ComplyGeM Backend Runner
# Launches the Express REST API server on Port 8000
# ==============================================================================

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT/backend"

echo -e "\033[36m[INFO]\033[0m Starting ComplyGeM Backend API on port 8000..."
npm run dev
