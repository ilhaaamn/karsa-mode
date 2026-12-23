---
name: enforce
description: >-
  Use when an agreed rule or recurring regression should be mechanically prevented, such as forbidden package imports, leaked types, invalid state transitions or empty required test suites.
  Encode the rule in tests, types, lint or CI checks; prove a violating fixture fails and a close valid case passes through the normal entry point.
  Use pipeline for CI/CD execution and permissions, review for one-off findings or evolve for evaluating whether a recurring workflow change helps.
---

# Make the rule fail for the right reason

Encode an established invariant. Policy selection and whole-pipeline orchestration are separate concerns.

**Start with** an agreed rule, a real violation, a valid near miss and the project's existing checks.

```mermaid
flowchart TD
    A["Pin the approved rule"] --> B["Pair a violation with a valid case"] --> C["Choose the boundary and build the check"] --> D["Test both cases through the real entry point"] --> E["Assess rollout"]
```

## Procedure

1. **Pin the rule.** Quote the approved constraint in project vocabulary. Identify its scope, legitimate exceptions, affected files or runtime state and the owner of policy changes.

2. **Make a discriminating pair.** Build a minimal violation from an actual incident and a valid near miss differing in one meaningful property. Add an allowed exception if the rule has one. Keep invalid fixtures isolated from production builds.

3. **Select the enforcement point.** Prefer a type constraint for invalid representations, a resolver-aware lint rule for dependency direction and a behavioral test for state changes. Reuse an existing runner where it can observe the invariant.

4. **Implement the smallest check.** Limit inputs to the agreed scope. Make ordering and fixtures deterministic. On failure identify the affected item, broken rule and how to correct it. Distinguish a missing prerequisite from an actual violation.

5. **Test the checker.** Run the bad fixture and inspect the reason and exit code. Run the good and exception fixtures and confirm success. Vary formatting or path aliases to expose dependence on incidental spelling.

6. **Connect the real entry point.** Run the usual local or CI command with each fixture in turn. Confirm a failure reaches the caller and zero selected checks cannot silently satisfy a required gate.

7. **Assess rollout.** Run against current project data. Investigate false positives and legacy violations. Restore clean fixtures and rerun. Agree on the handling of existing violations before making a disruptive gate mandatory.

## Decision points

- **Place the check where the rule is known.** Inspect resolved dependencies for a module boundary and actual outcomes for a behavior rule. Prefer an existing tool that understands the relevant semantics.
- **Check the error path.** A broken fixture, missing executable or zero discovered tests cannot count as successful detection. Verify the message points to the actual violation and the exit status reaches the caller.
- **Deal with existing violations.** Limit exceptions to named cases with a removal condition. Broad exclusions can conceal new failures in old directories.

## Red flags

- **The violation fails because setup is broken.** Repair setup and prove the rule itself produces the intended diagnostic.
- **A broad exclusion makes the project pass.** Narrow it to an explicit approved case and test an adjacent violation.
- **The command prints an error but the build passes.** Trace exit handling through wrappers and required jobs until the failure propagates.
- **The check requires a subjective judgment.** Return to the policy owner with the ambiguous pair instead of blocking unrelated work.

## Worked example

Suppose reporting code may read billing data only through the public interface. Try a forbidden internal import and a legal public import with similar names. Exercise a configured path alias too. If a text search misses the alias or flags a comment, use the project's module resolver or dependency graph to decide the boundary.

## Completion

**Finish with** the encoded rule, command, observed pass and fail results and adoption scope. If the rule cannot discriminate the examples or would block unrelated work, defer blocking enforcement and present the ambiguity.

## Verification checklist

- [ ] The constraint and exceptions trace to an agreed decision.
- [ ] A real violation fails with the intended reason and nonzero outcome.
- [ ] Valid examples and legitimate exceptions pass without suppressing nearby violations.
- [ ] The normal entry point propagates the failure and runs the intended checks.
- [ ] Current-project impact and legacy violations are known.
- [ ] The final clean run and reproduction instructions are recorded.
