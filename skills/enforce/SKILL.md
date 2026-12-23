---
name: enforce
description: >-
  Convert an agreed rule or repeated regression into an executable safeguard. Use when an architectural boundary keeps drifting, reviews repeatedly catch the same mistake, or a quality constraint belongs in tests, types, a linter or CI.
  Select a deterministic mechanism that distinguishes a real violation from a valid near miss. Demonstrate both outcomes and integrate the check into normal development.
  Return the rule, command, failure guidance and adoption limits. Use pipeline for the delivery system itself.
---

# Make the rule fail for the right reason

Encode an established invariant. Policy selection and whole-pipeline orchestration are separate concerns.

**Start with** an agreed rule, a real violation, a valid near miss and the project's existing checks.

## Procedure

1. Write the smallest pair of examples that differ only on the forbidden behavior. Define legitimate exceptions and the boundary where the rule becomes observable.
2. Choose the earliest reliable existing mechanism. Prefer a type or dependency boundary for structural rules and a behavioral test for runtime effects. Avoid matching incidental formatting.
3. Implement a deterministic check with an actionable failure. Run both examples and confirm a failing exit for the violation and success for the valid case.
4. Connect the check to the usual local or CI entry point. Run it against current work and inspect false positives. Separate legacy violations from new ones explicitly.

## Decision points

- **Place the check where the rule is known.** Inspect resolved dependencies for a module boundary and actual outcomes for a behavior rule. Prefer an existing tool that understands the relevant semantics.
- **Check the error path.** A broken fixture, missing executable or zero discovered tests cannot count as successful detection. Verify the message points to the actual violation and the exit status reaches the caller.
- **Deal with existing violations.** Limit exceptions to named cases with a removal condition. Broad exclusions can conceal new failures in old directories.

## Worked example

Suppose reporting code may read billing data only through the public interface. Try a forbidden internal import and a legal public import with similar names. Exercise a configured path alias too. If a text search misses the alias or flags a comment, use the project's module resolver or dependency graph to decide the boundary.

## Completion

**Finish with** the encoded rule, command, observed pass and fail results and adoption scope. If the rule cannot discriminate the examples or would block unrelated work, defer blocking enforcement and present the ambiguity.
