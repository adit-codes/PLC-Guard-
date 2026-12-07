
import hashlib
import os
import tempfile
from pathlib import Path
from tempfile import TemporaryDirectory
from datetime import datetime, timezone

import networkx as nx

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from plc.parser import parse_plc_file, parse_plc_source

from analysis.compare import compare_programs
from analysis.ast_graph import (
    build_control_flow_graph,
    build_data_dependency_graph
)
from analysis.logic_bomb import analyze_logic_bombs
from analysis.risk import calculate_risk


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="PLC Code Guard API",
    description="PLC Code Change Detection and Security Analysis",
    version="1.0.0"
)

BACKEND_DIR = Path(__file__).resolve().parent
BASELINE_DIR = BACKEND_DIR / "data" / "approved"
MAX_PROGRAM_BYTES = 1_000_000
LATEST_ANALYSES = {}


def canonical_plc_id(plc: str) -> str:
    """Normalize display IDs such as PLC-1 and PLC1 to the same safe key."""
    if not isinstance(plc, str) or len(plc) > 100:
        raise HTTPException(status_code=400, detail="PLC identifier is invalid.")
    normalized = "".join(character for character in plc.casefold() if character.isalnum())
    if not normalized:
        raise HTTPException(status_code=400, detail="PLC identifier is invalid.")
    return normalized


def baseline_path_for(plc: str) -> Path:
    key = canonical_plc_id(plc)
    filename = hashlib.sha256(key.encode("utf-8")).hexdigest() + ".st"
    return BASELINE_DIR / filename


def analyze_source_against_baseline(source_code: str, plc: str):
    baseline_path = baseline_path_for(plc)
    if not baseline_path.is_file():
        raise HTTPException(
            status_code=409,
            detail=f"No trusted ST baseline has been uploaded for PLC {plc}.",
        )

    try:
        approved_source = baseline_path.read_text(encoding="utf-8")
        approved_ast = parse_plc_source(approved_source, source_name="approved.st")
        current_ast = parse_plc_source(source_code, source_name="active_program.st")
    except Exception as error:
        raise HTTPException(status_code=422, detail=f"PLC parsing failed: {error}") from error

    comparison_report = compare_programs(approved_ast, current_ast)
    cfg = build_control_flow_graph(current_ast)
    ddg = build_data_dependency_graph(current_ast)
    security_report = analyze_logic_bombs(approved_ast, current_ast)
    risk_report = calculate_risk(security_report, comparison_report)
    analyzed_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
    return {
        "status": "success",
        "parsed": True,
        "root": "start",
        "plc": plc,
        "analyzed_at": analyzed_at,
        "comparison": comparison_report,
        "control_flow_graph": serialize_graph(cfg),
        "data_dependency_graph": serialize_graph(ddg),
        "security_findings": security_report,
        "risk_assessment": risk_report,
    }

@app.get("/")
def root():
    return {
        "project": "PLC Code Guard",
        "status": "running",
        "message": "PLC Code Guard API is operational.",
        "documentation": "/docs",
        "health_check": "/api/health"
    }

# Allow frontend communication during development.
# Restrict origins when deploying the final application.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


# --------------------------------------------------
# GRAPH SERIALIZATION
# --------------------------------------------------

def serialize_graph(graph):
    """
    Convert a NetworkX graph into JSON-compatible data.
    """

    nodes = []

    for node, attributes in graph.nodes(data=True):
        nodes.append({
            "id": str(node),
            **attributes
        })

    edges = []

    if graph.is_multigraph():

        for source, target, key, attributes in graph.edges(
            keys=True,
            data=True
        ):
            edges.append({
                "source": str(source),
                "target": str(target),
                "key": key,
                **attributes
            })

    else:

        for source, target, attributes in graph.edges(data=True):
            edges.append({
                "source": str(source),
                "target": str(target),
                **attributes
            })

    return {
        "nodes": nodes,
        "edges": edges,
        "node_count": graph.number_of_nodes(),
        "edge_count": graph.number_of_edges()
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/api/health")
def health_check():

    return {
        "status": "running",
        "message": "PLC Code Guard backend is operational."
    }


# --------------------------------------------------
# PLC CODE ANALYSIS
# --------------------------------------------------

class ProgramSource(BaseModel):
    source_code: str
    plc: str = "PLC-1"


@app.post("/api/approved-program")
async def upload_approved_program(
    approved_file: UploadFile = File(...),
    plc: str = Form("PLC-1"),
):
    """Validate and persist the trusted baseline for one PLC."""
    if not approved_file.filename or not approved_file.filename.lower().endswith(".st"):
        raise HTTPException(status_code=400, detail="Approved file must be a .st file.")

    content = await approved_file.read(MAX_PROGRAM_BYTES + 1)
    if not content:
        raise HTTPException(status_code=400, detail="Approved ST file must not be empty.")
    if len(content) > MAX_PROGRAM_BYTES:
        raise HTTPException(status_code=413, detail="Approved ST file exceeds the 1 MB limit.")

    try:
        source_code = content.decode("utf-8")
        if not source_code.strip():
            raise HTTPException(status_code=400, detail="Approved ST file must not be empty.")
        parse_plc_source(source_code, source_name=approved_file.filename)
        path = baseline_path_for(plc)
    except HTTPException:
        raise
    except UnicodeDecodeError as error:
        raise HTTPException(status_code=400, detail="Approved ST file must use UTF-8 encoding.") from error
    except Exception as error:
        raise HTTPException(status_code=422, detail=f"Approved ST file is invalid: {error}") from error

    path.parent.mkdir(parents=True, exist_ok=True)
    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, suffix=".st", delete=False) as temporary:
            temp_path = Path(temporary.name)
            temporary.write(content)
        os.replace(temp_path, path)
        LATEST_ANALYSES.pop(canonical_plc_id(plc), None)
    finally:
        if temp_path is not None and temp_path.exists():
            temp_path.unlink()

    return {
        "status": "success",
        "plc": plc,
        "filename": Path(approved_file.filename).name,
        "sha256": hashlib.sha256(content).hexdigest(),
    }


