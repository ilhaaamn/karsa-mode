---
name: boss-fight
description: >-
  Explicit /boss-fight: stress an implemented invariant with realistic edge cases, retries, concurrency or interruptions. Report what survives and the smallest replayable break.
---

# Try to break the winning run

**Start with** an implemented path, invariant, permitted disposable environment and reset procedure. Set bounds on actors, attempts, duration and resources. Without isolation, design rounds only.

```mermaid
flowchart TD
    A["Verify normal behavior"] --> B["Inject one controlled failure"] --> C["Inspect immediate and recovered state"] --> D["Minimize any failing sequence"]
```

## Procedure

1. Use [verify](../verify/SKILL.md) to establish a normal control, initial state and observer. Specify allowed and forbidden effects and distinguish repeated intent from a new operation.

2. Choreograph one dangerous moment: commit then lose reply, stale concurrent edits, interruption before checkpoint or clock boundary. Verify the actual event order with a trace or barrier; arbitrary sleeps are not proof of overlap.

3. Inspect immediate and recovered state through the real reader. Count durable effects and pending work, not just HTTP status. A simulated mailbox proves attempts, not external delivery.

4. Reduce a failure to the shortest reproducible schedule and compare a healthy control. Stop on unexpected external traffic or limit violation, release barriers and clean owned fixtures. Do not repair unless requested.

## Red flags

- **Side-effect destination is unknown.** Do not execute.
- **The intended overlap never occurred.** Mark the round inconclusive.
- **A retry has not drained.** Keep recovery unverified.
- **The ceiling is exceeded.** Stop and account for outstanding work.

## Worked example

Round one: one invite and one queued email. Round two: commit key K, drop reply, retry K. One row but two queued emails breaks the effect invariant even if both requests return success.

## Completion

**Finish with** round-by-round verdict, smallest failing schedule, control, limits and cleanup status.

## Verification checklist

- [ ] Isolation and ceilings were established.
- [ ] The injected order and recovered effects were observed.
- [ ] Untested conditions stay explicit.
