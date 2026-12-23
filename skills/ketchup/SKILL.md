---
name: ketchup
description: >-
  Use when the user asks for ketchup or a quick catch-up after stepping away. Reconstruct the latest relevant state with recall and use handoff to identify the next safe action.
  Condense verified progress, key decisions, unresolved blockers and the immediate next move into a few lines. Flag uncertain reports or stale evidence.
  Use a full handoff when another contributor needs commands, artifact locations and recovery details to take ownership.
---

# Catch me up

**Start with** the active objective and latest available updates. Skip the full transfer memo.

## How to respond

Use [recall](../recall/SKILL.md) to check what changed since the last reliable checkpoint. Borrow [handoff](../handoff/SKILL.md)’s next-action test. Keep only progress, decisions, blockers and the first useful move, in that order.

## Keep the scope clear

- Start from the last checkpoint the reader recognizes and report what changed. Keep one decision that affects the next move.
- Do not turn a pending run into a success. Include the job or artifact identifier if the reader needs it to resume safely.

## Worked example

“The import fix passes locally. We kept the old file format for existing clients. The integration run is still pending. Check that run before merging.”

## Completion

**Finish with** at most four short lines. Verify status against current evidence and mark stale or inaccessible information. If the objective is unclear, ask which effort to summarize.
