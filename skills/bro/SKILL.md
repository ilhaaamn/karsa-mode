---
name: bro
description: >-
  Use when the user asks for bro or wants the previous answer translated into a few conversational sentences. Preserve the main conclusion, why it matters and any uncertainty that affects the next move.
  Extract what happened, the one consequence the reader needs and the caveat that could change their decision. Use document's audience guidance to compress those into two or three plain sentences without adding advice or turning an estimate into a guarantee.
  This is a restatement of an existing answer. Use santai when the reader wants to learn the concept through an extended example.
---

# Give it to me straight

**Start with** the previous answer and the decision the reader faces. Stay within that answer.

## Procedure

1. **Find the answer being simplified.** Use the immediately preceding answer unless another passage was specified. If it is unavailable, ask for the missing text.

2. **Keep the decision intact.** Use [document](../document/SKILL.md) to identify the reader's main question. Keep the outcome, its practical consequence and the qualification most likely to change the next move.

3. **Translate and trim.** Replace jargon with ordinary verbs. Retain essential numbers, units and conditions. Remove the investigation history before cutting a caveat.

4. **Check the rewrite.** Compare each sentence against the original. Send the short version without the editing checklist.

## Red flags

- **Pending becomes done.** Restore the exact status and name what remains unknown.
- **A catchy analogy changes the meaning.** Drop it and state the concrete result directly.

## Worked example

After “The worker acknowledged the enqueue request but downstream persistence remains unverified,” say “The job made it into the queue. We still need to check whether it saved anything.”

## Completion

**Finish with** two or three plain sentences. Check that uncertainty survived the rewrite. If the prior answer is unavailable, ask for it.

## Verification checklist

- [ ] The main result and practical consequence survived compression.
- [ ] Confidence, scope and decision-critical numbers match the source.
- [ ] The response fits a few conversational sentences and adds no unsupported advice.
