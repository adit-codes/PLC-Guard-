"""The fetcher engine: read a PLC safely and ALWAYS return a FetchResult (never crash)."""
import hashlib
import time
from datetime import datetime, timezone

from .models import FetchResult
from .openplc_connector import FetchError, OpenPLCConnector

CONNECTORS = {"openplc": OpenPLCConnector}     # plcs.json "type" -> connector class
RETRYABLE = {"timeout", "unreachable"}         # worth one more try; others are not
MAX_PROGRAM_BYTES = 1_000_000


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def validate(code, readings):
    """Never trust what comes over the network: check its shape."""
    if not isinstance(code, str) or not code.strip():
        raise FetchError("bad_reply", "program is missing or empty")
    if len(code.encode()) > MAX_PROGRAM_BYTES:
        raise FetchError("bad_reply", "program is suspiciously large")
    for name, value in readings.items():
        if not isinstance(value, (int, float, bool)):
            raise FetchError("bad_reply", f"reading {name} has an unexpected type")


def fetch_one(plc: str, config: dict, retries: int = 1) -> FetchResult:
    """Read one PLC. Problems come back as ok=False with an error word, never as a crash."""
    started = time.perf_counter()
    connector_class = CONNECTORS.get(config.get("type"))
    error = FetchError("not_supported", f"no connector for type {config.get('type')!r}")

    for attempt in range(retries + 1):
        if connector_class is None:
            break
        try:
            code, readings, up_from, up_at = connector_class(config, config.get("timeout", 3.0)).read()
            validate(code, readings)
            return FetchResult(
                plc=plc, ok=True, fetched_at=now(),
                latency_ms=round((time.perf_counter() - started) * 1000),
                code=code, code_hash=hashlib.sha256(code.encode()).hexdigest(),
                readings=readings, last_upload_from=up_from, last_upload_at=up_at)
        except FetchError as e:
            error = e
        except Exception as e:                    # a bug must never crash the monitor
            error = FetchError("unknown", repr(e))
        if error.category not in RETRYABLE:
            break                                 # e.g. bad data won't fix itself
        time.sleep(0.3)

    return FetchResult(plc=plc, ok=False, fetched_at=now(),
                       latency_ms=round((time.perf_counter() - started) * 1000),
                       error=error.category, error_detail=error.detail)

def fetch_all(plcs: dict) -> dict:
    """Read EVERY PLC at the same time, so one slow PLC never delays the others.
    Returns {plc_name: FetchResult}."""
    from concurrent.futures import ThreadPoolExecutor
    if not plcs:
        return {}
    with ThreadPoolExecutor(max_workers=min(32, len(plcs))) as pool:
        futures = {name: pool.submit(fetch_one, name, config) for name, config in plcs.items()}
        return {name: future.result() for name, future in futures.items()}