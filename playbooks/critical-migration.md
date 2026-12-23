# Critical migration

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

## Contract and baseline

Inventory readers, writers, versions and accepted writes. Identify the known-good recovery target and establish a disposable rehearsal dataset.

## Required stages

1. **Architect** — Define authority for each field during coexistence, identity mapping, compatibility window and conditions for retiring old behavior. Resolve conflicting writes before rehearsal.
2. **Migrate** — Rehearse additive changes with old and new clients. Interrupt and resume the backfill while accepting edits. Compare individual identities and values, inspect exceptions and recover writes made after the checkpoint.
3. **Release** — Assess readiness only. Document rollout order, monitoring, abort conditions and recovery owner. Hold destructive cleanup while a legacy writer remains active.

## Verification, iteration and review

Repeat interruption at another checkpoint and compare against an uninterrupted control. Require independent review and separate authorization after review before cutover. A readiness verdict grants no live access.

## Route gate

Assess release readiness only until separately authorized after review. Resolve mixed-client rules; prove identity-level reconciliation, interruption and recovery of accepted writes. Independent review and separate cutover authority required. Record the evidence in `route_gate` and run the [orc goal gate](../skills/orc/SKILL.md) before reporting completion.

## Worked example

**Replace a public customer identifier.** Identify old consumers and new writers. Define the compatibility window, additive rollout, mapping invariants and recovery strategy. Rehearse an interrupted backfill and concurrent edits on disposable data. Reconcile identities, inspect exceptional records and repeat the recovery drill.

Have a reviewer challenge the proposed removal of the old field. Assess readiness before review. Hold release if consumers still require it, recovery loses writes or approval is absent. After an authorized rollout, confirm the running version and check both client generations.
