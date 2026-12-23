---
name: speedrun
description: >-
  Explicit /speedrun: deliver the smallest complete, safe user-visible change with focused verification. Skip optional work, not required safeguards.
---

# Cut the detours

**Start with** the requested outcome, permitted edits, existing changes, constraints and a credible check.

```mermaid
flowchart TD
    A["Define the smallest real outcome"] --> B["Cut unrelated work"] --> C["Verify the outcome and safeguards"]
```

## Procedure

1. Define the shortest real finish line. Use [implement](../implement/SKILL.md) to find the existing entry point and the narrowest owner. Reuse existing rules instead of introducing parallel architecture.

2. Cut speculative abstractions, unrelated cleanup and optional enhancements. Preserve validation, compatibility and recovery obligations; a deadline is not permission to deploy.

3. Use [verify](../verify/SKILL.md) for the requested outcome and likeliest regression. Run required broader checks when shared behavior demands them. Report observed proof and anything still blocked.

## Red flags

- **A helper passes but the real action fails.** Exercise the actual consumer.
- **A shortcut bypasses a required check.** Restore the control and cut something optional.
- **A blocked check vanished.** State the unresolved behavior and impact.

## Worked example

For a duplicate-save fix, reuse the existing operation key at the real write boundary and check both retries and distinct requests. Do not redesign the entire form.

## Completion

**Finish with** the working change, concise evidence and optional work deferred; no premature success claim.

## Verification checklist

- [ ] The actual user-visible path works within tested scope.
- [ ] Required safety and compatibility checks were not cut.
