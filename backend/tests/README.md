# Backend tests

This directory contains pytest coverage for the Structured Text parser, declaration addresses/configuration, graph/comparison behavior, and FastAPI upload/live-analysis contracts. API tests use FastAPI's local test client and temporary baseline directories; they do not need Docker or a live PLC.

Run from `backend/` with `python -m pytest -q`.
