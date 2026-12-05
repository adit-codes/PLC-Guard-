
from difflib import SequenceMatcher
from lark import Tree, Token


def node_signature(node):
    """
    Return a structural signature for an AST node.

    Tree nodes are identified by their rule name.
    Tokens are identified by their token type.

    Token values are deliberately excluded here so that
    changed values can be matched and reported as modifications.
    """
    if isinstance(node, Tree):
        return ("TREE", str(node.data))

    if isinstance(node, Token):
        return ("TOKEN", node.type)

    return ("VALUE", type(node).__name__)



def node_value(node):
    """Convert an AST node into readable Structured Text."""

    if isinstance(node, Token):
        return str(node)

    if isinstance(node, Tree):

        # Boolean literals
        if node.data == "true":
            return "TRUE"

        if node.data == "false":
            return "FALSE"

        # Assignment statements
        if node.data == "assignment":
            return (
                f"{node.children[0]} := "
                f"{node_value(node.children[1])}"
            )

        # Other AST nodes
        return " ".join(
            node_value(child)
            for child in node.children
        )

    return str(node)




def compare_nodes(approved, current, path="root"):
    """
    Recursively compare two AST nodes.
    Report complete comparison expressions when thresholds change.
    """

    changes = []

    if (
        isinstance(approved, Tree)
        and isinstance(current, Tree)
        and approved.data == current.data
    ):

        # Compare complete conditions instead of individual tokens
        if approved.data == "comparison":

            old_value = node_value(approved)
            new_value = node_value(current)

            if old_value != new_value:
                changes.append({
                    "type": "MODIFIED",
                    "location": path,
                    "old_value": old_value,
                    "new_value": new_value
                })

            return changes

        changes.extend(
            compare_child_sequences(
                approved.children,
                current.children,
                path
            )
        )

    elif (
        isinstance(approved, Token)
        and isinstance(current, Token)
        and approved.type == current.type
    ):

        if str(approved) != str(current):
            changes.append({
                "type": "MODIFIED",
                "location": path,
                "old_value": str(approved),
                "new_value": str(current)
            })

    else:
        changes.append({
            "type": "MODIFIED",
            "location": path,
            "old_value": node_value(approved),
            "new_value": node_value(current)
        })

    return changes




def compare_child_sequences(approved_children, current_children, path):
    """
    Compare the children of two AST nodes.

    SequenceMatcher aligns structurally similar children
    before recursively comparing them.
    """
    changes = []

    approved_signatures = [
        node_signature(child) for child in approved_children
    ]

    current_signatures = [
        node_signature(child) for child in current_children
    ]

    matcher = SequenceMatcher(
        None,
        approved_signatures,
        current_signatures,
        autojunk=False
    )

    for operation, i1, i2, j1, j2 in matcher.get_opcodes():

        if operation == "equal":
            for approved_index, current_index in zip(
                range(i1, i2),
                range(j1, j2)
            ):
                child_path = f"{path}/{approved_index}"

                changes.extend(
                    compare_nodes(
                        approved_children[approved_index],
                        current_children[current_index],
                        child_path
                    )
                )

        elif operation == "replace":

            # One-to-one replacements can be compared directly.
            if (i2 - i1) == (j2 - j1):
                for approved_index, current_index in zip(
                    range(i1, i2),
                    range(j1, j2)
                ):
                    child_path = f"{path}/{approved_index}"

                    changes.extend(
                        compare_nodes(
                            approved_children[approved_index],
                            current_children[current_index],
                            child_path
                        )
                    )

            else:
                # Different numbers of nodes: report deletions
                # and additions separately.
                for index in range(i1, i2):
                    changes.append({
                        "type": "DELETED",
                        "location": f"{path}/{index}",
                        "old_value": node_value(
                            approved_children[index]
                        ),
                        "new_value": None
                    })

                for index in range(j1, j2):
                    changes.append({
                        "type": "ADDED",
                        "location": f"{path}/{index}",
                        "old_value": None,
                        "new_value": node_value(
                            current_children[index]
                        )
                    })

        elif operation == "delete":
            for index in range(i1, i2):
                changes.append({
                    "type": "DELETED",
                    "location": f"{path}/{index}",
                    "old_value": node_value(
                        approved_children[index]
                    ),
                    "new_value": None
                })

        elif operation == "insert":
            for index in range(j1, j2):
                changes.append({
                    "type": "ADDED",
                    "location": f"{path}/{index}",
                    "old_value": None,
                    "new_value": node_value(
                        current_children[index]
                    )
                })

    return changes


def compare_programs(approved_ast, current_ast):
    """
    Compare two parsed PLC programs.

    This function is independent of PLC variable names,
    threshold values and specific program logic.
    """
    changes = compare_nodes(
        approved_ast,
        current_ast
    )

    summary = {
        "total_changes": len(changes),
        "added": sum(
            change["type"] == "ADDED" for change in changes
        ),
        "deleted": sum(
            change["type"] == "DELETED" for change in changes
        ),
        "modified": sum(
            change["type"] == "MODIFIED" for change in changes
        )
    }

    return {
        "summary": summary,
        "changes": changes
    }


def print_report(report):
    """Display the comparison report."""
    print("\n========== PLC COMPARISON REPORT ==========")

    summary = report["summary"]

    print(f"Total changes : {summary['total_changes']}")
    print(f"Added         : {summary['added']}")
    print(f"Deleted       : {summary['deleted']}")
    print(f"Modified      : {summary['modified']}")

    print("\n========== CHANGE DETAILS ==========")

    if not report["changes"]:
        print("No structural changes detected.")
        return

    for number, change in enumerate(report["changes"], start=1):
        print(f"\nChange {number}: {change['type']}")
        print(f"Location: {change['location']}")
        print(f"Old value: {change['old_value']}")
        print(f"New value: {change['new_value']}")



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

    report = compare_programs(
        approved_ast,
        current_ast
    )

    print_report(report)
