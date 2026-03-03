"""
In-memory cache — no Redis required.
Thread-safe, TTL-aware dictionary cache.
Falls back gracefully: if anything fails, returns None (no caching).
"""
import json
import time
import threading
from typing import Any, Optional

_store: dict = {}
_lock = threading.Lock()


def cache_get(key: str) -> Optional[Any]:
    with _lock:
        entry = _store.get(key)
        if not entry:
            return None
        if entry['expires'] and time.time() > entry['expires']:
            del _store[key]
            return None
        return entry['value']


def cache_set(key: str, value: Any, ttl: int = 3600) -> None:
    with _lock:
        _store[key] = {
            'value': value,
            'expires': time.time() + ttl if ttl else None,
        }


def cache_delete(key: str) -> None:
    with _lock:
        _store.pop(key, None)


def cache_delete_pattern(pattern: str) -> None:
    """Delete all keys matching a prefix pattern (replaces Redis KEYS)."""
    prefix = pattern.replace('*', '')
    with _lock:
        to_delete = [k for k in _store if k.startswith(prefix)]
        for k in to_delete:
            del _store[k]


def cache_clear() -> None:
    with _lock:
        _store.clear()
