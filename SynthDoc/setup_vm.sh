#!/usr/bin/env bash
set -e

echo "================================================================"
echo " GeM SynthDoc Studio - Automated Setup for Debian/Ubuntu Cloud VM"
echo "================================================================"

# 1. Update OS packages and install Python & virtualenv tools
echo "[1/4] Updating package index and installing Python tools..."
sudo apt-get update -y
sudo apt-get install -y python3 python3-pip python3-venv git curl

# 2. Navigate to project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 3. Create & activate isolated virtual environment (PEP 668 compliance)
echo "[2/4] Setting up Python virtual environment..."
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate

# 4. Install Python requirements (ReportLab, PyMuPDF, Pillow)
echo "[3/4] Installing dependencies from requirements.txt..."
pip install --upgrade pip
pip install -r requirements.txt

# 5. Generate all 5 statutory document bundles and ground truth test oracles
echo "[4/4] Generating all 5 bidder document packages & test oracles..."
python3 generate.py --all

PORT="${1:-8080}"
echo ""
echo "================================================================"
echo " Setup Complete! Starting HTTP server on port ${PORT}..."
echo " Web Dashboard: http://$(curl -s https://api.ipify.org 2>/dev/null || echo 'localhost'):${PORT}"
echo "================================================================"
python3 server.py "$PORT"
