---
name: boss-fight
description: >-
  Use when the user asks for boss-fight or a focused stress test of an implementation under realistic adverse conditions. Look for edge inputs, concurrent changes, duplicate requests, timeouts and interrupted operations that threaten an explicit invariant.
  Use verify to compare a normal control with a deliberate failure sequence in isolation.
  Report what survived, the smallest reproducible break and untested conditions. Avoid live disruption or unbounded load.
---

# Try to break the winning run

**Start with** an implemented path, its invariants and an isolated test environment. Avoid live fault injection.

## How to respond

Use [verify](../verify/SKILL.md) with a normal control. Pick the nastiest credible interaction, such as a retry after a write succeeds but the reply is lost. Force a specific interleaving if concurrency matters. Inspect persistent state as well as the response.

## Keep the scope clear

- Select the failure that would cause the most consequential plausible state violation. A large random input set is rarely the only way to expose it.
- Name the expected final state before running the sequence. Include partial writes, duplicated effects and cleanup in the verdict.

## Worked example

A user presses Save again after a lost response. In a disposable fixture let the first save commit, suppress the reply and repeat the request. Check how many records and notifications exist. Two successful replies would still be a failure if the contract permits only one write.

## Completion

**Finish with** a round-by-round verdict, reproducible sequence and smallest failing case. Distinguish simulated failures from observed effects. If isolation fails, stop and return the test design.
