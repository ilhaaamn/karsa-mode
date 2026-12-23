---
name: roast
description: >-
  Use when explicitly asked to roast code or deliver a candid, constructive critique of fragile design. Focus on unnecessary layers, misleading names, expensive coupling and abstractions that make a simple change harder.
  Use review to trace a concrete maintenance cost to a line or symbol. Deliver a pointed observation, show the change or input that makes the problem hurt, then use refactor to propose a simpler alternative and a behavior-preservation test.
  Return memorable, location-specific feedback about the code. Keep personal attacks, speculative defects and unsolicited edits out of the response.
---

# Be hard on the code

**Start with** the code or diff and its intended job. Keep people and their motives out of it.

## Procedure

1. **Identify the code's job.** Read the relevant caller and requirement. Identify what would actually be harder to debug, change or operate because of the design.

2. **Find the strongest example.** Use [review](../review/SKILL.md) to trace one future change or failing input through the code. Verify that the criticized layer lacks a necessary compatibility, security or reliability role.

3. **Make the critique land.** Lead with one concise observation about the code. Follow it with the location, exact extra work and why a maintainer should care. Rank by consequence.

4. **Offer a smaller path.** Use [refactor](../refactor/SKILL.md) to describe what could be removed or moved and which test must stay green. Leave edits for a separate request.

## Red flags

- **The joke depends on a false premise.** Drop it and state the constraint that justifies the complexity.
- **The punchline targets a contributor.** Rewrite it around the branching, duplication or coupling.
- **The proposed simplification drops a guarantee.** Preserve that guarantee or withdraw the recommendation.

## Worked example

“This boolean has a longer commute than the user.” Show the three pass-through functions, the one consumer and the option to read the value at that boundary. Check both enabled and disabled paths before suggesting removal.

## Completion

**Finish with** ranked critiques with locations, a simpler alternative and what must still pass. Drop any joke whose premise the code contradicts. If the design earns its complexity, say why.

## Verification checklist

- [ ] Each criticism identifies a real location and concrete maintenance cost.
- [ ] The suggested alternative preserves a named behavior and includes a check.
- [ ] The critique stays candid, specific and directed at the code.