@app.post("/api/program")
async def receive_active_program(program: ProgramSource):
    """Parse one active ST program received from the fetcher."""
    plc_key = canonical_plc_id(program.plc)
    LATEST_ANALYSES.pop(plc_key, None)
    if not program.source_code.strip():
        raise HTTPException(status_code=400, detail="ST source must not be empty.")
    if len(program.source_code.encode("utf-8")) > 1_000_000:
        raise HTTPException(status_code=413, detail="ST source exceeds the 1 MB limit.")

    result = analyze_source_against_baseline(program.source_code, program.plc)
    LATEST_ANALYSES[plc_key] = result
    return result


@app.get("/api/analysis/latest")
def get_latest_analysis(plc: str = "PLC-1"):
    """Return the latest live-program analysis for one PLC."""
    key = canonical_plc_id(plc)
    if not baseline_path_for(plc).is_file():
        raise HTTPException(
            status_code=409,
            detail=f"No trusted ST baseline has been uploaded for PLC {plc}.",
        )
    result = LATEST_ANALYSES.get(key)
    if result is None:
        raise HTTPException(status_code=404, detail=f"No live analysis is available for PLC {plc} yet.")
    return result

@app.post("/api/analyze")
async def analyze_plc_programs(
    approved_file: UploadFile = File(...),
    current_file: UploadFile = File(...)
):

    # Validate uploaded file types.
    if not approved_file.filename or not approved_file.filename.lower().endswith(".st"):
        raise HTTPException(
            status_code=400,
            detail="Approved file must be a .st file."
        )

    if not current_file.filename or not current_file.filename.lower().endswith(".st"):
        raise HTTPException(
            status_code=400,
            detail="Current file must be a .st file."
        )

    try:

        # Use a temporary directory for uploaded programs.
        with TemporaryDirectory() as temp_directory:

            approved_path = Path(temp_directory) / "approved.st"
            current_path = Path(temp_directory) / "current.st"

            approved_content = await approved_file.read()
            current_content = await current_file.read()

            if not approved_content or not current_content:
                raise HTTPException(
                    status_code=400,
                    detail="Both PLC files must contain code."
                )

            # Save uploaded content temporarily.
            approved_path.write_bytes(approved_content)
            current_path.write_bytes(current_content)

            # ------------------------------------------
            # STEP 1: PARSE BOTH PLC PROGRAMS
            # ------------------------------------------

            approved_ast = parse_plc_file(approved_path)
            current_ast = parse_plc_file(current_path)

            # ------------------------------------------
            # STEP 2: COMPARE ASTS
            # ------------------------------------------

            comparison_report = compare_programs(
                approved_ast,
                current_ast
            )

            # ------------------------------------------
            # STEP 3: GENERATE CONTROL FLOW GRAPH
            # ------------------------------------------

            cfg = build_control_flow_graph(current_ast)

            # ------------------------------------------
            # STEP 4: GENERATE DATA DEPENDENCY GRAPH
            # ------------------------------------------

            ddg = build_data_dependency_graph(current_ast)

            # ------------------------------------------
            # STEP 5: DETECT SUSPICIOUS LOGIC
            # ------------------------------------------

            security_report = analyze_logic_bombs(
                approved_ast,
                current_ast
            )

            # ------------------------------------------
            # STEP 6: CALCULATE OVERALL RISK
            # ------------------------------------------

            risk_report = calculate_risk(
                security_report,
                comparison_report
            )

            # ------------------------------------------
            # STEP 7: PREPARE API RESPONSE
            # ------------------------------------------

            return {
                "status": "success",

                "comparison": comparison_report,

                "control_flow_graph": serialize_graph(cfg),

                "data_dependency_graph": serialize_graph(ddg),

                "security_findings": security_report,

                "risk_assessment": risk_report
            }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=422,
            detail=f"PLC analysis failed: {str(error)}"
        )

