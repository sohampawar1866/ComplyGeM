"""
agents/key_rotator.py

Thread-safe Groq API Key Pool & Rotator.
Reads GROQ_API_KEYS (comma-separated) or GROQ_API_KEY from environment.
Distributes keys round-robin across worker threads to avoid single-key TPM rate limits.
Includes rate-limit (429) cooldown tracking to automatically skip temporarily exhausted keys.
"""

from __future__ import annotations

import itertools
import os
import threading
import time
from typing import Dict, List, Optional
from pathlib import Path
from dotenv import load_dotenv

_ROOT_ENV = Path(__file__).resolve().parent.parent.parent / ".env"
if _ROOT_ENV.exists():
    load_dotenv(_ROOT_ENV)
else:
    load_dotenv()

_lock = threading.RLock()
_key_cycle: Optional[itertools.cycle] = None
_all_keys: List[str] = []
_key_cooldowns: Dict[str, float] = {}  # key -> epoch timestamp when cooldown expires


def _initialize_keys(custom_keys: Optional[List[str]] = None) -> None:
    global _key_cycle, _all_keys
    with _lock:
        if custom_keys is not None:
            collected = custom_keys
        else:
            keys_str = os.environ.get("GROQ_API_KEYS", "").strip()
            single_key = os.environ.get("GROQ_API_KEY", "").strip()

            collected: List[str] = []
            if keys_str:
                collected.extend([k.strip() for k in keys_str.split(",") if k.strip()])
            elif single_key:
                collected.extend([k.strip() for k in single_key.split(",") if k.strip()])

        # Remove duplicates preserving order
        seen = set()
        _all_keys = [k for k in collected if not (k in seen or seen.add(k))]

        if _all_keys:
            _key_cycle = itertools.cycle(_all_keys)
        else:
            _key_cycle = None


def set_test_keys(keys: List[str]) -> None:
    """Inject keys dynamically for test harnesses and simulations."""
    with _lock:
        _key_cooldowns.clear()
        _initialize_keys(custom_keys=keys)


def mark_key_rate_limited(key: str, cooldown_seconds: float = 60.0) -> None:
    """Temporarily put a key into cooldown when a 429 or quota limit is encountered."""
    with _lock:
        if key:
            _key_cooldowns[key] = time.time() + cooldown_seconds


def is_key_available(key: str) -> bool:
    """Check whether a key is currently not in cooldown."""
    with _lock:
        exp = _key_cooldowns.get(key, 0.0)
        return time.time() >= exp


def get_next_groq_api_key() -> str:
    """
    Return the next available Groq API key in round-robin order.
    Skips keys currently under active rate-limit cooldown.
    Thread-safe.
    """
    global _key_cycle
    with _lock:
        if _key_cycle is None:
            _initialize_keys()

        if not _all_keys:
            return os.environ.get("GROQ_API_KEY", "")

        now = time.time()
        # Clean up expired cooldowns
        expired = [k for k, exp in _key_cooldowns.items() if now >= exp]
        for k in expired:
            _key_cooldowns.pop(k, None)

        # Attempt round-robin among healthy keys
        attempts = len(_all_keys)
        for _ in range(attempts):
            candidate = next(_key_cycle)
            if is_key_available(candidate):
                return candidate

        # If all keys are currently in cooldown, return the candidate nearest to expiration
        best_key = min(_all_keys, key=lambda k: _key_cooldowns.get(k, 0.0))
        return best_key


def get_total_keys_count() -> int:
    """Return the total number of configured API keys."""
    global _all_keys
    with _lock:
        if not _all_keys:
            _initialize_keys()
        return len(_all_keys)


def get_key_health_status() -> Dict[str, any]:
    """Return key pool diagnostic metrics."""
    global _all_keys, _key_cooldowns
    with _lock:
        if not _all_keys:
            _initialize_keys()

        now = time.time()
        active_count = sum(1 for k in _all_keys if _key_cooldowns.get(k, 0.0) <= now)
        cooldown_count = len(_all_keys) - active_count

        return {
            "total_keys": len(_all_keys),
            "active_keys": active_count,
            "cooldown_keys": cooldown_count,
            "has_keys": len(_all_keys) > 0,
        }
