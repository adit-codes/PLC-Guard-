
import networkx as nx
from pathlib import Path
from lark import Tree, Token

from plc.parser import parse_plc_file


BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_DIR = BACKEND_DIR.parent
CURRENT_FILE = PROJECT_DIR / "programs" / "current.st"


# --------------------------------------------------
# AST HELPER FUNCTIONS
# --------------------------------------------------

def get_tree_children(node):
    """Return only Tree children."""
    if isinstance(node, Tree):
        return [
            child for child in node.children
            if isinstance(child, Tree)
        ]
    return []


def expression_to_text(node):
    """Convert an expression AST into readable text."""

    if isinstance(node, Token):
        return str(node)

    if not isinstance(node, Tree):
        return str(node)

    if node.data == "variable":
        return str(node.children[0])

    if node.data == "number":
        return str(node.children[0])

    if node.data == "true":
        return "TRUE"

    if node.data == "false":
        return "FALSE"

    if node.data == "assignment":
        target = str(node.children[0])
        value = expression_to_text(node.children[1])
        return f"{target} := {value}"

    if node.data in {
        "comparison", "sum", "term",
        "and_expr", "or_expr", "not_expr"
    }:
        return " ".join(
            expression_to_text(child)
            for child in node.children
        )

    if node.data == "unary":
        return "".join(
            expression_to_text(child)
            for child in node.children
        )

    if len(node.children) == 1:
        return expression_to_text(node.children[0])

    return " ".join(
        expression_to_text(child)
        for child in node.children
    )


def collect_variables(node):
    """Collect all variables referenced in an expression."""
    variables = set()

    if isinstance(node, Tree):
        if node.data == "variable":
            variables.add(str(node.children[0]))
        else:
            for child in node.children:
                variables.update(collect_variables(child))

    return variables


def get_program_statements(ast):
    """Get statements after the variable declaration block."""

    program = next(
        node for node in ast.iter_subtrees_topdown()
        if node.data == "program"
    )

    children = get_tree_children(program)

    var_block_index = next(
        index
        for index, child in enumerate(children)
        if child.data == "var_block"
    )

    return children[var_block_index + 1:]


def split_if_statement(if_node):
    """
    Separate an IF statement into:
    - Initial IF condition
    - Initial IF body
    - ELSIF clauses
    - Optional ELSE body
    """

    children = get_tree_children(if_node)

    first_condition = children[0]

    direct_body = []
    clauses = []

    for child in children[1:]:
        if child.data in ("elsif_clause", "else_clause"):
            clauses.append(child)
        elif not clauses:
            direct_body.append(child)

    elsif_clauses = []
    else_body = None

    for clause in clauses:
        clause_children = get_tree_children(clause)

        if clause.data == "elsif_clause":
            elsif_clauses.append(
                (clause_children[0], clause_children[1:])
            )

        elif clause.data == "else_clause":
            else_body = clause_children

    return (
        first_condition,
        direct_body,
        elsif_clauses,
        else_body
    )


# --------------------------------------------------
# CONTROL FLOW GRAPH
# --------------------------------------------------

def build_control_flow_graph(ast):

    graph = nx.MultiDiGraph()

    graph.add_node("START", node_type="start")
    graph.add_node("END", node_type="end")

    counters = {
        "statement": 0,
        "condition": 0,
        "branch": 0,
        "join": 0
    }

    def new_node(node_type, label):

        counters[node_type] += 1

        node_id = (
            f"{node_type.upper()}_{counters[node_type]}"
        )

        graph.add_node(
            node_id,
            node_type=node_type,
            label=label
        )

        return node_id

    def connect(incoming, target):

        for source in incoming:
            graph.add_edge(source, target)

    def build_sequence(statements, incoming):

        current = incoming

        for statement in statements:

            if statement.data == "assignment":

                statement_node = new_node(
                    "statement",
                    expression_to_text(statement)
                )

                connect(current, statement_node)

                current = [statement_node]

            elif statement.data == "if_statement":

                current = build_if_statement(
                    statement,
                    current
                )

        return current

    def build_if_statement(if_node, incoming):

        (
            first_condition,
            direct_body,
            elsif_clauses,
            else_body
        ) = split_if_statement(if_node)

        join_node = new_node("join", "IF JOIN")

        condition_clauses = [
            (first_condition, direct_body)
        ] + elsif_clauses

        previous_false_branch = None

        for index, (condition, body) in enumerate(
            condition_clauses
        ):

            condition_node = new_node(
                "condition",
                expression_to_text(condition)
            )

            # Connect initial condition or previous false path.
            if previous_false_branch is None:
                connect(incoming, condition_node)
            else:
                graph.add_edge(
                    previous_false_branch,
                    condition_node
                )

            # TRUE path.
            true_branch = new_node("branch", "TRUE")

            graph.add_edge(
                condition_node,
                true_branch,
                branch="true"
            )

            true_exits = build_sequence(
                body,
                [true_branch]
            )

            connect(true_exits, join_node)

            # FALSE path.
            false_branch = new_node("branch", "FALSE")

            graph.add_edge(
                condition_node,
                false_branch,
                branch="false"
            )

            previous_false_branch = false_branch

        # Final FALSE path.
        if else_body is not None:

            else_entry = new_node("branch", "ELSE")

            graph.add_edge(
                previous_false_branch,
                else_entry
            )

            else_exits = build_sequence(
                else_body,
                [else_entry]
            )

            connect(else_exits, join_node)

        else:

            graph.add_edge(
                previous_false_branch,
                join_node
            )

        return [join_node]

    statements = get_program_statements(ast)

    exits = build_sequence(
        statements,
        ["START"]
    )

    connect(exits, "END")

    return graph


