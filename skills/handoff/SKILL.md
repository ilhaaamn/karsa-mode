---
name: handoff
description: >-
  Prepare a concise continuation brief when work pauses, a session is ending or responsibility moves to another contributor.
  Reconcile the requested outcome with the actual branch, local edits, external operations, decisions, checks and open blockers. Identify the first safe action and what result the next person should expect.
  Return a portable snapshot that avoids private transcripts and prevents repeated side effects. Use navigate for a persistent multi-session plan.
---

# Leave a safe place to resume

Capture the current transition. Keep long-term planning and historical reconstruction separate.

**Start with** the goal, current revision and local diff, decisions, verification results and intended recipient.

## Procedure

1. Compare the actual working state with the plan. Separate committed, local, external and pending work. Identify unrelated edits to preserve.
2. Record why important paths were chosen or ruled out. Link to durable artifacts and summarize results with commands and conditions. Exclude private session content and sensitive output.
3. Identify the first safe next action, its prerequisite and expected observation. Flag running jobs, non-repeatable operations and unknown external state to prevent accidental replay.

## Decision points

- **State where work lives.** Include a revision or artifact reference, relevant uncommitted paths and any private prerequisites by role. A branch name alone cannot recover unsaved local changes.
- **Record the last known effect.** Distinguish issued, acknowledged, completed and verified operations. For a pending job, provide a safe lookup and explain whether replay is allowed.
- **Compress the investigation.** Preserve failed approaches only when repeating them would cost time or create risk. Prefer a short conclusion linked to evidence over a chronological transcript.

## Worked example

A backfill submission timed out after the server returned a job identifier. Record that submission was acknowledged but completion is unknown. Link the job lookup, last confirmed batch and reconciliation query. The next action is to read status and compare progress with the checkpoint. Avoid resubmission until the prior outcome is established.

## Completion

**Finish with** a concise brief with progress, evidence, blockers and next action. Check that a new contributor could locate the right state and continue without repeating a side effect. Mark missing access or ownership.
