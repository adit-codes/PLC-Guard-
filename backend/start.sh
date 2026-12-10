#!/bin/sh
set -e
uvicorn fake_plc:app --host 127.0.0.1 --port 8001 &
sleep 3
[ -f guard.db ] || python first_time_setup.py
python monitor.py &
exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-10000}
