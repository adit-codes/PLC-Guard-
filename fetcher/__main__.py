"""Watch every PLC:   python3 -m fetcher
Prints a line per PLC every 30 seconds and submits each successful source to the backend."""
import json
import os
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from . import fetch_all, load_plcs

POLL_INTERVAL_SECONDS = 30
BACKEND_URL = os.getenv("PLC_GUARD_BACKEND_URL", "http://127.0.0.1:8000").rstrip("/")
BACKEND_TIMEOUT_SECONDS = 10


def send_to_backend(source_code: str, plc_name: str) -> None:
    """POST freshly fetched ST source; keep polling if the backend is unavailable."""
    payload = json.dumps({"source_code": source_code, "plc": plc_name}).encode("utf-8")
    request = Request(
        f"{BACKEND_URL}/api/program",
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=BACKEND_TIMEOUT_SECONDS) as response:
            print(f"{plc_name}  BACKEND {response.status} {response.read().decode('utf-8')}")
    except (HTTPError, URLError, TimeoutError, OSError) as error:
        print(f"{plc_name}  BACKEND ERROR {error}")

plcs = load_plcs()
last_hash = {}          # plc -> fingerprint we saw last time
failures = {}           # plc -> failed reads in a row

print("Watching", ", ".join(plcs), "- press Ctrl+C to stop")
while True:
    cycle_started = time.monotonic()
    for name, r in fetch_all(plcs).items():
        if r.ok:
            # Failed reads do not reuse or submit a previously fetched source.
            send_to_backend(r.code, name)
            if name in last_hash and last_hash[name] != r.code_hash:
                print(f"🚨 {name}: PROGRAM CHANGED  {last_hash[name][:12]} -> {r.code_hash[:12]}")
            if failures.get(name, 0) >= 3:
                print(f"✅ {name}: back online")
            last_hash[name], failures[name] = r.code_hash, 0
            print(f"{name}  OK   {r.latency_ms:>4} ms  hash {r.code_hash[:12]}  {r.readings}")
        else:
            failures[name] = failures.get(name, 0) + 1
            if failures[name] == 3:                     # say it ONCE, not every 30 seconds
                print(f"🔴 {name}: OFFLINE ({r.error}: {r.error_detail})")
            print(f"{name}  FAIL {r.latency_ms:>4} ms  {r.error}")
    time.sleep(max(0, POLL_INTERVAL_SECONDS - (time.monotonic() - cycle_started)))
