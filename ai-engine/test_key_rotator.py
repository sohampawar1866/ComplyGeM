"""
Unit and Concurrency Tests for Groq Key Rotator
Tests:
1. Multi-threaded key acquisition (concurrency safety)
2. Round-robin distribution across available keys
3. Rate-limit (429) cooldown tracking and automatic avoidance
4. Expiry of cooldown after specified duration
5. Key health status reporting
"""

import sys
import time
import threading
from pathlib import Path

# Add ai-engine to path
sys.path.insert(0, str(Path(__file__).parent))

from agents.key_rotator import (
    set_test_keys,
    mark_key_rate_limited,
    is_key_available,
    get_next_groq_api_key,
    get_total_keys_count,
    get_key_health_status,
)

def test_key_rotator():
    print("================================================================")
    print("  Testing Groq Key Rotator Concurrency & Cooldown Mechanics     ")
    print("================================================================\n")

    test_keys = ["gsk_test_key_alpha_1111", "gsk_test_key_beta_2222", "gsk_test_key_gamma_3333"]
    set_test_keys(test_keys)

    # 1. Test basic round-robin
    print("[Test 1/5] Testing sequential round-robin distribution...")
    k1 = get_next_groq_api_key()
    k2 = get_next_groq_api_key()
    k3 = get_next_groq_api_key()
    k4 = get_next_groq_api_key()

    assert k1 == test_keys[0], f"Expected {test_keys[0]}, got {k1}"
    assert k2 == test_keys[1], f"Expected {test_keys[1]}, got {k2}"
    assert k3 == test_keys[2], f"Expected {test_keys[2]}, got {k3}"
    assert k4 == test_keys[0], f"Expected wrap-around to {test_keys[0]}, got {k4}"
    print("  [PASS] Sequential round-robin cycling verified.")

    # 2. Test concurrent thread safety
    print("\n[Test 2/5] Testing thread safety under concurrent requests (30 worker threads)...")
    collected_keys = []
    lock = threading.Lock()

    def worker():
        key = get_next_groq_api_key()
        with lock:
            collected_keys.append(key)

    threads = [threading.Thread(target=worker) for _ in range(30)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()

    assert len(collected_keys) == 30, f"Expected 30 keys collected, got {len(collected_keys)}"
    for k in test_keys:
        count = collected_keys.count(k)
        assert count == 10, f"Expected 10 uses of {k}, got {count}"
    print("  [PASS] All 30 concurrent threads safely acquired keys in perfect balance (10 each).")

    # 3. Test 429 cooldown marking
    print("\n[Test 3/5] Testing rate limit (429) cooldown marking...")
    mark_key_rate_limited(test_keys[0], cooldown_seconds=3.0)
    health = get_key_health_status()
    assert health["total_keys"] == 3
    assert health["active_keys"] == 2
    assert health["cooldown_keys"] == 1
    assert not is_key_available(test_keys[0])
    print(f"  [PASS] Key {test_keys[0][:15]} marked in cooldown. Active: {health['active_keys']}, Cooldown: {health['cooldown_keys']}.")

    # 4. Ensure rate-limited key is skipped during rotation
    print("\n[Test 4/5] Verifying that cooling key is skipped during rotation...")
    cycled = [get_next_groq_api_key() for _ in range(4)]
    assert test_keys[0] not in cycled, f"Key {test_keys[0]} should not have been served while cooling!"
    assert all(k in [test_keys[1], test_keys[2]] for k in cycled)
    print("  [PASS] Cooling key was completely bypassed; only healthy keys were returned.")

    # 5. Test cooldown recovery after sleep
    print("\n[Test 5/5] Waiting for cooldown expiry (3.2s) and verifying recovery...")
    time.sleep(3.2)
    assert is_key_available(test_keys[0]), "Key should be available after cooldown elapsed"
    health_after = get_key_health_status()
    assert health_after["active_keys"] == 3
    assert health_after["cooldown_keys"] == 0
    print("  [PASS] Key successfully auto-recovered from cooldown. Active: 3/3.")

    print("\n================================================================")
    print("  All Groq Key Rotator Tests Passed (5/5)!                      ")
    print("================================================================")
    return True

if __name__ == "__main__":
    test_key_rotator()
