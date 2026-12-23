---
name: debug
description: >-
  Explain and repair a specific failure such as a regression after a merge, a flaky test, an unexpected response or an intermittent lost update.
  Capture a failing and healthy run, locate the first differing state, predict what competing causes would produce and vary one factor to separate them. For flaky tests, control ordering or input state and report failure frequency before and after.
  For a fix request, add regression coverage and replay the failing path. For diagnosis alone, report the evidence and unresolved hypotheses. Use triage first when active impact needs coordination.
---

# Find the first wrong state

Resolve a specific defect. Incident coordination and service restoration decisions stay with the incident owner.

**Start with** expected and actual behavior, a failing input or trace, environment and revision.

## Procedure

1. **Define the discrepancy.** Write expected behavior and its source beside the actual symptom, affected revision, environment and last known success. Determine whether the request covers diagnosis, a fix or both. Route ongoing loss to incident handling immediately.

2. **Reproduce without edits.** Use the smallest safe copy of the reported input and the original entry point. Capture the command, first relevant error and resulting state. For intermittent failures, record failures per attempt and a successful run with the same setup.

3. **Shrink the case.** Remove one input field, dependency or preceding action at a time. After each removal rerun the same assertion. Restore the last necessary factor if the failure vanishes. Keep the shortest failing sequence and a neighboring working case.

4. **Find the first divergence.** Follow both runs across parsing, state transitions, external calls and readback. At each boundary compare incoming value, decision and outgoing state. Add temporary, redacted observations only where the trace is missing.

5. **Separate explanations.** For each plausible cause write a predicted observation and what would rule it out. Pick the safest experiment where predictions differ. Change a single factor, record the result and discard explanations contradicted by it.

6. **Prove the mechanism.** Control the suspected cause in a disposable fixture. Demonstrate that introducing it reproduces the failure and removing it restores the expected result where feasible. If that is impossible, state the uncertainty. End diagnosis-only requests here.

7. **Capture and fix the defect.** Run a regression case against the unfixed path and inspect the reason for failure. Correct the first responsible boundary. Avoid changing unrelated defaults, error handling or assertions to make the test green.

8. **Replay from a clean state.** Run the regression, original reproduction and healthy neighbor. Compare side effects and rerun the triggering schedule for intermittent failures. Remove temporary instrumentation and repeat the decisive check.

## Decision points

- **The local run succeeds.** Compare revision, workload, flags, dependency versions, clock and ordering with the failed run. Capture a minimal sanitized trace at the first boundary where the two differ.
- **Timing is involved.** Prefer controlling the order of events to repeatedly sleeping and retrying. Record how many attempts failed before and after. A quiet run without the triggering schedule gives weak evidence.
- **A patch hides the symptom.** Remove or disable the suspected cause in isolation and repeat the same input. Check the underlying state for dropped work or swallowed errors.

## Red flags

- **Only the last exception is explained.** Follow the chain to the first incorrect value. A later null check may merely conceal corruption.
- **Two variables changed in a successful trial.** Separate the changes and repeat before claiming causality.
- **Sleep, retry or exception suppression makes the test pass.** Inspect the missing work and force the original order. Keep retries only if required by the contract and safe for side effects.
- **No reproduction and no distinguishing trace.** Report hypotheses and the next observation. Avoid shipping a speculative change as a proven fix.

## Worked example

A cart occasionally loses the first of two additions. Compare the payloads at receipt, storage and readback. If both requests read the same old cart before either writes, force that order in a fixture and compare with sequential execution. A regression test must assert both items remain after the writes, even when both responses say success.

## Completion

**Finish with** reproduction steps, the causal chain and evidence for the fix or diagnosis. If the failure cannot be isolated, report competing hypotheses and the next discriminating observation. Keep speculation out of the root cause.

## Verification checklist

- [ ] The reproducer identifies the exact input, environment, expected state and observed mismatch.
- [ ] A healthy comparison or controlled experiment separates the preferred cause from alternatives.
- [ ] The causal chain explains both the trigger and the user-visible symptom, or its uncertain links are explicit.
- [ ] For a fix, the regression failed for the original reason before the change and passed afterward.
- [ ] The original path and unaffected neighbor were replayed, including stored state where relevant.
- [ ] Diagnostics are removed and any remaining variability or missing environment is disclosed.
