---
name: time-machine
description: >-
  Use when the user asks for time-machine or wants to know when a behavior appeared, what problem a strange branch solved or why an old design survived.
  Combine explore and recall to follow Git history through renames, inspect parent diffs and reconcile tests, discussions and decision records.
  Return a concise timeline distinguishing demonstrated changes from inferred intent. Keep the checkout unchanged and identify missing history or inaccessible discussions.
---

# Rewind a decision

**Start with** a symbol or behavior and a historical question. Leave the working tree untouched.

## How to respond

Use [explore](../explore/SKILL.md) to anchor the current path, then [recall](../recall/SKILL.md) to reconcile evidence. Follow renames, search for the introduced behavior and compare the change to its parent. Connect tests, discussions and decision records to the relevant revisions.

## Keep the scope clear

- Distinguish a file move or reformat from the first behavioral change. Check the parent version and related tests before assigning significance to a revision.
- Use a decision record or contemporaneous discussion for motive. A commit date or author alone cannot establish rationale.

## Worked example

A timeout line was last touched by a formatter. Find when the timeout value changed, compare the preceding version and look for a new failure test. If no discussion survives, report the timing change and leave the reason open.

## Completion

**Finish with** a short timeline with revision anchors and what changed versus why. Verify the earliest claim against the available history. Mark inferred motives and gaps in shallow history.
