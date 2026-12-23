# Complex initiative

[orc](../skills/orc/SKILL.md) → [navigate](../skills/navigate/SKILL.md) → [clarify](../skills/clarify/SKILL.md) → [architect](../skills/architect/SKILL.md) → [specify](../skills/specify/SKILL.md) → [decompose](../skills/decompose/SKILL.md) → [parallelize](../skills/parallelize/SKILL.md) → [implement](../skills/implement/SKILL.md) → [verify](../skills/verify/SKILL.md) → [iterate](../skills/iterate/SKILL.md) → [review](../skills/review/SKILL.md)

```mermaid
flowchart TD
    A["orc"] --> B["contract"] --> C["baseline"]
    C --> S0["navigate"] --> S1["clarify"] --> S2["architect"] --> S3["specify"] --> S4["decompose"] --> S5["parallelize"] --> S6["implement"] --> V["verify"]
    V --> I["iterate"] --> Q{"Verified?"}
    Q -->|Yes| R["review"] --> G{"goal gate"}
    Q -->|No| G
    G -->|0| P["Complete"]
    G -->|1 correction| F["Correct and revalidate affected stages"] --> V
    G -->|1 incomplete| M["Resume missing stage within budget"]
    G -->|2 or 3| X["Stop and report reason"]
```

## Contract and baseline

List the milestones, their owners, current consumers and a working end-to-end example. Give each deliverable its own contract and record shared constraints.

## Required stages

Only an explicit operator waiver for the named checkpoint and scope can bypass either pause.

1. **Navigate** — Define the overall outcome, next milestone and evidence needed to resume. Mark downstream work that depends on this checkpoint.
2. **Clarify** — Agree on user-visible outcomes during partial delivery, cancellation and retries. Resolve conflicts across owners before assigning work. Present the intent summary and wait for operator confirmation.
3. **Architect** — Choose ownership of shared state and interfaces. Document a failure path, recovery strategy and conditions for revisiting the choice.
4. **Specify** — Freeze a representative payload, error cases and compatibility expectations with both producer and consumer before dependent edits. Present the written specification and wait for separate operator approval.
5. **Decompose** — Order the smallest independently verifiable changes by prerequisite. Give each a completion check and identify where the pieces must meet.
6. **Parallelize** — Decide whether writes and fixtures are isolated. Execute serially without delegation authority or when work overlaps. Record the decision even for a single worker.
7. **Implement** — Deliver one slice through the actual producer and consumer. Stop on contract disagreement, settle ownership and retest the combined path before advancing.

## Verification, iteration and review

Exercise the integrated path and retry a partial failure during iteration. Review cross-milestone assumptions. Carry unfinished contracts and evidence into the next checkpoint without claiming overall completion.

## Route gate

Execute serially without delegation authority. Freeze shared contracts before dependent edits; integrate actual producers and consumers before advancing milestones. Record the evidence in `route_gate` and run the [orc goal gate](../skills/orc/SKILL.md) before reporting completion.

## Worked example

**Move report generation to background workers.** Track the objectives and dependencies across sessions. Agree on cancellation and retry semantics. Sketch ownership and delivery guarantees in a [decision record](../skills/architect/references/adr.md). Convert them into acceptance cases and tasks with prerequisites.

Freeze the payload example before separating worker and client work. Serialize overlapping changes if isolation is unavailable. Exercise lost replies across the combined system. Review recovery and record a [handoff](../skills/handoff/references/handoff.md) at a session boundary. Reopen the decision if the delivery guarantee fails.
