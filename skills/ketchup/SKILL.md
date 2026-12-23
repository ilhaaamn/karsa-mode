---
name: ketchup
description: >-
  Use when the user asks for ketchup or a quick catch-up after stepping away. Reconstruct the latest relevant state with recall and use handoff to identify the next safe action.
  Check the latest reliable checkpoint, identify what changed since then and compress confirmed progress, decisions, blockers and the next move into at most four lines. Flag stale reports and unknown job outcomes.
  Use a full handoff when another contributor needs commands, artifact locations and recovery details to take ownership.
---

# Catch me up

**Start with** the active objective and latest available updates. Skip the full transfer memo.

## Procedure

1. **Find the checkpoint.** Identify the effort and latest reliable update. If several unrelated efforts are equally plausible, ask which one matters.

2. **Check what changed.** Use [recall](../recall/SKILL.md) to compare the last report with current edits, decisions and job status. Keep only changes that affect progress or the next decision.

3. **Select the next move.** Use [handoff](../handoff/SKILL.md) to choose one safe action and its prerequisite. If an operation is pending, prefer a status lookup over a retry.

4. **Compress the answer.** Use up to four short lines for progress, decision, blocker and next move. Omit empty categories. Keep uncertainty visible and skip the full activity log.

## Red flags

- **An old note is the only evidence.** Date the claim and mark it unconfirmed today.
- **The summary becomes a command-by-command transcript.** Keep the one detail the next action actually depends on.

## Worked example

“The import fix passes locally. We kept the old file format for existing clients. The integration run is still pending. Check that run before merging.”

## Completion

**Finish with** at most four short lines. Verify status against current evidence and mark stale or inaccessible information. If the objective is unclear, ask which effort to summarize.

## Verification checklist

- [ ] Progress is current or labeled with its last confirmed checkpoint.
- [ ] The next action respects blockers and pending operations.
- [ ] The update fits four short lines without losing a material caveat.
