# New feature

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

## Contract and baseline

Identify the actor and public entry point. Record current behavior for an existing consumer and a request that should remain denied.

## Required stages

Only an explicit operator waiver for the named checkpoint and scope can bypass either pause.

1. **Clarify** — Resolve decisions that change access, defaults, boundary values or existing behavior. Reuse settled decisions and pause only the affected path for missing answers. Present the intent summary and wait for operator confirmation.
2. **Specify** — Give each accepted example an ID, input, expected output and allowed side effects. Cover success, refusal, the exact boundary and an existing client. Present the written specification and wait for separate operator approval.
3. **Test-drive** — Run the smallest new case against the baseline. Confirm it fails for the missing behavior and that the existing control passes. Explain any case already satisfied.
4. **Implement** — Connect the entry point to the actual reader or writer. Exercise the complete path before adding variants. Preserve existing contracts and denial behavior.

## Verification, iteration and review

Run the acceptance cases through the public interface. Challenge the exact limit and a healthy neighbor in iteration. Review denied responses and stored state for unintended disclosure or mutation.

## Route gate

Settle consequential behavior before coding; prove acceptance, denial, boundary and compatibility through real consumers. Record the evidence in `route_gate` and run the [orc goal gate](../skills/orc/SKILL.md) before reporting completion.

## Worked example

**A user wants expiring share links.** Resolve the exact expiry instant, clock and behavior of older links. Record success, denial and boundary examples in a [spec](../skills/specify/references/spec.md). Build one complete path, including existing links. Use a controlled clock to exercise the public reader on both sides of expiry. Review whether denied responses reveal protected content.

Reconfirm settled behavior against the existing contract. Add a focused access review if authorization changes.