# --------------------------------------------------
# DATA DEPENDENCY GRAPH
# --------------------------------------------------

def build_data_dependency_graph(ast):

    graph = nx.DiGraph()

    counters = {
        "assignment": 0,
        "condition": 0
    }

    def add_variable(name):

        graph.add_node(
            name,
            node_type="variable"
        )

    def process_assignment(node, control_dependencies):

        counters["assignment"] += 1

        assignment_id = (
            f"ASSIGNMENT_{counters['assignment']}"
        )

        target = str(node.children[0])
        expression = node.children[1]

        graph.add_node(
            assignment_id,
            node_type="assignment",
            label=expression_to_text(node)
        )

        # Data dependencies: variables read by RHS.
        for variable in collect_variables(expression):

            add_variable(variable)

            graph.add_edge(
                variable,
                assignment_id,
                relationship="data_dependency"
            )

        # Write dependency: assignment updates target.
        add_variable(target)

        graph.add_edge(
            assignment_id,
            target,
            relationship="write_dependency"
        )

        # Control dependencies: conditions governing execution.
        for condition_id, branch in control_dependencies:

            graph.add_edge(
                condition_id,
                assignment_id,
                relationship="control_dependency",
                branch=branch
            )

    def process_statements(statements, control_dependencies):

        for statement in statements:

            if statement.data == "assignment":

                process_assignment(
                    statement,
                    control_dependencies
                )

            elif statement.data == "if_statement":

                process_if_statement(
                    statement,
                    control_dependencies
                )

    def process_condition(condition, body, inherited_controls):

        counters["condition"] += 1

        condition_id = (
            f"CONDITION_{counters['condition']}"
        )

        graph.add_node(
            condition_id,
            node_type="condition",
            label=expression_to_text(condition)
        )

        # Variables used in the condition.
        for variable in collect_variables(condition):

            add_variable(variable)

            graph.add_edge(
                variable,
                condition_id,
                relationship="condition_dependency"
            )

        # The body executes when this condition is TRUE.
        body_controls = inherited_controls + [
            (condition_id, "true")
        ]

        process_statements(
            body,
            body_controls
        )

        return condition_id

    def process_if_statement(if_node, inherited_controls):

        (
            first_condition,
            direct_body,
            elsif_clauses,
            else_body
        ) = split_if_statement(if_node)

        condition_ids = []

        # Initial IF body.
        first_id = process_condition(
            first_condition,
            direct_body,
            inherited_controls
        )

        condition_ids.append(first_id)

        # ELSIF bodies require all previous conditions FALSE
        # and the current ELSIF condition TRUE.
        for condition, body in elsif_clauses:

            previous_false_controls = (
                inherited_controls
                + [
                    (condition_id, "false")
                    for condition_id in condition_ids
                ]
            )

            condition_id = process_condition(
                condition,
                body,
                previous_false_controls
            )

            condition_ids.append(condition_id)

        # ELSE executes only when every preceding condition
        # evaluates to FALSE.
        if else_body is not None:

            else_controls = (
                inherited_controls
                + [
                    (condition_id, "false")
                    for condition_id in condition_ids
                ]
            )

            process_statements(
                else_body,
                else_controls
            )

    statements = get_program_statements(ast)

    process_statements(
        statements,
        []
    )

    return graph


# --------------------------------------------------
# DISPLAY GRAPH DETAILS
# --------------------------------------------------

def print_graph_summary(graph, title):

    print(f"\n========== {title} ==========")

    print("Nodes:", graph.number_of_nodes())
    print("Edges:", graph.number_of_edges())

    print("\nNodes:")

    for node, data in graph.nodes(data=True):
        print(node, data)

    print("\nEdges:")

    for edge in graph.edges(data=True):
        print(edge)


# --------------------------------------------------
# MAIN EXECUTION
# --------------------------------------------------

if __name__ == "__main__":

    ast = parse_plc_file(CURRENT_FILE)

    cfg = build_control_flow_graph(ast)

    ddg = build_data_dependency_graph(ast)

    print_graph_summary(
        cfg,
        "CONTROL FLOW GRAPH"
    )

    print_graph_summary(
        ddg,
        "DATA DEPENDENCY GRAPH"
    )
