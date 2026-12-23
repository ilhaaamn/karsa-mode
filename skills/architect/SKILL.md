---
name: architect
description: >-
  Use when a change crosses service or module boundaries, changes data ownership, commits to an API or integration contract, or requires a difficult-to-reverse technical decision.
  Compare realistic alternatives and record the chosen boundary, example interactions, failure semantics, mixed-version behavior and contract checks.
  Use model-domain for unsettled business meaning, challenge for critique of a proposed design, or decompose once the design is agreed.
---

# Choose where a responsibility belongs

Decide how parts cooperate. Leave product scope and implementation sequencing to their own artifacts.

**Start with** accepted behavior, existing callers, data owners and operational constraints.

```mermaid
flowchart TD
    A["Decide what must change"] --> B["Trace the current interaction"] --> C["Compare alternatives under the same constraints"] --> D["Specify the contract"] --> E["Test coexistence and record the decision"]
```

## Procedure

1. **Identify the decision.** Write the required behavior, invariant at risk, scale, supported versions and what would be costly to undo. Separate known constraints from assumptions needing evidence.

2. **Map the current interaction.** Trace a request to its durable effect and back to the caller. Record who validates, authorizes, writes, retries, serves reads and owns errors. Mark process and transaction boundaries.

3. **Develop alternatives.** Sketch the smallest in-place extension and a credible competing design. For each, show where the rule lives, how callers change, which dependencies are added and what fails together.

4. **Compare against constraints.** Walk the same request, outage and likely future requirement through both options. Identify hard failures before comparing maintenance cost, latency, operational load or ease of reversal.

5. **Specify the selected contract.** Give example inputs, successful outputs and typed failure cases. Define ownership of retries, duplicate handling, ordering and timeouts. State which component owns durable state and how callers observe completion.

6. **Rehearse coexistence.** Pair old and new consumers with the proposed producer. Trace a lost response after a successful write, a retry and a rollback. Specify what protects the invariant at each intermediate version.

7. **Record and test the decision.** Name the rejected alternative and the fact that would justify revisiting it. Provide a contract check for the riskiest assumption. If the assumption is unproven, bound a validation experiment before committing.

## Decision points

- **Look for the rule that must stay together.** Trace who can violate it. A new interface earns its cost when it hides a volatile dependency or prevents competing owners from making inconsistent writes.
- **Describe ambiguous outcomes.** For remote calls distinguish rejection, accepted work and unknown completion. Specify how callers recover or discover prior results after losing a reply.
- **Budget compatibility.** Identify independently deployed consumers and the period when both contracts must work. Say which observation would make a chosen boundary worth revisiting.

## Red flags

- **Two components both believe they own the same write.** Name one authoritative owner or document the coordination protocol and conflict policy.
- **A diagram ends at a network request.** Trace timeout, unknown completion and the caller's recovery path.
- **An extra service has no named operational benefit.** Compare the in-process alternative including deployment, monitoring and support costs.

## Worked example

A client must submit a long report. Compare holding a connection open with returning a job identifier. If clients routinely disconnect, sketch how a client can fetch status, recover the same job after a lost reply and observe terminal failure. Record the additional storage and cleanup costs. Contract tests should cover both a first submission and recovery.

## Completion

**Finish with** a boundary sketch, decision rationale, rejected option and testable contracts. Escalate unresolved ownership, irreversible changes or a dependency whose actual guarantees are unknown.

If the project has no established format, use the [decision record template](references/adr.md).

## Verification checklist

- [ ] Every material constraint is addressed by the design or marked unresolved.
- [ ] A normal request and partial failure have complete paths with accountable owners.
- [ ] Example contracts cover success, rejection and ambiguous completion.
- [ ] Old callers and recovery were checked against intermediate states.
- [ ] The decision records rejected alternatives, contract tests and a reopening condition.
