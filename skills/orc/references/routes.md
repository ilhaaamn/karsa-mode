# Route examples

These examples clarify the route-specific evidence. They do not create new
commands. Explicitly invoke orc once; the agent selects the route in SKILL.md.
All routes share the contract, verify, review, correct-or-stop and final gate.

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
