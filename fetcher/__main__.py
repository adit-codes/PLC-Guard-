"""Watch every PLC:   python3 -m fetcher
Prints a line per PLC every 2 seconds, and shouts when a program changes or a PLC goes silent."""
import time

from . import fetch_all, load_plcs

plcs = load_plcs()
last_hash = {}          # plc -> fingerprint we saw last time
failures = {}           # plc -> failed reads in a row

print("Watching", ", ".join(plcs), "- press Ctrl+C to stop")
while True:
    for name, r in fetch_all(plcs).items():
        if r.ok:
            if name in last_hash and last_hash[name] != r.code_hash:
                print(f"🚨 {name}: PROGRAM CHANGED  {last_hash[name][:12]} -> {r.code_hash[:12]}")
            if failures.get(name, 0) >= 3:
                print(f"✅ {name}: back online")
            last_hash[name], failures[name] = r.code_hash, 0
            print(f"{name}  OK   {r.latency_ms:>4} ms  hash {r.code_hash[:12]}  {r.readings}")
        else:
            failures[name] = failures.get(name, 0) + 1
            if failures[name] == 3:                     # say it ONCE, not every 2 seconds
                print(f"🔴 {name}: OFFLINE ({r.error}: {r.error_detail})")
            print(f"{name}  FAIL {r.latency_ms:>4} ms  {r.error}")
    time.sleep(2)