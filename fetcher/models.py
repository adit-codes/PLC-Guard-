from dataclasses import dataclass
from typing import Optional


@dataclass
class FetchResult:
    # Always known, even when the read fails → required, so they go first
    plc: str
    ok: bool
    fetched_at: str
    latency_ms: int

    # Only known when the read works → optional
    code: Optional[str] = None
    code_hash: Optional[str] = None
    readings: Optional[dict] = None
    last_upload_from: Optional[str] = None
    last_upload_at: Optional[str] = None

    # Only known when the read fails → optional
    error: Optional[str] = None
    error_detail: Optional[str] = None