"""
agents/key_rotator.py

Thread-safe Groq API Key Pool & Rotator.
Reads GROQ_API_KEYS (comma-separated) or GROQ_API_KEY from environment.
Distributes keys round-robin across worker threads to avoid single-key TPM rate limits.
"""

from __future__ import annotations

import itertools
import os
import threading
from typing import List, Optional
from dotenv import load_dotenv

load_dotenv()

_lock = threading.RLock()
_key_cycle: Optional[itertools.cycle] = None
_all_keys: List[str] = []


def _initialize_keys() -> None:
    global _key_cycle, _all_keys
    with _lock:
        keys_str = os.environ.get("GROQ_API_KEYS", "").strip()
        single_key = os.environ.get("GROQ_API_KEY", "").strip()

        collected: List[str] = []
        if keys_str:
            collected.extend([k.strip() for k in keys_str.split(",") if k.strip()])
        elif single_key:
            # Also allow comma-separated keys inside GROQ_API_KEY
            collected.extend([k.strip() for k in single_key.split(",") if k.strip()])

        # Remove duplicates preserving order
        seen = set()
        _all_keys = [k for k in collected if not (k in seen or seen.add(k))]

        if _all_keys:
            _key_cycle = itertools.cycle(_all_keys)
        else:
            _key_cycle = None


def get_next_groq_api_key() -> str:
    """
    Return the next Groq API key in round-robin order.
    Thread-safe.
    """
    global _key_cycle
    with _lock:
        if _key_cycle is None:
            _initialize_keys()

        if _key_cycle is not None:
            return next(_key_cycle)

        # Fallback to direct env read
        return os.environ.get("GROQ_API_KEY", "")


def get_total_keys_count() -> int:
    """Return the total number of configured API keys."""
    global _all_keys
    with _lock:
        if not _all_keys:
            _initialize_keys()
        return len(_all_keys)
