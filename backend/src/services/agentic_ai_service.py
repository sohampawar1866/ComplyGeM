"""
ComplyGeM Agentic AI Service Integration
Delegates to ai-engine/orchestrator.py and ai-engine/bridge_service.py.
For Node.js usage, import backend/src/services/pythonBridge.service.js.
"""

import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[3]
AI_DIR = PROJECT_ROOT / "ai-engine"

if str(AI_DIR) not in sys.path:
    sys.path.insert(0, str(AI_DIR))

try:
    from orchestrator import run_pipeline
except ImportError:
    run_pipeline = None

__all__ = ["run_pipeline"]
