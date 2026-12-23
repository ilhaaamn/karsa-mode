---
name: time-machine
description: >-
  Explicit /time-machine: reconstruct when a behavior changed and why, using Git history and decision evidence without modifying the checkout.
---

# Rewind a decision

**Start with** the behavior or symbol, relevant development line and historical question.

```mermaid
flowchart TD
    A["Locate current behavior"] --> B["Read historical changes in place"] --> C["Separate recorded decisions from inference"]
```

## Procedure

1. Use [explore](../explore/SKILL.md) to locate the current caller and an input that distinguishes old and new behavior. Record current revision and local deviations.

2. Read historical objects in place (for example git log -S, git log -G, git show and parent diffs). Account for renames and merges; compare actual behavior against relevant parents, not merely a matching line.

3. Use [recall](../recall/SKILL.md) for explicit decisions, tests and authorized issue history. Separate the first supported change from its documented rationale, inference and unknowns. Distinguish commit from deployment dates.

## Red flags

- **A formatter looks like the origin.** Compare the underlying expression and caller.
- **A timestamp becomes a launch date.** Find deployment evidence or narrow the claim.
- **Rationale is attributed to a person without evidence.** Label it unknown.

## Worked example

An old timeout branch may predate a rename. Show the earliest parent diff that changes the effective timeout; cite an ADR for why, or say the reason is unavailable.

## Completion

**Finish with** a compact revision-anchored timeline and supported explanation, with history gaps; no product edits.

## Verification checklist

- [ ] Relevant parent comparisons support the change.
- [ ] Intent and deployment timing are not invented.
