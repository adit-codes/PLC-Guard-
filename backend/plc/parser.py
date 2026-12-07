
import re
from pathlib import Path

from lark import Lark
from lark.exceptions import UnexpectedInput

BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_DIR = BACKEND_DIR.parent

PROGRAM_DIR = PROJECT_DIR / "programs"
GRAMMAR_FILE = Path(__file__).parent / "grammar.lark"

with open(GRAMMAR_FILE, "r", encoding="utf-8") as file:
    grammar = file.read()

plc_parser = Lark(
    grammar,
    parser="lalr",
    start="start"
)


def remove_comments(source_code):
    """Remove Structured Text block comments."""
    return re.sub(
        r"\(\*.*?\*\)",
        "",
        source_code,
        flags=re.DOTALL
    )


def parse_plc_file(file_path):
    file_path = Path(file_path)

    with open(file_path, "r", encoding="utf-8") as file:
        source_code = file.read()

    return parse_plc_source(source_code, source_name=file_path.name)


def parse_plc_source(source_code, source_name="<source>"):
    """Parse Structured Text supplied directly as a string."""
    if not isinstance(source_code, str) or not source_code.strip():
        raise ValueError("PLC source must be a non-empty string")

    source_code = remove_comments(source_code)

    try:
        syntax_tree = plc_parser.parse(source_code)
        return syntax_tree

    except UnexpectedInput as error:
        print(f"\nParsing failed: {source_name}")
        print(f"Line: {error.line}, Column: {error.column}")
        print(error.get_context(source_code))
        raise

    except Exception as error:
        print(f"\nParsing failed: {source_name}")
        print(error)
        raise


if __name__ == "__main__":

    approved_file = PROGRAM_DIR / "approved.st"
    current_file = PROGRAM_DIR / "current.st"

    print("\n========== APPROVED PLC PROGRAM ==========")
    approved_ast = parse_plc_file(approved_file)
    print(approved_ast.pretty())

    print("\n========== CURRENT PLC PROGRAM ==========")
    current_ast = parse_plc_file(current_file)
    print(current_ast.pretty())

    print("\nBoth PLC programs parsed successfully!")
