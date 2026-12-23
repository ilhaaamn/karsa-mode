---
name: architect
description: >-
  Design or revise module boundaries, APIs, data ownership and integration contracts when a change crosses components or commits the project to a difficult-to-reverse choice.
  Use current callers and failure scenarios to compare a minimal extension with alternatives, including compatibility, retries and operating cost.
  Return a decision record with example interactions, rejected options, consequences and contract checks. Implementation and rollout remain separate.
---

# Choose where a responsibility belongs

Decide how parts cooperate. Leave product scope and implementation sequencing to their own artifacts.

**Start with** accepted behavior, existing callers, data owners and operational constraints.

## Procedure

1. Trace one normal interaction and one failure through today's boundaries. Locate where a business rule or piece of data changes hands.
2. Compare the smallest extension with a credible alternative. Weigh change frequency, coupling, failure containment, compatibility and operating cost against the constraints.
3. Describe the chosen interface with example inputs, outputs, error semantics and ownership of validation, writes and retries. Include version transitions where existing callers remain live.
4. Walk a partial failure and a future rule change through the design. Identify the contract test that exposes a broken assumption.

## Decision points

- **Look for the rule that must stay together.** Trace who can violate it. A new interface earns its cost when it hides a volatile dependency or prevents competing owners from making inconsistent writes.
- **Describe ambiguous outcomes.** For remote calls distinguish rejection, accepted work and unknown completion. Specify how callers recover or discover prior results after losing a reply.
- **Budget compatibility.** Identify independently deployed consumers and the period when both contracts must work. Say which observation would make a chosen boundary worth revisiting.

## Worked example

A client must submit a long report. Compare holding a connection open with returning a job identifier. If clients routinely disconnect, sketch how a client can fetch status, recover the same job after a lost reply and observe terminal failure. Record the additional storage and cleanup costs. Contract tests should cover both a first submission and recovery.

## Completion

**Finish with** a boundary sketch, decision rationale, rejected option and testable contracts. Escalate unresolved ownership, irreversible changes or a dependency whose actual guarantees are unknown.
