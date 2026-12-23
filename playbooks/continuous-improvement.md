# Continuous improvement

[orc](../skills/orc/SKILL.md) → [evolve](../skills/evolve/SKILL.md) → [enforce](../skills/enforce/SKILL.md) → [verify](../skills/verify/SKILL.md) → [iterate](../skills/iterate/SKILL.md) → [review](../skills/review/SKILL.md)

```mermaid
flowchart TD
    A["orc"] --> B["contract"] --> C["baseline"]
    C --> S0["evolve"] --> S1["enforce"] --> V["verify"]
    V --> I["iterate"] --> Q{"Verified?"}
    Q -->|Yes| R["review"] --> G{"goal gate"}
    Q -->|No| G
    G -->|0| P["Complete"]
    G -->|1 correction| F["Correct and revalidate affected stages"] --> V
    G -->|1 incomplete| M["Resume missing stage within budget"]
    G -->|2 or 3| X["Stop and report reason"]
```

## Contract and baseline

Collect repeated failures and a valid near neighbor. Record the baseline frequency or observable failure count. Reserve unseen cases before designing a change.

## Required stages

1. **Evolve** — Identify the recurring cause, propose the smallest approved intervention and define a measurable target and rollback condition. Separate ambiguous guidance from a deterministic violation.
2. **Enforce** — For a reliable rule, place a focused check where the failure occurs and give an actionable diagnostic. For ambiguous behavior, document why enforcement is inappropriate and exercise revised guidance instead.

## Verification, iteration and review

Compare before and after results on failures and valid controls. During iteration use a held-out variant and check false positives. Review measured changes and remove or revise an intervention that blocks valid work. Static validation alone cannot establish model improvement.

## Route gate

Compare failure and healthy neighbor, define a measurable approved intervention, evaluate held-out cases; do not infer model improvement from static validation. Record the evidence in `route_gate` and run the [orc goal gate](../skills/orc/SKILL.md) before reporting completion.

## Worked example

**A green build repeatedly runs zero tests.** Compare affected builds with a healthy one. Determine which selection change caused empty discovery. Propose a narrow guard and apply it once approved. Feed the guard an empty mandatory suite, a populated suite and an intentionally optional job.

Verify that only the empty mandatory run blocks. If failure is caused by ambiguous instructions instead of an enforceable rule, revise the instructions and replay the cases without adding a gate.
