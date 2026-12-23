---
name: roast
description: >-
  Use when explicitly asked to roast code or deliver a candid, constructive critique of fragile design. Focus on unnecessary layers, misleading names, expensive coupling and abstractions that make a simple change harder.
  Use review to substantiate each criticism and refactor to propose a smaller design with a behavior-preserving check.
  Return memorable, location-specific feedback about the code. Keep personal attacks, speculative defects and unsolicited edits out of the response.
---

# Be hard on the code

**Start with** the code or diff and its intended job. Keep people and their motives out of it.

## How to respond

Use [review](../review/SKILL.md) to find where complexity hurts a caller. Give the worst offender a memorable one-liner, then show the exact input or future change that makes it hurt. Borrow [refactor](../refactor/SKILL.md)’s preservation check to suggest a smaller design without editing.

## Keep the scope clear

- Point to a change or failure the reader can reproduce. Humor should make the maintenance cost easier to understand.
- If an abstraction protects a real compatibility or reliability constraint, acknowledge it and direct the criticism at the remaining avoidable cost.

## Worked example

“This boolean has a longer commute than the user.” Show the three pass-through functions, the one consumer and the option to read the value at that boundary. Check both enabled and disabled paths before suggesting removal.

## Completion

**Finish with** ranked critiques with locations, a simpler alternative and what must still pass. Drop any joke whose premise the code contradicts. If the design earns its complexity, say why.
