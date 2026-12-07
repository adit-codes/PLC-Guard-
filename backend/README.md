# Backend

This folder contains the FastAPI service, the PLC parser and analysis modules, local tests, and per-PLC trusted-baseline storage. `main.py` defines the API and coordinates parsing, comparison, graph generation, security checks, and risk assessment. Baselines are persisted under `data/approved/`; latest live analyses are cached in memory for the lifetime of the backend process.

## Run

From this folder, with the project Python environment active:

```powershell
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Useful routes are `GET /api/health`, `POST /api/approved-program`, `POST /api/program`, `GET /api/analysis/latest`, and the existing two-file `POST /api/analyze`. The parser and API tests are in `tests/`; run them here with `python -m pytest -q`.

The frontend and fetcher connect to this service at `http://127.0.0.1:8000` by default. Restarting the backend clears the in-memory latest-analysis cache; a fresh fetcher submission repopulates it. Keep `data/approved/` as local trusted input and do not replace its contents with live Docker source.
