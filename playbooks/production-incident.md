# Production incident

[orc](../skills/orc/SKILL.md) → [triage](../skills/triage/SKILL.md) → [explore](../skills/explore/SKILL.md) → [debug](../skills/debug/SKILL.md) → [observe](../skills/observe/SKILL.md) → [verify](../skills/verify/SKILL.md) → [iterate](../skills/iterate/SKILL.md) → [review](../skills/review/SKILL.md)

```mermaid
flowchart TD
    A["orc"] --> B["contract"] --> C["baseline"]
    C --> S0["triage"] --> S1["explore"] --> S2["debug"] --> S3["observe"] --> V["verify"]
    V --> I["iterate"] --> Q{"Verified?"}
    Q -->|Yes| R["review"] --> G{"goal gate"}
    Q -->|No| G
    G -->|0| P["Complete"]
    G -->|1 correction| F["Correct and revalidate affected stages"] --> V
    G -->|1 incomplete| M["Resume missing stage within budget"]
    G -->|2 or 3| X["Stop and report reason"]
```

## Contract and baseline

Record the affected outcome, time window, known impact and a healthy cohort. Keep initial recording brief so authorized emergency containment can proceed immediately.

## Required stages

1. **Triage** — Establish severity, response owner and mitigation authority. Choose a reversible containment action with a rollback signal. Escalate immediately if required authority is missing.
2. **Explore** — Trace a redacted affected event and a healthy one through dependencies. Separate fresh demand, delayed work and lost work.
3. **Debug** — Test the first suspected divergence with safe observations or isolated replay. Avoid repeating irreversible side effects. Keep uncertain causes explicit.
4. **Observe** — Compare completions, demand and backlog age for both cohorts over a representative window. Track fresh outcomes separately from recovery of previously affected work.

## Verification, iteration and review

Recheck both cohorts in a fresh window. Keep the incident open if errors fall while completions remain zero or observations conflict. Review recovery and consequential changes after containment.

## Route gate

Establish severity and permitted mitigation first. Never delay necessary authorized containment for a review; confirm actual recovered outcomes, not just fewer errors. Record the evidence in `route_gate` and run the [orc goal gate](../skills/orc/SKILL.md) before reporting completion.

## Worked example

**Successful payments stop producing receipts.** Estimate impact and record mitigation authority in an [incident report](../skills/triage/references/incident.md). Prioritize safe containment. Follow one redacted transaction across the provider, queue and delivery worker. Compare a healthy transaction before attributing a cause.

Use backlog age and delivery counts to distinguish missing work from delayed work. Verify both fresh purchases and previously affected transactions without charging again. Escalate when data integrity is uncertain or recovery signals disagree.
