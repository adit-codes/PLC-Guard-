
from pathlib import Path
from tempfile import TemporaryDirectory

import networkx as nx

from fastapi import FastAPI, UploadFile, File, HTTPException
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


@app.post("/api/program")
async def receive_active_program(program: ProgramSource):
    """Parse one active ST program received from the fetcher."""
    if not program.source_code.strip():
        raise HTTPException(status_code=400, detail="ST source must not be empty.")
    if len(program.source_code.encode("utf-8")) > 1_000_000:
        raise HTTPException(status_code=413, detail="ST source exceeds the 1 MB limit.")

    try:
        syntax_tree = parse_plc_source(program.source_code, source_name="active_program.st")
    except Exception as error:
        raise HTTPException(status_code=422, detail=f"ST parsing failed: {error}") from error

    return {"status": "success", "parsed": True, "root": str(syntax_tree.data)}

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

