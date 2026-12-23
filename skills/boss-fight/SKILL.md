---
name: boss-fight
description: >-
  Use when the user asks for boss-fight or a focused stress test of an implementation under realistic adverse conditions. Look for edge inputs, concurrent changes, duplicate requests, timeouts and interrupted operations that threaten an explicit invariant.
  Use verify to establish a healthy control, force a specific adverse event order in isolation and inspect durable effects after recovery. Compare the result with the invariant and reduce a failure to its smallest repeatable sequence.
  Report what survived, the smallest reproducible break and untested conditions. Avoid live disruption or unbounded load.
---

# Try to break the winning run

**Start with** an implemented path, its invariants and an isolated test environment. Avoid live fault injection.

## Procedure

1. **Choose the invariant.** Name a property that must survive the exercise, such as one durable record per request. State the allowed outcome, forbidden effect and observation point.

2. **Build the arena safely.** Use [verify](../verify/SKILL.md) to establish a normal control on synthetic data in an isolated target. Set a resource ceiling, timeout and reset method. If isolation is unavailable, return a test plan only.

3. **Script the dangerous order.** Choose one realistic boundary or schedule. Pause after a write, drop its reply, then retry. For concurrent operations coordinate specific reads and commits rather than relying on random timing.

4. **Inspect the aftermath.** Read persisted records, queued effects and other externally visible changes from a fresh consumer. Compare the observed order with the intended one and test recovery.

5. **Minimize and report.** Remove one stressor at a time until the failure disappears. Give the smallest failing round, its control, the violated invariant and any untested combinations. Reset owned resources.

## Red flags

- **Both calls returned success.** Count actual effects and inspect the final state before declaring the invariant safe.
- **The intended overlap never happened.** Show the actual event order and repeat with a deterministic barrier.
- **Stress reaches shared resources.** Halt the run and move to isolated fixtures.

## Worked example

A user presses Save again after a lost response. In a disposable fixture let the first save commit, suppress the reply and repeat the request. Check how many records and notifications exist. Two successful replies would still be a failure if the contract permits only one write.

## Completion

**Finish with** a round-by-round verdict, reproducible sequence and smallest failing case. Distinguish simulated failures from observed effects. If isolation fails, stop and return the test design.

## Verification checklist

- [ ] The control was healthy and the intended adverse sequence actually occurred.
- [ ] Final state and side effects were compared with the explicit invariant.
- [ ] Failures have a replayable sequence and simulated effects are labeled.
- [ ] Test resources are accounted for and no live disruption was introduced.
