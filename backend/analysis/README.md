# Backend analysis

This package contains the existing AST comparison, CFG/DDG construction, logic-change checks, and risk calculation used by `backend/main.py`.

- `compare.py` aligns AST nodes and reports additions, deletions, and modifications.
- `ast_graph.py` builds control-flow and data-dependency graphs from the parsed AST.
- `logic_bomb.py` contains the current threshold-change and assignment-pattern checks.
- `risk.py` maps comparison changes and findings to the implemented risk levels.

These are static heuristics for review; they do not execute ST or certify PLC safety.
