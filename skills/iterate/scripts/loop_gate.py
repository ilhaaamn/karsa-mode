"""Bounded feedback-loop gate. Validates recorded state, not actual test truth.

Exit 0 target met, 1 continue, 2 stopped (blocked/stalled/exhausted), 3 invalid.
"""
import argparse
import json
from pathlib import Path
import sys


def text(value, *, nonempty=False):
    return isinstance(value, str) and (not nonempty or bool(value.strip()))


def validate_bounds(maximum, stall, rounds):
    if type(maximum) is not int or maximum <= 0 or type(stall) is not int or stall <= 0:
        raise ValueError("max_rounds and stall_limit must be positive integers")
    if not isinstance(rounds, list) or len(rounds) > maximum:
        raise ValueError("rounds must be a list within the agreed budget")
    if not all(text(signature, nonempty=True) for signature in rounds):
        raise ValueError("every round needs a stable observation signature")


def remaining_verdict(maximum, stall, rounds):
    """The caller has validated bounds and established that completion did not pass."""
    unchanged = 0
    for before, after in zip(reversed(rounds[:-1]), reversed(rounds[1:])):
        if before != after:
            break
        unchanged += 1
    if unchanged >= stall:
        return "stalled", 2
    if len(rounds) == maximum:
        return "exhausted", 2
    return "continue", 1


def verdict(state):
    if not isinstance(state, dict) or not text(state.get("target"), nonempty=True):
        raise ValueError("target must be nonempty text")
    candidate = state.get("candidate")
    if not text(candidate, nonempty=True):
        raise ValueError("candidate is required")
    maximum, stall, rounds = state.get("max_rounds"), state.get("stall_limit"), state.get("rounds")
    validate_bounds(maximum, stall, rounds)
    result = state.get("result")
    if not isinstance(result, dict) or result.get("status") not in ("verified", "contradicted", "untested"):
        raise ValueError("invalid result status")
    status = result["status"]
    if not text(result.get("evidence"), nonempty=status != "untested"):
        raise ValueError("observed result requires evidence")
    if not text(result.get("revision")) or (status != "untested" and result["revision"] != candidate):
        raise ValueError("result evidence has missing or stale revision")
    if not text(state.get("blocker")):
        raise ValueError("blocker must be text")
    if state["blocker"].strip():
        return "blocked", 2
    if status == "verified":
        return "target-met", 0
    return remaining_verdict(maximum, stall, rounds)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("state", type=Path)
    args = parser.parse_args()
    try:
        result, code = verdict(json.loads(args.state.read_text(encoding="utf-8")))
    except (ValueError, OSError) as error:
        print(f"invalid: {error}", file=sys.stderr)
        return 3
    print(result)
    return code


if __name__ == "__main__":
    sys.exit(main())
