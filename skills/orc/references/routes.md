# Route examples

These examples clarify the route-specific evidence. They do not create new
commands. Explicitly invoke orc once; the agent selects the route in SKILL.md.
All routes share the contract, baseline, all prescribed stages, verify, iterate, review and final gate.

```mermaid
flowchart TD
    A{"Contract and baseline per objective"}
    A -->|Bug fix| R0["explore → debug → implement"] --> V
    A -->|New feature| R1["clarify → specify → test-drive → implement"] --> V
    A -->|Complex initiative| R2["navigate → clarify → architect → specify → decompose → parallelize → implement"] --> V
    A -->|Production incident| R3["triage → explore → debug → observe"] --> V
    A -->|Critical migration| R4["architect → migrate → release"] --> V
    A -->|Continuous improvement| R5["evolve → enforce"] --> V
    V["verify"] --> I["iterate even on green"]
    I -->|Verified| R["review"] --> G["goal gate"]
    I -->|Unresolved| G
    G -->|Continue within limits| F["Revisit affected stages"] --> V
    G -->|Complete or stopped| S["Report verdict and evidence"]
```

| Route | Example | Mandatory route evidence |
| --- | --- | --- |
| Bug fix | Same receipt-import ID produces duplicate rows. | Failing retry reproduction, healthy distinct-ID control, repaired durable effects. |
| New feature | Add expiring share links. | Agreed expiry boundary and old-link behavior; real before/after boundary and denial checks. |
| Complex initiative | Move synchronous report generation to background workers. | Agreed payload, cancellation and retry semantics; verified integrated consumers; checkpoint across incomplete milestones. |
| Production incident | Confirmed payments stop producing receipts. | Affected and unaffected cohorts, safe mitigation and verified recovery of new and previously affected receipts without another charge. |
| Critical migration | Replace an existing public customer identifier. | Mixed-generation clients, identity reconciliation, interruption/resume and recovery of newer writes; independent review before separately authorized cutover. |
| Continuous improvement | Required suite passes with zero tests. | Failing mandatory-empty suite, valid near neighbor and held-out variant; report measured results rather than assuming improvement from the new prompt. |

For timed monitoring or approved proactive routines, use the host's documented
scheduler and apply the relevant goal route to new actionable work. The routine
itself needs explicit cadence, scope, deduplication, expiry and allowed side
effects. No new schedule is created by this skill.
