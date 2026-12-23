---
name: debug
description: >-
  Explain and repair a specific failure such as a regression after a merge, a flaky test, an unexpected response or an intermittent lost update.
  Reproduce the mismatch, narrow the first incorrect state, compare competing explanations through controlled observations and verify the causal mechanism.
  For a fix request, add regression coverage and replay the failing path. For diagnosis alone, report the evidence and unresolved hypotheses. Use triage first when active impact needs coordination.
---

# Find the first wrong state

Resolve a specific defect. Incident coordination and service restoration decisions stay with the incident owner.

**Start with** expected and actual behavior, a failing input or trace, environment and revision.

## Procedure

1. Reproduce safely and capture the mismatch before edits. Reduce inputs while keeping the failure. For intermittent cases, record frequency, ordering and a comparable success.
2. Trace backwards from the symptom to where state first diverges. Rank competing explanations. Predict a different observation for each and change one variable to discriminate.
3. Confirm the mechanism by controlling the suspected cause and checking a nearby case that should stay healthy. Remove temporary diagnostics without disturbing other work.
4. If a fix is in scope, capture the failure in a regression case, correct the responsible boundary and replay the original path and unaffected neighbors.

## Decision points

- **The local run succeeds.** Compare revision, workload, flags, dependency versions, clock and ordering with the failed run. Capture a minimal sanitized trace at the first boundary where the two differ.
- **Timing is involved.** Prefer controlling the order of events to repeatedly sleeping and retrying. Record how many attempts failed before and after. A quiet run without the triggering schedule gives weak evidence.
- **A patch hides the symptom.** Remove or disable the suspected cause in isolation and repeat the same input. Check the underlying state for dropped work or swallowed errors.

## Worked example

A cart occasionally loses the first of two additions. Compare the payloads at receipt, storage and readback. If both requests read the same old cart before either writes, force that order in a fixture and compare with sequential execution. A regression test must assert both items remain after the writes, even when both responses say success.

## Completion

**Finish with** reproduction steps, the causal chain and evidence for the fix or diagnosis. If the failure cannot be isolated, report competing hypotheses and the next discriminating observation. Keep speculation out of the root cause.
