"""Check a bounded goal's recorded state, not the truth of its evidence.

Exit 0 complete, 1 continue, 2 stopped (blocked/stalled/exhausted), 3 invalid.
Consumes local JSON only; never executes a command or contacts a service.
"""
import argparse
import json
from pathlib import Path
import sys


# Reuse the portable iteration bounds implementation from the required sibling.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "iterate" / "scripts"))
from loop_gate import text, validate_bounds, remaining_verdict


ROUTES = {
    "bug-fix": "explore debug implement",
    "new-feature": "clarify specify test-drive implement",
    "complex-initiative": "navigate clarify architect specify decompose parallelize implement",
    "production-incident": "triage explore debug observe",
    "critical-migration": "architect migrate release",
    "continuous-improvement": "evolve enforce",
}


def workflow_complete(state, candidate):
    expected = ["contract", "baseline", *ROUTES[state["route"]].split(), "verify", "iterate"]
    records = state.get("workflow", [])
    if not isinstance(records, list) or len(records) > len(expected):
        raise ValueError("invalid workflow stages")
    for name, record in zip(expected, records):
        if not isinstance(record, dict) or record.get("stage") != name:
            raise ValueError(f"expected workflow stage {name}")
        if not text(record.get("evidence"), nonempty=True):
            raise ValueError(f"{name} requires evidence")
        if record.get("revision") != candidate:
            raise ValueError(f"{name} evidence belongs to another revision")
    return len(records) == len(expected)


def observed_record(record, candidate, allowed, pending, label):
    if not isinstance(record, dict) or record.get("status") not in allowed:
        raise ValueError(f"invalid {label} status")
    status = record["status"]
    if not text(record.get("evidence"), nonempty=status not in pending):
        raise ValueError(f"{label} verdict requires evidence")
    revision = record.get("revision")
    if not text(revision):
        raise ValueError(f"{label} revision must be text")
    if status not in pending and revision != candidate:
        raise ValueError(f"{label} evidence belongs to another revision")
    return status


def verdict(state):
    if not isinstance(state, dict) or not text(state.get("objective"), nonempty=True):
        raise ValueError("objective must be nonempty text")
    if not isinstance(state.get("route"), str) or state["route"] not in ROUTES:
        raise ValueError("select a supported route")
    candidate = state.get("candidate")
    if not text(candidate, nonempty=True):
        raise ValueError("candidate revision or snapshot identifier is required")
    maximum, stall = state.get("max_rounds"), state.get("stall_limit")
    criteria, rounds, review = state.get("criteria"), state.get("rounds"), state.get("review")
    validate_bounds(maximum, stall, rounds)
    if not isinstance(criteria, list) or not criteria:
        raise ValueError("criteria must be a nonempty list")
    if not isinstance(review, dict) or type(review.get("independent_required")) is not bool:
        raise ValueError("review.independent_required must be boolean")
    if state["route"] == "critical-migration" and not review["independent_required"]:
        raise ValueError("critical migration requires independent review")
    if not text(state.get("blocker")):
        raise ValueError("blocker must be text, empty when absent")
    ids = set()
    all_verified = True
    for criterion in criteria:
        if not isinstance(criterion, dict) or not text(criterion.get("id"), nonempty=True):
            raise ValueError("each criterion needs a unique ID")
        ident = criterion["id"]
        if ident in ids:
            raise ValueError("duplicate criterion ID")
        ids.add(ident)
        result = observed_record(criterion, candidate,
                                 ("verified", "contradicted", "untested"),
                                 ("untested",), "criterion")
        all_verified &= result == "verified"
    route_result = observed_record(state.get("route_gate"), candidate,
                                   ("verified", "contradicted", "untested"),
                                   ("untested",), "route gate")
    status = observed_record(review, candidate,
                             ("pending", "passed", "changes-required", "blocked"),
                             ("pending",), "review")
    mode = review.get("mode")
    if mode not in ("none", "self", "independent"):
        raise ValueError("invalid review mode")
    if status == "passed" and mode == "none":
        raise ValueError("passed review must identify its mode")
    if review["independent_required"] and status == "passed" and mode != "independent":
        raise ValueError("required independent review cannot be replaced by self-review")
    finished = workflow_complete(state, candidate)
    if state["blocker"].strip() or status == "blocked":
        return "blocked", 2
    if finished and rounds and all_verified and route_result == "verified" and status == "passed":
        return "complete", 0
    return remaining_verdict(maximum, stall, rounds)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("state", type=Path, help="JSON file or - for standard input")
    args = parser.parse_args()
    try:
        source = sys.stdin.read() if args.state == Path("-") else args.state.read_text(encoding="utf-8")
        result, code = verdict(json.loads(source))
    except (ValueError, OSError) as error:
        print(f"invalid: {error}", file=sys.stderr)
        return 3
    print(result)
    return code


if __name__ == "__main__":
    sys.exit(main())
