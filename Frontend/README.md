# Frontend

This folder contains the PLC-Guard React application, built with Vite. `src/App.jsx` owns page navigation and polls the backend for the latest analysis by PLC. Pages and components render the overview, tank information, installation flow, analysis results, audit log, settings, and plant map. `src/data/tanks.js` holds the current sample tank metadata and maps backend risk levels to the existing status labels.

The frontend calls the FastAPI backend through `src/api.js`. It uses `VITE_API_BASE_URL` when set and otherwise requests `http://127.0.0.1:8000`. Copy `.env.example` to `.env.local` to configure another local API URL. Keep real secrets out of environment files committed to Git.

## Run

From this folder:

```powershell
npm ci
npm run dev -- --host 127.0.0.1 --strictPort
```

Open the local URL printed by Vite. Run a production build with `npm run build`; run ESLint with `npm run lint`.

The backend is not needed for the React shell to load, but live status and analysis require a reachable API and a fresh analysis for the corresponding PLC. Missing, failed, or stale analysis is rendered as unavailable rather than replaced with a hardcoded risk status.
