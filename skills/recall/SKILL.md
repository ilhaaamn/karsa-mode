---
name: recall
description: >-
  Reconstruct the state of previous work when returning to an unfamiliar branch, stale handoff or interrupted session. Use available project artifacts, authorized history, decisions and current runtime evidence to determine what actually happened.
  Separate proposals from approvals, committed changes from local edits and completed work from unverified claims. Resolve contradictions with the relevant source.
  Return a grounded resume point with confirmed facts, assumptions, unknowns and the next safe check.
---

# Rebuild the starting point

Establish what remains true today. Avoid making changes or diagnosing team performance during reconstruction.

**Start with** the objective, available authorized notes, repository state and relevant history.

## Procedure

1. Start from the current branch, diff, artifacts and checks. Locate the most recent relevant handoff or decision. Use only history needed for this objective.
2. Order important events by revision or timestamp. Distinguish a proposal, an approved choice, an implemented change and a verified outcome. Resolve discrepancies against the appropriate source for each.
3. Recheck stale claims with read-only observations or safe local tests. Never repeat an external operation to discover whether it ran.

## Decision points

- **Use the right clock.** A note may be newer than a commit while describing an older build. Match dates, revision identifiers and deployment destinations before resolving a contradiction.
- **Separate absence from failure.** Missing local changes might have moved to another branch. Missing output from a remote task may mean access was lost. Check authoritative status where permitted.
- **Limit retrieval.** Start with the active objective and nearest relevant record. Do not import unrelated conversations or preserve private material in the reconstructed brief.

## Worked example

A handoff says a feature shipped. The branch contains the implementation but the deployment record points to an earlier revision. Confirm whether the change was separately applied and whether a flag controls exposure. If running state is inaccessible, say the implementation is confirmed and deployment remains unknown. Suggest a version lookup as the next step.

## Completion

**Finish with** confirmed facts with anchors, assumptions, superseded items and the next safe action. If evidence conflicts on an irreversible operation, identify the authoritative record or owner needed before resuming.
