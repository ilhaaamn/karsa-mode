# Bug fix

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

## Contract and baseline

Capture the smallest failing input, the expected result and a neighboring input that already works. Preserve the original timing or ordering when it matters.

## Required stages

1. **Explore** — Trace the public entry point through state changes to the affected consumer. Identify the first place where failing and healthy paths can be compared.
2. **Debug** — Replay both paths under the same conditions. Change one factor to test the suspected cause. If reproduction fails, record the missing evidence and keep causal claims provisional.
3. **Implement** — Protect the failing sequence with a regression check. Repair the responsible boundary and preserve the healthy path. Check for partial or duplicate effects after retries.

## Verification, iteration and review

Replay the original failure and control through the consumer. Challenge a different ordering or concurrent request during iteration. Review durable state and any downstream effects. Keep the fix open if the original outcome cannot be verified.

## Route gate

Establish a failing reproduction or explicit evidence gap; protect the healthy control and replay real effects. Record the evidence in `route_gate` and run the [orc goal gate](../skills/orc/SKILL.md) before reporting completion.

## Worked example

**A retried import creates duplicate rows.** Trace the request and write boundary. Reproduce the duplicate with the original retry order, isolate the first divergent state and preserve that sequence as a regression test. After the fix, compare the stored rows for a retry and a genuinely new import. Ask a reviewer to check concurrent submissions and data integrity.

If the issue disappears under instrumentation, control the ordering in a fixture. Keep the diagnosis provisional until the failure can be explained. Use a [PR summary](../templates/pr.md) to carry the evidence.
