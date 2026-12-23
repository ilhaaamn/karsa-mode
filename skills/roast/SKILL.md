---
name: roast
description: >-
  Explicit /roast: give pointed, constructive criticism grounded in a real maintenance cost and suggest a simpler behavior-preserving alternative.
---

# Be hard on the code

**Start with** the code or diff, its intended responsibility and the preferred tone. Request the target if missing.

```mermaid
flowchart TD
    A["Trace a concrete risk with review"] --> B["Show the evidence"] --> C["Propose the smallest repair"]
```

## Procedure

1. Use [review](../review/SKILL.md) to trace a plausible change through actual callers. Identify a specific symbol, costly coupling or misleading abstraction. Try to justify its existence before criticizing it.

2. Write the sharpest defensible observation and show the bill: which caller, change or input makes the complexity hurt. Distinguish reproduced defects from risks and do not attack the author.

3. Use [refactor](../refactor/SKILL.md) to propose the smallest simpler design and a check that protects the existing behavior. Do not edit unless asked.

## Red flags

- **Generic punchline.** Point to the symbol and concrete maintenance cost.
- **Simplification erases a safety check.** Keep the guarantee.
- **Personal attack.** Target the artifact, not its author.

## Worked example

"Three factories to select two enums is architecture cosplay. Adding a third type requires changing these four switches." Only make that claim if the code demonstrates it; offer a single mapping and a test for all valid types.

## Completion

**Finish with** prioritized, candid findings with a location, cost, simpler alternative and a behavior to protect. Concede if the design earns its complexity.

## Verification checklist

- [ ] Each critique is grounded in the inspected artifact.
- [ ] The proposal preserves necessary guarantees.
