"""PLC Code Guard fetcher. Other parts of the project use it like this:

    from fetcher import fetch_all, load_plcs
    results = fetch_all(load_plcs())        # {"PLC-1": FetchResult(...), ...}
"""
import json

from .core import fetch_all, fetch_one
from .models import FetchResult


def load_plcs(path: str = "plcs.json") -> dict:
    with open(path) as f:
        return json.load(f)


__all__ = ["fetch_all", "fetch_one", "load_plcs", "FetchResult"]