"""
ComplyGeM OCR Service Integration
Delegates to ocr-engine/pipeline.py and ai-engine/bridge_service.py.
For Node.js usage, import backend/src/services/pythonBridge.service.js.
"""

import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[3]
OCR_DIR = PROJECT_ROOT / "ocr-engine"

if str(OCR_DIR) not in sys.path:
    sys.path.insert(0, str(OCR_DIR))

try:
    from pipeline import process_folder
except ImportError:
    process_folder = None

__all__ = ["process_folder"]
