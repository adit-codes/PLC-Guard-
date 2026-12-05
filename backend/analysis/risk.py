
# --------------------------------------------------
# RISK CLASSIFICATION
# --------------------------------------------------

SEVERITY_SCORES = {
    "LOW": 1,
    "MEDIUM": 2,
    "HIGH": 3,
    "CRITICAL": 4
}

RISK_LEVELS = {
    0: "NO CHANGES",
    1: "LOW",
    2: "MEDIUM",
    3: "HIGH",
    4: "CRITICAL"
}


# --------------------------------------------------
# RISK CALCULATION
# --------------------------------------------------


def calculate_risk(analysis_report, comparison_report):
    """
    Calculate overall PLC risk and list all changes
    between the approved and current PLC programs.
    """

    findings = analysis_report.get("findings", [])
    changes = comparison_report.get("changes", [])

    total_changes = comparison_report.get(
        "summary", {}
    ).get("total_changes", 0)

    # CASE 1: No changes
    if total_changes == 0:
        return {
            "risk_level": "NO CHANGES",
            "risk_score": 0,
            "total_changes": 0,
            "total_findings": 0,
            "reason": "The current PLC program matches the approved program.",
            "changes": []
        }

    # CASE 2: Changes exist, but no suspicious patterns detected
    if not findings:
        risk_level = "LOW"
        risk_score = 1

    else:
        # CASE 3: Determine highest finding severity
        highest_score = max(
            SEVERITY_SCORES.get(
                finding.get("severity", "LOW").upper(), 1
            )
            for finding in findings
        )

        risk_level = RISK_LEVELS[highest_score]
        risk_score = highest_score

    # Format every detected code change
    change_details = []

    for number, change in enumerate(changes, start=1):

        change_type = change["type"]

        if change_type == "MODIFIED":
            detail = (
                f"{number}. MODIFIED:\n"
                f"   Approved: {change['old_value']}\n"
                f"   Current : {change['new_value']}"
            )

        elif change_type == "ADDED":
            detail = (
                f"{number}. ADDED:\n"
                f"   New code: {change['new_value']}"
            )

        elif change_type == "DELETED":
            detail = (
                f"{number}. DELETED:\n"
                f"   Removed code: {change['old_value']}"
            )

        else:
            detail = f"{number}. {change_type}: {change}"

        change_details.append(detail)

    reason = (
        "The following changes were detected "
        "between the approved and current PLC programs:\n\n"
        + "\n\n".join(change_details)
    )

    return {
        "risk_level": risk_level,
        "risk_score": risk_score,
        "total_changes": total_changes,
        "total_findings": len(findings),
        "reason": reason,
        "changes": change_details
    }


# --------------------------------------------------
# DISPLAY RISK REPORT
# --------------------------------------------------

def print_risk_report(risk_report):

    print("\n========== PLC RISK ASSESSMENT ==========")

    print(f"Overall Risk  : {risk_report['risk_level']}")
    print(f"Risk Score    : {risk_report['risk_score']}/4")
    print(f"Total Changes : {risk_report['total_changes']}")
    print(f"Total Findings: {risk_report['total_findings']}")

    print("\n========== CHANGE SUMMARY ==========")
    print(risk_report["reason"])


# --------------------------------------------------
# TEST EXECUTION
# --------------------------------------------------

if __name__ == "__main__":

    from pathlib import Path

    from plc.parser import parse_plc_file
    from analysis.compare import compare_programs
    from analysis.logic_bomb import analyze_logic_bombs

    project_dir = Path(__file__).resolve().parents[2]
    program_dir = project_dir / "programs"

    # Parse both programs
    approved_ast = parse_plc_file(
        program_dir / "approved.st"
    )

    current_ast = parse_plc_file(
        program_dir / "current.st"
    )

    # Compare approved and current programs
    comparison_report = compare_programs(
        approved_ast,
        current_ast
    )

    # Detect suspicious logic
    analysis_report = analyze_logic_bombs(
        approved_ast,
        current_ast
    )

    # Calculate overall risk
    risk_report = calculate_risk(
        analysis_report,
        comparison_report
    )

    print_risk_report(risk_report)
