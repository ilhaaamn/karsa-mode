---
name: roast
description: Use when asked for roast to give a blunt but constructive critique of code complexity and fragility.
---

# Be hard on the code

**Start with** the code or diff and its intended job. Keep people and their motives out of it.

Use [review](../review/SKILL.md) to find where complexity hurts a caller. Give the worst offender a memorable one-liner, then show the exact input or future change that makes it hurt. Borrow [refactor](../refactor/SKILL.md)’s preservation check to suggest a smaller design without editing.

**Finish with** ranked critiques with locations, a simpler alternative and what must still pass. Drop any joke whose premise the code contradicts. If the design earns its complexity, say why.
