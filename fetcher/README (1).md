# PLC Code Guard: setup guide

This gets the **fetcher** running on your laptop: OpenPLC (a real PLC runtime) in Docker, a pretend water tank, and the fetcher watching it. It takes about 30–45 minutes the first time, mostly waiting for Docker.

---

## 1. Install these first

| Tool | Get it from | Check it works |
|---|---|---|
| Python 3.10 or newer | python.org (Windows: tick **"Add Python to PATH"**) | `python3 --version` (Windows: `python --version`) |
| Docker Desktop | docker.com (Windows: allow **WSL 2** if asked) | `docker --version` |
| Git | git-scm.com | `git --version` |

Open Docker Desktop once and leave it running.

> **Windows users:** everywhere below, type `python` instead of `python3`.

---

## 2. Get the project and its libraries

```
git clone <our repo link>
cd PLC-Guard
python3 -m venv venv
```

Switch on the virtual environment. **Do this in every new terminal window.**

- Mac / Linux: `source venv/bin/activate`
- Windows: `venv\Scripts\activate`

You should see `(venv)` at the start of the line. Then:

```
pip install -r requirements.txt
```

---

## 3. Start OpenPLC (once, 10–20 min)

Do this **outside** the PLC-Guard folder:

```
cd ..
git clone https://github.com/thiagoralves/OpenPLC_v3.git
cd OpenPLC_v3
docker build -t openplc:v3 .
docker run -d --privileged -p 8080:8080 -p 502:502 --name openplc openplc:v3
```

Next time, you only need `docker start openplc`.

---

## 4. Load the tank program into OpenPLC

1. Open **http://localhost:8080** and log in: user `openplc`, password `openplc`
2. **Settings**: make sure **Enable Modbus Server** is ticked, port **502**, then **Save changes**
3. **Programs → Upload Program**: choose `PLC-Guard/programs/tank_openplc.st` → **Upload Program** → **Launch program**
4. Wait for **"Compilation finished successfully"** → **Go to Dashboard** → **Start PLC**
5. The top bar must say **Running**

> Every time you upload a program, OpenPLC **stops** the PLC. Always press **Start PLC** afterwards.

Check it from the terminal:

```
docker exec openplc cat /workdir/webserver/active_program
```

It should print a number like `482913.st` (not `blank_program.st`).

---

## 5. Run it

Go back to the `PLC-Guard` folder. You need **two terminals**, with the venv switched on in both.

**Terminal 1: the backend API** (from the repository root)
```
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

**Terminal 2: the pretend tank**
```
python3 tank_sim.py
```
The level goes up and down. The pump switches OFF above 90% and ON below 20%.

**Terminal 3: the fetcher**
```
python3 -m fetcher
```
The fetcher reads the active program and live values every 30 seconds, then submits each successful ST read to the backend. The default backend URL is `http://127.0.0.1:8000`; set `PLC_GUARD_BACKEND_URL` to override it (for example, `http://localhost:8000`).

### Quick demo
- **Change the program:** edit a comment in `programs/tank_openplc.st`, upload it again (step 4) → the fetcher prints `🚨 PROGRAM CHANGED`
- **PLC down:** `docker stop openplc` → failed reads are reported at the next 30-second poll (the fetcher keeps running)
- **PLC back:** `docker start openplc`, press **Start PLC** → `✅ back online`. Restart `tank_sim.py` too.

---

## 6. Using the fetcher in your own code

```python
from fetcher import fetch_all, load_plcs

for plc, r in fetch_all(load_plcs()).items():
    if r.ok:
        r.code        # program text
        r.code_hash   # fingerprint: changes whenever the program changes
        r.readings    # live values, e.g. {"tank_level": 63, "pump": True}
    else:
        r.error       # "unreachable", "timeout", "bad_reply", "not_supported", "unknown"
```

PLC settings (address, Modbus port, which variables to read) are in `plcs.json`.

The fetcher posts JSON to `POST /api/program`:

```json
{"source_code":"PROGRAM ... END_PROGRAM"}
```

The backend parses the supplied string and returns `{"status":"success","parsed":true,...}`. Invalid or empty ST is rejected with an HTTP error; backend connection or parse failures do not stop later fetch cycles.

---

## 7. If something goes wrong

| You see | Fix |
|---|---|
| `No module named ...` | You forgot `source venv/bin/activate` (no `(venv)` showing) |
| `can't open file ...` / `No such file` | You're in the wrong folder: `cd` into `PLC-Guard` |
| `Connection reset by peer` or `FAIL unreachable` | PLC is **stopped**: Dashboard → **Start PLC**. Also check Settings → Modbus is enabled |
| `No such container: openplc` | Run `docker start openplc` (or the `docker run` line in step 3 if you never created it) |
| `tank_sim.py` crashes | The PLC was stopped. Start it again, then rerun `tank_sim.py` |
| `zsh: bad pattern: [200~...` (Mac) | Copy-paste glitch: retype the command by hand |
| `dquote>` prompt | You pressed Enter in the middle of a command: paste commands as **one line** |
| Windows: `running scripts is disabled` | In PowerShell: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then activate again |
