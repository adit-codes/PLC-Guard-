# PLC-Guard

PLC-Guard is a local development project for comparing IEC 61131-3 Structured Text (ST) programs and reviewing changes to PLC logic. It combines an ST parser and static analysis API, an OpenPLC Docker fetcher, and a React dashboard.

## What it does

- Parses supported ST program declarations, assignments, conditions, mapped declarations (`AT %MW...` and `AT %QX...`), and OpenPLC configuration sections.
- Compares an approved AST with a current AST and reports added, deleted, and modified nodes.
- Builds control-flow and data-dependency graphs from the parsed program.
- Runs the implemented logic-change checks and calculates a risk level from comparison changes and findings.
- Stores a validated trusted baseline per PLC and analyzes fresh source posted by the fetcher.
- Reads the active ST file from an OpenPLC container and reads configured live tags over Modbus TCP.
- Displays latest backend analysis in the frontend. Tank statuses are associated with each tank's configured PLC ID.

The parser and analysis are intentionally limited to the grammar and checks implemented in `backend/plc/grammar.lark` and `backend/analysis/`. They are static analysis aids, not a PLC compiler, safety certification, or a substitute for validating a program on its target runtime.

## Architecture and data flow

```text
OpenPLC in Docker
  | active_program -> st_files/<active file>
  | Modbus TCP readings (configured tags)
  v
Fetcher (Docker exec + Modbus, 30-second polling)
  | POST /api/program { plc, source_code }
  v
FastAPI backend
  | validate source and load that PLC's trusted baseline
  | parse both ST programs; compare ASTs; build CFG/DDG; run checks and risk calculation
  v
GET /api/analysis/latest?plc=...
  v
React frontend (polls latest results every 5 seconds)
```

The fetcher sends source only after a successful read. Modbus readings are currently logged by the fetcher; the `/api/program` request contains the source and PLC ID, not those readings. Latest analysis is held in backend process memory, so it is empty after a backend restart until the fetcher submits a successful program again. The frontend marks missing, stale (older than 90 seconds), or unrecognized analysis as unavailable.

## Technology

- Backend: Python, FastAPI, Lark, NetworkX, pytest.
- Fetcher: Python, Docker CLI, `pymodbus` for Modbus TCP.
- Frontend: React, Vite, ESLint, Lucide icons, Leaflet packages.
- PLC runtime: OpenPLC in Docker; this repository does not contain an OpenPLC Dockerfile or Compose file.

## Requirements

- Python 3.11 is recommended.
- Node.js and npm versions supported by the Vite version in `Frontend/package.json`.
- Docker Desktop or another Docker Engine for OpenPLC.
- The OpenPLC image/container and a configured ST program for live acquisition.

## Local installation

From the repository root, create and activate a Python environment:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
```

If PowerShell does not allow activation, use `\.venv\Scripts\python.exe` directly in place of `python`.

Install frontend dependencies from the frontend folder:

```powershell
Set-Location Frontend
npm ci
```

`Frontend/.env.example` documents the frontend API URL. To override the default, copy it to `.env.local` and set `VITE_API_BASE_URL`, for example:

```powershell
Copy-Item .env.example .env.local
```

The default is `http://127.0.0.1:8000`. The fetcher uses `PLC_GUARD_BACKEND_URL` if set; otherwise it uses the same URL.

## OpenPLC setup

The fetcher configuration is in the root `plcs.json`. The current example targets a container named `openplc`, reads its active program marker at `/workdir/webserver/active_program`, reads the selected ST file from `/workdir/webserver/st_files/`, and connects to Modbus TCP on port 502.

If the image `openplc:v3` is available but the container has not been created, a basic local container can be started with:

```powershell
docker run -d --privileged -p 8080:8080 -p 502:502 --name openplc openplc:v3
```

Open `http://localhost:8080`, configure/enable the Modbus server, upload the intended program from `programs/`, compile it, and start the PLC runtime. Confirm the runtime is running before starting the fetcher. When the container already exists, use `docker start openplc`.

