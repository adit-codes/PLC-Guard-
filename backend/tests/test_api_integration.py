from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import main


TRUSTED_SOURCE = "PROGRAM P VAR x : INT; END_VAR x := 1; END_PROGRAM"
LIVE_SOURCE = "PROGRAM P VAR x : INT; END_VAR x := 2; END_PROGRAM"


@pytest.fixture
def client_and_baselines(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "BASELINE_DIR", tmp_path / "approved")
    main.LATEST_ANALYSES.clear()
    return TestClient(main.app), tmp_path / "approved"


def upload_baseline(client, source=TRUSTED_SOURCE, filename="trusted.st", plc="PLC1"):
    return client.post(
        "/api/approved-program",
        data={"plc": plc},
        files={"approved_file": (filename, source.encode("utf-8"), "text/plain")},
    )


def test_upload_baseline_persists_and_live_source_returns_full_analysis(client_and_baselines):
    client, baseline_dir = client_and_baselines
    upload = upload_baseline(client)

    assert upload.status_code == 200
    assert upload.json()["status"] == "success"
    baseline_files = list(baseline_dir.glob("*.st"))
    assert len(baseline_files) == 1
    trusted_bytes = baseline_files[0].read_bytes()
    assert trusted_bytes == TRUSTED_SOURCE.encode("utf-8")

    result = client.post(
        "/api/program",
        json={"plc": "PLC-1", "source_code": LIVE_SOURCE},
    )
    assert result.status_code == 200
    payload = result.json()
    assert payload["comparison"]["summary"]["total_changes"] > 0
    assert "control_flow_graph" in payload
    assert "data_dependency_graph" in payload
    assert "security_findings" in payload
    assert "risk_assessment" in payload
    assert baseline_files[0].read_bytes() == trusted_bytes

    latest = client.get("/api/analysis/latest", params={"plc": "PLC-1"})
    assert latest.status_code == 200
    assert latest.json()["analyzed_at"] == payload["analyzed_at"]


def test_repeated_live_updates_never_replace_trusted_baseline(client_and_baselines):
    client, baseline_dir = client_and_baselines
    assert upload_baseline(client).status_code == 200
    baseline_file = next(baseline_dir.glob("*.st"))
    original_baseline = baseline_file.read_bytes()

    for source in (LIVE_SOURCE, LIVE_SOURCE.replace("x := 2", "x := 3")):
        response = client.post(
            "/api/program",
            json={"plc": "PLC1", "source_code": source},
        )
        assert response.status_code == 200
        assert baseline_file.read_bytes() == original_baseline


def test_invalid_live_source_clears_old_latest_analysis(client_and_baselines):
    client, _ = client_and_baselines
    assert upload_baseline(client).status_code == 200
    assert client.post(
        "/api/program",
        json={"plc": "PLC1", "source_code": LIVE_SOURCE},
    ).status_code == 200

    invalid = client.post(
        "/api/program",
        json={"plc": "PLC1", "source_code": "invalid ST"},
    )
    latest = client.get("/api/analysis/latest", params={"plc": "PLC1"})

    assert invalid.status_code == 422
    assert latest.status_code == 404


def test_live_source_without_trusted_baseline_is_rejected(client_and_baselines):
    client, _ = client_and_baselines
    response = client.post(
        "/api/program",
        json={"plc": "PLC1", "source_code": LIVE_SOURCE},
    )
    assert response.status_code == 409


@pytest.mark.parametrize(
    ("filename", "content", "expected_status"),
    [
        ("trusted.txt", TRUSTED_SOURCE.encode(), 400),
        ("trusted.st", b"", 400),
        ("trusted.st", b"\xff", 400),
        ("trusted.st", b"not valid ST", 422),
        ("trusted.st", b"x" * 1_000_001, 413),
    ],
)
def test_invalid_baseline_uploads_are_rejected_without_writing(
    client_and_baselines, filename, content, expected_status
):
    client, baseline_dir = client_and_baselines
    response = client.post(
        "/api/approved-program",
        data={"plc": "PLC1"},
        files={"approved_file": (filename, content, "application/octet-stream")},
    )
    assert response.status_code == expected_status
    assert not baseline_dir.exists() or not list(baseline_dir.glob("*.st"))


def test_existing_analyze_endpoint_still_accepts_two_program_uploads(client_and_baselines):
    client, _ = client_and_baselines
    response = client.post(
        "/api/analyze",
        files={
            "approved_file": ("approved.st", TRUSTED_SOURCE.encode(), "text/plain"),
            "current_file": ("current.st", LIVE_SOURCE.encode(), "text/plain"),
        },
    )
    assert response.status_code == 200
    assert response.json()["status"] == "success"
