---
name: review
description: >-
  Assess a patch, branch or pull request independently against its requirements, architectural constraints and callers. Use to find introduced defects, broken compatibility, unnecessary complexity, missing coverage and unintended effects before merge.
  Establish the intended base, derive expectations from the spec and callers, trace each changed contract into its failure paths and test the strongest counterexample. Exclude issues already present on the base and distinguish self-review from independent review.
  Return prioritized, location-specific findings with impact and a way to confirm each one. Keep the patch unchanged during assessment.
---

# Read the change from the caller's side

Assess the patch and report findings. Leave remediation to a separate request.

**Start with** the intended outcome, base and candidate states including relevant untracked files, and project standards.

## Procedure

1. **Establish scope.** Identify the target revision, comparison base and request. Check whether local edits, untracked files, generated sources or stacked commits belong to the change. State any missing base or unavailable context.

2. **Derive expectations independently.** Read the acceptance examples, public interfaces, architectural decisions and existing tests. Write down the effects that must change and the invariants that must survive. Use a fresh reviewer when valuable and authorized.

3. **Follow affected callers.** For each material change locate its inputs, downstream consumers and side effects. Inspect defaults, compatibility, validation, error propagation, permissions, resource lifetime and transaction boundaries where relevant.

4. **Construct a failure case.** Name a reachable initial state, trigger and sequence that could produce an unintended result. Compare the same path on the base. Trace guards and fallbacks that could invalidate the concern.

5. **Seek independent evidence.** Run safe, focused checks without changing the patch or user data. Read assertions and test selection. If execution is unavailable, distinguish a source-backed prediction from an observed failure.

6. **Assess cost and coverage.** Identify required behavior with no meaningful check. Explain how an unnecessary abstraction affects a real caller or change. Separate consequential defects from stylistic suggestions.

7. **Write the findings.** Lead with the highest-impact supported issue. Give the changed location, trigger, mechanism, observed or predicted consequence and smallest confirming test or remedy. Report coverage, review independence and any residual uncertainty.

## Decision points

- **Choose the comparison.** Confirm the intended base, especially for stacked branches. Include relevant new files and generated changes. If the working tree mixes tasks, describe which hunks you evaluated.
- **Seek disconfirming evidence.** Inspect upstream validation, transaction boundaries, fallbacks and actual dependency versions. Discard a concern when a verified guard excludes the proposed input.
- **Calibrate findings.** A reachable data-loss path deserves more attention than local naming. Explain the mechanism and likely impact. Keep optional improvements separate from merge-blocking issues.

## Red flags

- **The concern relies on an unreachable input.** Check upstream validation and remove the finding if the guard covers the path.
- **The same defect exists on the base.** Report it separately when material. Identify any new exposure introduced by this patch.
- **A passing suite is the only defense.** Find the exact assertion that would fail under the suspected defect.
- **The reviewer starts fixing the patch.** Keep the review read-only and propose a focused remedy unless edits were explicitly requested.

## Worked example

A patch moves notification delivery inside a transaction. Follow what happens when the write commits unsuccessfully after the message is sent. Look for deferred dispatch or an outbox. If neither intervenes, identify the new call site, show how a user could receive a link to a nonexistent record and suggest a forced commit-failure test.

## Completion

**Finish with** findings first, followed by coverage and limits. If none are substantiated, say so and name residual risks. Request a missing baseline when attribution depends on it.

## Verification checklist

- [ ] The reviewed base, candidate and limitations of independence are clear.
- [ ] Material changes were traced through callers and their failure paths.
- [ ] Every reported defect has a reachable trigger, location, impact and supporting evidence.
- [ ] Existing issues, optional improvements and introduced regressions are distinguished.
- [ ] Checks run, untested areas and remaining risks are disclosed even with no findings.
