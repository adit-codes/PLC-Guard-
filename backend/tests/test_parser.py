from pathlib import Path

import pytest
from lark import Token, Tree
from lark.exceptions import UnexpectedInput

from plc.parser import parse_plc_file, parse_plc_source
from analysis.ast_graph import (
    build_control_flow_graph,
    build_data_dependency_graph,
)
from analysis.compare import compare_programs


PROJECT_ROOT = Path(__file__).resolve().parents[2]
TANK_PROGRAM = PROJECT_ROOT / "programs" / "tank_openplc.st"


def declaration_source(declaration):
    return f"PROGRAM P VAR {declaration} END_VAR END_PROGRAM"


def declarations(ast):
    return list(ast.find_data("declaration"))


def test_ordinary_declaration_keeps_existing_ast_shape():
    ast = parse_plc_source(declaration_source("level : INT;"))
    declaration = declarations(ast)[0]

    assert declaration.children[0] == "level"
    assert all(
        not (isinstance(child, Token) and child.type in {"AT", "PLC_ADDRESS"})
        for child in declaration.children
    )


@pytest.mark.parametrize("address", ["%MW0", "%QX0.0"])
def test_openplc_mapped_declaration_retains_address_tokens(address):
    ast = parse_plc_source(
        declaration_source(f"signal AT {address} : BOOL;")
    )
    declaration = declarations(ast)[0]
    address_tokens = [
        child for child in declaration.children
        if isinstance(child, Token) and child.type == "PLC_ADDRESS"
    ]

    assert [str(token) for token in address_tokens] == [address]
    assert any(
        isinstance(child, Token) and child.type == "AT"
        for child in declaration.children
    )


def test_initializer_is_supported_with_and_without_mapping():
    for declaration in (
        "level : INT := 10;",
        "level AT %MW0 : INT := 10;",
    ):
        ast = parse_plc_source(declaration_source(declaration))
        assert list(ast.find_data("initializer"))


@pytest.mark.parametrize("address", ["%QX0", "%MW", "%ZZ0"])
def test_invalid_or_unsupported_address_is_rejected(address):
    with pytest.raises(UnexpectedInput):
        parse_plc_source(
            declaration_source(f"signal AT {address} : BOOL;")
        )


def test_complete_openplc_file_parses_and_keeps_configuration_separate():
    ast = parse_plc_file(TANK_PROGRAM)

    assert ast.data == "start"
    assert ast.children[0].data == "program"
    assert ast.children[1].data == "configuration"
    assert list(ast.children[0].find_data("task")) == []
    assert len(list(ast.children[0].find_data("if_statement"))) == 3
    assert len(list(ast.children[0].find_data("assignment"))) == 5


def test_cfg_ddg_and_comparison_handle_mapped_ast():
    ast = parse_plc_file(TANK_PROGRAM)
    cfg = build_control_flow_graph(ast)
    ddg = build_data_dependency_graph(ast)

    assert any(data.get("node_type") == "condition" for _, data in cfg.nodes(data=True))
    assert any(data.get("node_type") == "assignment" for _, data in ddg.nodes(data=True))
    assert not {"Main", "Inst0"}.intersection(ddg.nodes)

    before = parse_plc_source(
        declaration_source("level AT %MW0 : INT;")
    )
    after = parse_plc_source(
        declaration_source("level AT %MW1 : INT;")
    )
    report = compare_programs(before, after)

    assert report["summary"]["modified"] == 1
    assert report["changes"][0]["old_value"] == "%MW0"
    assert report["changes"][0]["new_value"] == "%MW1"
