---
name: time-machine
description: >-
  Use when the user asks for time-machine or wants to know when a behavior appeared, what problem a strange branch solved or why an old design survived.
  Use explore to anchor today's behavior, then recall to connect renames, parent diffs, tests and decision records. Identify the first supported behavioral change and distinguish its documented rationale from guesses based on commit metadata.
  Return a concise timeline distinguishing demonstrated changes from inferred intent. Keep the checkout unchanged and identify missing history or inaccessible discussions.
---

# Rewind a decision

**Start with** a symbol or behavior and a historical question. Leave the working tree untouched.

## Procedure

1. **Anchor the behavior.** Use [explore](../explore/SKILL.md) to locate the current symbol, its caller and an example distinguishing old behavior from new. Record the current revision and available history depth.

2. **Follow the trail backward.** Inspect path history through renames and search for the relevant expression, value or test. Skip mechanical reformatting only after confirming the behavior remained unchanged.

3. **Compare candidate revisions.** Read each relevant change against its parent. Check moved paths and merge parents where necessary. Identify the earliest supported introduction and later modifications without switching the user's checkout.

4. **Reconstruct intent.** Use [recall](../recall/SKILL.md) to connect contemporaneous tests, discussion and decision records. Report the timeline with revision anchors, demonstrated differences and confidence in the rationale.

## Red flags

- **The last line edit is a move or formatter.** Follow the earlier path and compare the behavior before attributing origin.
- **History is shallow or discussions are missing.** State the earliest visible change and leave undocumented motives unresolved.

## Worked example

A timeout line was last touched by a formatter. Find when the timeout value changed, compare the preceding version and look for a new failure test. If no discussion survives, report the timing change and leave the reason open.

## Completion

**Finish with** a short timeline with revision anchors and what changed versus why. Verify the earliest claim against the available history. Mark inferred motives and gaps in shallow history.

## Verification checklist

- [ ] The current behavior is tied to a caller and revision.
- [ ] Each material change has supporting before-and-after evidence.
- [ ] Documented intent, inference and inaccessible history are distinguished.
- [ ] The working tree was left untouched.