The approved baseline is a separate trusted input. Upload it through the application's trusted-program flow (or `POST /api/approved-program`) for the matching PLC ID. The backend stores it under `backend/data/approved/` using a normalized PLC ID hash. Do not use live source as a baseline unless it has been independently approved.

## Run locally

Start the components in separate PowerShell terminals.

1. OpenPLC:

   ```powershell
   docker start openplc
   ```

2. Backend, from the repository root:

   ```powershell
   Set-Location backend
   python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
   ```

3. Open a third terminal with the repository root as its working directory (the fetcher loads `plcs.json` relative to the current directory):

   ```powershell
   $env:PLC_GUARD_BACKEND_URL = 'http://127.0.0.1:8000'
   python -u -m fetcher
   ```

4. Frontend, in another terminal:

   ```powershell
   Set-Location Frontend
   npm run dev -- --host 127.0.0.1 --strictPort
   ```

   Open the local URL printed by Vite (normally `http://127.0.0.1:5173`). If Vite reports a stale process lock, close the old dev-server process first; as a one-off workaround, append `--bypass-lock` to the command.

The API health route is `GET /api/health`; interactive FastAPI documentation is at `/docs`.

## API workflow

| Endpoint | Purpose | Request |
|---|---|---|
| `POST /api/approved-program` | Validate and persist a trusted baseline | Multipart form: `approved_file` (`.st`) and optional `plc` (defaults to `PLC-1`) |
| `POST /api/program` | Analyze fresh source against that PLC's saved baseline | JSON: `{"plc":"PLC-1","source_code":"PROGRAM ... END_PROGRAM"}` |
| `GET /api/analysis/latest?plc=PLC-1` | Read the latest cached analysis for a PLC | Query parameter `plc` |
| `POST /api/analyze` | Existing one-shot analysis of two uploaded files | Multipart `approved_file` and `current_file` |
| `GET /api/health` | Check backend availability | No body |

Successful live analysis includes the comparison summary, serialized CFG and DDG, security findings, risk assessment, PLC ID, and `analyzed_at` timestamp. The backend rejects invalid source or a missing baseline instead of reporting a fabricated status.

## Project layout

```text
backend/                 FastAPI application, parser, analysis, tests, and baseline storage
  analysis/              AST comparison, graph generation, logic checks, and risk calculation
  plc/                   Lark grammar and ST parser
  simulation/            Backend-side simulation code
  tests/                 Parser and API integration tests
fetcher/                 Docker/OpenPLC and Modbus acquisition loop
Frontend/                React/Vite application and frontend assets
programs/                ST examples and OpenPLC program samples
plcs.json                Fetcher PLC/container/Modbus tag configuration
tank_sim.py              Modbus tank simulation helper
```

## Tests and checks

Run backend tests from the backend folder:

```powershell
Set-Location backend
python -m pytest -q
```

Check Python source syntax without running the server:

```powershell
python -c "import ast,pathlib; files=list(pathlib.Path('.').rglob('*.py')); [ast.parse(p.read_text(encoding='utf-8'), filename=str(p)) for p in files if 'venv' not in p.parts]; print(f'Parsed {len(files)} Python files')"
```

Build and lint the frontend from `Frontend/`:

```powershell
npm run build
npm run lint
```

Live Docker/Modbus acquisition requires a running OpenPLC container; parser and API tests use local test clients and do not prove that a real PLC is running.

## Current scope and limitations

- The supplied `plcs.json` currently contains a single OpenPLC entry (`PLC-1`). Other tank PLC IDs need their own actual acquisition configuration and trusted baselines before they can show live analysis.
- The latest-analysis cache is process-local and is regenerated by the fetcher after backend startup.
- Supported ST syntax is defined by the parser grammar and may not include every IEC 61131-3/OpenPLC construct.
- Docker setup is external to this repository; the project has no Compose file or Dockerfile.
- The UI contains sample tank metadata and local navigation; review it before using the dashboard as a plant control or safety system.
