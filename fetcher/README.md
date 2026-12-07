# Fetcher

The fetcher reads a PLC's active Structured Text file from its configured OpenPLC Docker container and reads configured tags over Modbus TCP. It validates the result, records a source hash, and posts successful source readings to the FastAPI backend. Failed reads are reported and are not resubmitted from a previous cycle.

## Configuration

Run the module from the repository root because `load_plcs()` reads `plcs.json` relative to the current working directory. Each entry identifies the connector type, container, Modbus host/port, timeout, and tag-to-address mapping. The current example defines one OpenPLC controller, `PLC-1`.

The connector reads `/workdir/webserver/active_program`, then the named file from `/workdir/webserver/st_files/`. The path is specific to the OpenPLC image used by this project. Modbus address support in the connector currently covers `%MW` registers and `%QX` coils.

## Run

Start the backend first, then run from the repository root:

```powershell
$env:PLC_GUARD_BACKEND_URL = 'http://127.0.0.1:8000'
python -u -m fetcher
```

The fetch cycle is scheduled every 30 seconds. Each successful source is sent to `POST /api/program` as JSON with `plc` and `source_code` fields. The backend requires a saved trusted baseline for that PLC before it can return analysis. `pymodbus` is used for the Modbus connection and is listed in `backend/requirements.txt`.
