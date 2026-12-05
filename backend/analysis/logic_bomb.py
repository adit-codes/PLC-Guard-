
from lark import Tree, Token


# --------------------------------------------------
# AST UTILITIES
# --------------------------------------------------

def get_program_tree(ast):
    """Get the program node from the complete AST."""
    if isinstance(ast, Tree) and ast.data == "start":
        return ast.children[0]

    return ast



def node_to_text(node):
    """Convert an AST node into readable Structured Text."""

    if isinstance(node, Token):
        return str(node)

    if isinstance(node, Tree):

        # Handle Boolean literals
        if node.data == "true":
            return "TRUE"

        if node.data == "false":
            return "FALSE"

        return " ".join(
            node_to_text(child)
            for child in node.children
        )

    return str(node)



def get_assignment_target(node):
    """Return the variable being assigned."""
    if isinstance(node, Tree) and node.data == "assignment":
        if node.children:
            return str(node.children[0])

    return None


def get_assignment_text(node):
    """Return a readable assignment."""
    if isinstance(node, Tree) and node.data == "assignment":
        return (
            f"{node.children[0]} := "
            f"{node_to_text(node.children[1])}"
        )

    return node_to_text(node)

# --------------------------------------------------
# CONDITION ANALYSIS
# --------------------------------------------------

def normalize_condition(node):
    """
    Create a structural signature for a condition.

    Numeric values are replaced with NUMBER so that
    conditions differing only in thresholds can match.
    """
    if isinstance(node, Token):
        if node.type == "NUMBER":
            return ("NUMBER",)

        return (node.type, str(node))

    if isinstance(node, Tree):
        return (
            str(node.data),
            tuple(normalize_condition(child) for child in node.children)
        )

    return str(node)


def collect_conditions(node):
    """Collect IF and ELSIF conditions in program order."""
    conditions = []

    if not isinstance(node, Tree):
        return conditions

    if node.data == "if_statement":
        if node.children:
            conditions.append(node.children[0])

        for child in node.children:
            if isinstance(child, Tree):
                if child.data == "elsif_clause":
                    if child.children:
                        conditions.append(child.children[0])

                conditions.extend(collect_conditions(child))

        return conditions

    for child in node.children:
        conditions.extend(collect_conditions(child))

    return conditions


# --------------------------------------------------
# ASSIGNMENT ANALYSIS
# --------------------------------------------------

def collect_conditional_assignments(node):
    """
    Find assignments located inside IF / ELSIF / ELSE blocks.
    """
    targets = set()

    if not isinstance(node, Tree):
        return targets

    if node.data == "assignment":
        return targets

    if node.data in ("if_statement", "elsif_clause", "else_clause"):
        for child in node.children:
            if isinstance(child, Tree):
                if child.data == "assignment":
                    target = get_assignment_target(child)

                    if target:
                        targets.add(target)

                targets.update(
                    collect_conditional_assignments(child)
                )

    else:
        for child in node.children:
            targets.update(
                collect_conditional_assignments(child)
            )

    return targets


def get_top_level_assignments(program):
    """
    Get assignments directly inside PROGRAM,
    excluding assignments nested inside conditions.
    """
    assignments = []

    for child in program.children:
        if isinstance(child, Tree) and child.data == "assignment":
            assignments.append(child)

    return assignments


# --------------------------------------------------
# DETECTION RULES
# --------------------------------------------------

def detect_threshold_changes(approved_ast, current_ast):
    """
    Detect conditions whose structure is unchanged
    but whose numeric threshold has changed.
    """
    approved_conditions = collect_conditions(approved_ast)
    current_conditions = collect_conditions(current_ast)

    findings = []

    approved_map = {}

    for condition in approved_conditions:
        signature = normalize_condition(condition)
        approved_map.setdefault(signature, []).append(condition)

    for current_condition in current_conditions:
        signature = normalize_condition(current_condition)

        if signature not in approved_map:
            continue

        approved_condition = approved_map[signature].pop(0)

        old_text = node_to_text(approved_condition)
        new_text = node_to_text(current_condition)

        if old_text != new_text:
            findings.append({
                "type": "THRESHOLD_MODIFICATION",
                "severity": "HIGH",
                "old_value": old_text,
                "new_value": new_text,
                "description": (
                    "A numeric value in an existing control "
                    "condition has been modified."
                )
            })

    return findings


def detect_unconditional_overrides(approved_ast, current_ast):
    """
    Detect newly introduced top-level assignments to variables
    that were previously controlled conditionally.
    """
    approved_program = get_program_tree(approved_ast)
    current_program = get_program_tree(current_ast)

    approved_conditional_targets = (
        collect_conditional_assignments(approved_program)
    )

    approved_top_level = {
        get_assignment_text(node)
        for node in get_top_level_assignments(approved_program)
    }

    current_top_level = get_top_level_assignments(current_program)

    findings = []

    for assignment in current_top_level:
        assignment_text = get_assignment_text(assignment)
        target = get_assignment_target(assignment)

        is_new = assignment_text not in approved_top_level
        was_conditionally_controlled = (
            target in approved_conditional_targets
        )

        if is_new and was_conditionally_controlled:
            findings.append({
                "type": "UNCONDITIONAL_OVERRIDE",
                "severity": "CRITICAL",
                "variable": target,
                "new_value": assignment_text,
                "description": (
                    "A new unconditional assignment was added "
                    "to a variable previously controlled by "
                    "conditional logic. It may override the "
                    "intended control behaviour."
                )
            })

    return findings


# --------------------------------------------------
# MAIN LOGIC-BOMB ANALYSIS
# --------------------------------------------------

def analyze_logic_bombs(approved_ast, current_ast):
    """Run all currently implemented suspicious-logic checks."""

    findings = []

    findings.extend(
        detect_threshold_changes(approved_ast, current_ast)
    )

    findings.extend(
        detect_unconditional_overrides(approved_ast, current_ast)
    )

    return {
        "total_findings": len(findings),
        "findings": findings
    }


def print_findings(report):
    print("\n========== LOGIC BOMB ANALYSIS ==========")

    print(f"Total suspicious findings: {report['total_findings']}")

    if not report["findings"]:
        print("No suspicious patterns detected.")
        return

    for number, finding in enumerate(report["findings"], start=1):
        print(f"\nFinding {number}: {finding['type']}")
        print(f"Severity: {finding['severity']}")
        print(f"Description: {finding['description']}")

        if "old_value" in finding:
            print(f"Approved: {finding['old_value']}")
            print(f"Current : {finding['new_value']}")
        else:
            print(f"Variable: {finding['variable']}")
            print(f"Current assignment: {finding['new_value']}")


# --------------------------------------------------
# TEST EXECUTION
# --------------------------------------------------

if __name__ == "__main__":

    from pathlib import Path
    from plc.parser import parse_plc_file

    project_dir = Path(__file__).resolve().parents[2]
    program_dir = project_dir / "programs"

    approved_ast = parse_plc_file(
        program_dir / "approved.st"
    )

    current_ast = parse_plc_file(
        program_dir / "current.st"
    )

    report = analyze_logic_bombs(
        approved_ast,
        current_ast
    )

    print_findings(report)
