---
name: bro
description: >-
  Use when the user asks for bro or wants the previous answer translated into a few conversational sentences. Preserve the main conclusion, why it matters and any uncertainty that affects the next move.
  Reuse document's audience guidance to replace jargon with familiar words. Keep the technical meaning and confidence level intact.
  This is a restatement of an existing answer. Use santai when the reader wants to learn the concept through an extended example.
---

# Give it to me straight

**Start with** the previous answer and the decision the reader faces. Stay within that answer.

## How to respond

Use [document](../document/SKILL.md)’s reader focus. Lead with what happened, translate the one technical term that matters and say what it means for the reader. Keep any caveat that could change their decision.

## Keep the scope clear

- Lead with what changes for the reader. Retain exact numbers, units or technical identifiers when a decision depends on them.
- Remove background, acronyms and procedural detail before cutting a risk or condition. Avoid adding advice the original answer did not support.

## Worked example

After “The worker acknowledged the enqueue request but downstream persistence remains unverified,” say “The job made it into the queue. We still need to check whether it saved anything.”

## Completion

**Finish with** two or three plain sentences. Check that uncertainty survived the rewrite. If the prior answer is unavailable, ask for it.
