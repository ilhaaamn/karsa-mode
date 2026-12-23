---
name: handoff
description: >-
  Prepare a concise continuation brief when work pauses, a session is ending or responsibility moves to another contributor.
  Inspect the branch, staged and local edits, pending jobs and last observed check results. Tell the next contributor what to preserve, which operations are unsafe to repeat, and the first action and expected observation that will let them resume.
  Return a portable snapshot that avoids private transcripts and prevents repeated side effects. Use navigate for a persistent multi-session plan.
---

# Leave a safe place to resume

Capture the current transition. Keep long-term planning and historical reconstruction separate.

**Start with** the goal, current revision and local diff, decisions, verification results and intended recipient.

## Procedure

1. **Name the handoff point.** State the original objective, remaining acceptance criteria, recipient and time of the last observation. Explain what prompted the pause and where the next person should start reading.

2. **Inventory work locations.** Check branch, revision, staged and unstaged differences, untracked files, other relevant worktrees and external artifacts. Distinguish your changes from unrelated edits. Mark anything available only in the current workspace.

3. **Preserve decisions.** For each choice affecting continuation, record the reason, rejected path and supporting evidence. Include failed attempts only if repeating them would cause harm or waste significant time.

4. **Summarize proof.** List commands, starting conditions, outcomes and skips for the current revision. Separate checks that passed before later edits from current evidence. Name the smallest missing check for each pending outcome.

5. **Account for side effects.** Record job references, last confirmed status, checkpoint and a safe read-only lookup. Flag operations with unknown completion explicitly. Exclude credential values and private conversation excerpts.

6. **Test the handoff.** Write the next action, prerequisite and expected result. Follow the referenced paths and verify the starting state is reachable by the recipient. Explain how to resolve a missing permission or local-only dependency.

## Decision points

- **State where work lives.** Include a revision or artifact reference, relevant uncommitted paths and any private prerequisites by role. A branch name alone cannot recover unsaved local changes.
- **Record the last known effect.** Distinguish issued, acknowledged, completed and verified operations. For a pending job, provide a safe lookup and explain whether replay is allowed.
- **Compress the investigation.** Preserve failed approaches only when repeating them would cost time or create risk. Prefer a short conclusion linked to evidence over a chronological transcript.

## Red flags

- **The only instruction is to pull a branch with uncommitted work.** List the local paths and arrange an authorized transfer before assuming the recipient has them.
- **A timed-out operation is listed as failed.** Check its status or label the outcome unknown. Give the next reader a safe lookup before retrying.
- **The note copies a session transcript.** Replace it with decisions, evidence and sanitized links relevant to the task.

## Worked example

A backfill submission timed out after the server returned a job identifier. Record that submission was acknowledged but completion is unknown. Link the job lookup, last confirmed batch and reconciliation query. The next action is to read status and compare progress with the checkpoint. Avoid resubmission until the prior outcome is established.

## Completion

**Finish with** a concise brief with progress, evidence, blockers and next action. Check that a new contributor could locate the right state and continue without repeating a side effect. Mark missing access or ownership.

## Verification checklist

- [ ] The recipient can identify the objective, exact checkpoint and outstanding criteria.
- [ ] Committed, staged, local and external state are distinguished, including unrelated work to preserve.
- [ ] Checks identify what actually ran and which results became stale.
- [ ] Pending effects have a safe status check and explicit replay constraints.
- [ ] The first next step has a prerequisite and an observable success condition.
