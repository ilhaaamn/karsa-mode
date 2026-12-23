# From intent to evidence

Explicitly invoke [orc](../skills/orc/SKILL.md) for the full workflow. Each example starts with contract and baseline and ends with the executable goal gate. Revalidate existing evidence at every prescribed stage. Always run iterate, even on first-pass success. No sequence grants authority to delegate, publish or modify live systems.

## Bug fix

[orc](../skills/orc/SKILL.md) → [explore](../skills/explore/SKILL.md) → [debug](../skills/debug/SKILL.md) → [implement](../skills/implement/SKILL.md) → [verify](../skills/verify/SKILL.md) → [iterate](../skills/iterate/SKILL.md) → [review](../skills/review/SKILL.md)

```mermaid
flowchart TD
    A["orc"] --> B["contract"] --> C["baseline"]
    C --> S0["explore"] --> S1["debug"] --> S2["implement"] --> V["verify"]
    V --> I["iterate"] --> Q{"Verified?"}
    Q -->|Yes| R["review"] --> G{"goal gate"}
    Q -->|No| G
    G -->|0| P["Complete"]
    G -->|1 correction| F["Correct and revalidate affected stages"] --> V
    G -->|1 incomplete| M["Resume missing stage within budget"]
    G -->|2 or 3| X["Stop and report reason"]
```

**A retried import creates duplicate rows.** Trace the request and write boundary. Reproduce the duplicate with the original retry order, isolate the first divergent state and preserve that sequence as a regression test. After the fix, compare the stored rows for a retry and a genuinely new import. Ask a reviewer to check concurrent submissions and data integrity.

If the issue disappears under instrumentation, control the ordering in a fixture. Keep the diagnosis provisional until the failure can be explained. Use a [PR summary](../templates/pr.md) to carry the evidence.

## New feature

[orc](../skills/orc/SKILL.md) → [clarify](../skills/clarify/SKILL.md) → [specify](../skills/specify/SKILL.md) → [test-drive](../skills/test-drive/SKILL.md) → [implement](../skills/implement/SKILL.md) → [verify](../skills/verify/SKILL.md) → [iterate](../skills/iterate/SKILL.md) → [review](../skills/review/SKILL.md)

```mermaid
flowchart TD
    A["orc"] --> B["contract"] --> C["baseline"]
    C --> S0["clarify"] --> S1["specify"] --> S2["test-drive"] --> S3["implement"] --> V["verify"]
    V --> I["iterate"] --> Q{"Verified?"}
    Q -->|Yes| R["review"] --> G{"goal gate"}
    Q -->|No| G
    G -->|0| P["Complete"]
    G -->|1 correction| F["Correct and revalidate affected stages"] --> V
    G -->|1 incomplete| M["Resume missing stage within budget"]
    G -->|2 or 3| X["Stop and report reason"]
```

**A user wants expiring share links.** Resolve the exact expiry instant, clock and behavior of older links. Record success, denial and boundary examples in a [spec](../skills/specify/references/spec.md). Build one complete path, including existing links. Use a controlled clock to exercise the public reader on both sides of expiry. Review whether denied responses reveal protected content.

Reconfirm settled behavior against the existing contract. Add a focused access review if authorization changes.

## Complex initiative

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

**Move report generation to background workers.** Track the objectives and dependencies across sessions. Agree on cancellation and retry semantics. Sketch ownership and delivery guarantees in a [decision record](../skills/architect/references/adr.md). Convert them into acceptance cases and tasks with prerequisites.

Freeze the payload example before separating worker and client work. Serialize overlapping changes if isolation is unavailable. Exercise lost replies across the combined system. Review recovery and record a [handoff](../skills/handoff/references/handoff.md) at a session boundary. Reopen the decision if the delivery guarantee fails.

## Production incident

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

**Successful payments stop producing receipts.** Estimate impact and record mitigation authority in an [incident report](../skills/triage/references/incident.md). Prioritize safe containment. Follow one redacted transaction across the provider, queue and delivery worker. Compare a healthy transaction before attributing a cause.

Use backlog age and delivery counts to distinguish missing work from delayed work. Verify both fresh purchases and previously affected transactions without charging again. Escalate when data integrity is uncertain or recovery signals disagree.

## Critical migration

[orc](../skills/orc/SKILL.md) → [architect](../skills/architect/SKILL.md) → [migrate](../skills/migrate/SKILL.md) → [release](../skills/release/SKILL.md) → [verify](../skills/verify/SKILL.md) → [iterate](../skills/iterate/SKILL.md) → [review](../skills/review/SKILL.md)

```mermaid
flowchart TD
    A["orc"] --> B["contract"] --> C["baseline"]
    C --> S0["architect"] --> S1["migrate"] --> S2["release"] --> V["verify"]
    V --> I["iterate"] --> Q{"Verified?"}
    Q -->|Yes| R["review"] --> G{"goal gate"}
    Q -->|No| G
    G -->|0| P["Complete"]
    G -->|1 correction| F["Correct and revalidate affected stages"] --> V
    G -->|1 incomplete| M["Resume missing stage within budget"]
    G -->|2 or 3| X["Stop and report reason"]
```

**Replace a public customer identifier.** Identify old consumers and new writers. Define the compatibility window, additive rollout, mapping invariants and recovery strategy. Rehearse an interrupted backfill and concurrent edits on disposable data. Reconcile identities, inspect exceptional records and repeat the recovery drill.

Have a reviewer challenge the proposed removal of the old field. Assess readiness before review. Hold release if consumers still require it, recovery loses writes or approval is absent. After an authorized rollout, confirm the running version and check both client generations.

## Continuous improvement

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

**A green build repeatedly runs zero tests.** Compare affected builds with a healthy one. Determine which selection change caused empty discovery. Propose a narrow guard and apply it once approved. Feed the guard an empty mandatory suite, a populated suite and an intentionally optional job.

Verify that only the empty mandatory run blocks. If failure is caused by ambiguous instructions instead of an enforceable rule, revise the instructions and replay the cases without adding a gate.
