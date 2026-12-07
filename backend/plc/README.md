# PLC parser

This package owns the Lark grammar and parser for the ST source used by the backend. `grammar.lark` defines accepted syntax; `parser.py` exposes parsing from a file or source string and removes block comments before parsing.

The grammar covers the currently implemented declarations, supported data types and expressions, IF/ELSIF/ELSE statements, OpenPLC `AT` locations (`%MW` and `%QX` forms), and the separate trailing configuration section. It is not a complete IEC 61131-3 grammar. Parser regression tests live in `backend/tests/`.
