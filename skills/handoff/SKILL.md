---
name: handoff
description: >-
  Use when pausing a session, transferring an unfinished patch or enabling another contributor to resume safely without repeating work.
  Capture the current branch, edits, relevant decisions, completed checks, pending jobs, blockers, operations not to retry and the first safe next action.
  Use recall when the receiver must reconstruct what actually happened, navigate for a persistent dependency map or document for enduring technical reference.
---

# Leave a safe place to resume

A handoff succeeds when another contributor can make the next decision without guessing what has already happened. The most valuable line may be “The job acknowledged the request but no one observed completion. Read its status before submitting anything.”

The recipient usually has a different checkout, permission set and memory of the project. Write for that reader. Give them a precise starting state, the reason for the last important choice and a way to tell whether the situation has changed since you stopped.

## When to use

- A session is ending with local changes or a failing check, and another session will continue.
- A rollout needs observation beyond the current shift. The next responder needs the cohort, rollback constraints and next decision time.
- Someone else will integrate an isolated task and needs the actual diff, assumptions, conflicts and validation results.
- A dependency prevents further work. The recipient needs to know which result would unblock it and what can continue independently.

## When to skip

If you are returning to the project and need to reconstruct what happened, use `recall` first. If the user wants a quick conversational status update, choose `ketchup` when available. A living plan with several active objectives belongs to `navigate`. Put durable product instructions in `document`. A handoff should link those artifacts and preserve only the facts needed between sessions.

**Start with** the goal, current revision and local diff, decisions, verification results and intended recipient.

## Pick a delivery surface

For a same-session transition, a short response may be enough. For a role change, use the designated issue, project handoff document or other authorized destination. Confirm what the recipient can read. A local absolute path is useful only to someone with the same workspace.

Use a reference to an authorized record in place of a copied transcript. Never put tokens, access URLs carrying credentials, private messages or raw production data into a handoff. If a necessary artifact is sensitive, identify the responsible role and the approved access path.

A handoff request alone does not authorize pushing a branch, starting a job, sending a message or cleaning up someone else's working state.

```mermaid
flowchart TD
    A["Locate the stopping point"] --> B["Inventory work and decisions"] --> C["Record checks and side effects"] --> D["Test the next action"]
```

## Procedure

### 1. Name the handoff point

State the original objective, remaining acceptance criteria, recipient and time of the last observation. Explain what prompted the pause and where the next person should start reading.

Begin with the outcome the user still needs. Record any correction that superseded the original request. If an unfinished task sits inside a larger effort, name the one observable milestone that defines this handoff.

Distinguish a completed implementation waiting for verification from an unimplemented requirement. “Retry support in progress” leaves the reader unable to decide whether to inspect code, run a test or make a product decision.

### 2. Inventory work locations

Check branch, revision, staged and unstaged differences, untracked files, other relevant worktrees and external artifacts. Distinguish your changes from unrelated edits. Mark anything available only in the current workspace.

Use the project's version control tools to inspect what a fresh checkout would contain. Compare the current branch to its base. Then inspect the index, working files, untracked paths and generated outputs separately. Do not assume a shared branch name transfers a local change.

| Where the result lives | What the recipient needs |
| --- | --- |
| In a published revision | Repository, revision, relevant path and expected behavior |
| In a local-only commit | The checkout where it exists and how it can be transferred within scope |
| In staged or unstaged edits | File or hunk, ownership, and what belongs outside this task |
| In a running environment | Environment, operation identity, last observation and safe lookup |
| In an inaccessible dependency | Required capability, responsible role and what remains possible without it |

If file ownership is uncertain, mark the overlap. Never re-stage or discard unrelated work to give the next person a cleaner list.

### 3. Preserve decisions

For each choice affecting continuation, record the reason, rejected path and supporting evidence. Include failed attempts only if repeating them would cause harm or waste significant time.

Keep a decision if reversing it would cause a real problem. Examples include preserving an old client's field name, avoiding a second job submission and retaining an apparently unused fixture that exercises the release build.

For each such choice, give the relevant observation or agreement. If you tried a fix and reverted it, say which evidence ruled it out. Avoid a command-by-command diary of unsuccessful exploration.

### 4. Summarize proof

List commands, starting conditions, outcomes and skips for the current revision. Separate checks that passed before later edits from current evidence. Name the smallest missing check for each pending outcome.

Name the exact claim each check supports. Note the revision or local state, fixture conditions and meaningful result. “Tests passed” could mean a targeted case, a skipped suite or an earlier build.

When an edit followed the last successful run, identify what it invalidated. A documentation spelling correction rarely invalidates a database integration run. A change to how request keys are generated can invalidate every previous retry result.

### 5. Account for side effects

Record job references, last confirmed status, checkpoint and a safe read-only lookup. Flag operations with unknown completion explicitly. Exclude credential values and private conversation excerpts.

Use explicit operation states. “Requested” means a call was attempted. “Acknowledged” requires evidence from the other side. “Completed” may still require checking the final consumer. “Unknown” is the right answer when the client lost contact before it received a result.

Where an action could charge, delete, send or deploy, write the no-replay condition before describing the next mutation. A lost response after a commit is one of the easiest ways for the next contributor to repeat an irreversible effect.

### 6. Test the handoff

Write the next action, prerequisite and expected result. Follow the referenced paths and verify the starting state is reachable by the recipient. Explain how to resolve a missing permission or local-only dependency.

Do a brief cold read. If you had only this note, which branch would you open, which operation would you inspect, and how would you distinguish success from a stale result? Carry out the safe read portion when available. Correct broken references or ambiguous directions.

If two possible observations require different next actions, include both. “If the job succeeded, compare the stored output. If still running, continue observing the existing job. If status is missing, ask the owner to locate the operation before retrying.” This is more actionable than “rerun if necessary.”

## What the next person actually needs

Use the smallest set of fields that preserves the ability to resume.

```text
Goal and remaining example
Checkpoint and last observation time
Changes available in the shared revision
Local-only changes and unrelated work to preserve
Decision, evidence and condition for reconsideration
Checks run, observed outcomes and gaps
Pending operation, lookup and replay restriction
First action, expected result and branch if it differs
```

## Common rationalizations

| Temptation | What can go wrong |
| --- | --- |
| “The branch contains everything.” | It may omit a generator input or a local fix required for tests. |
| “The next person knows the history.” | They may remember the original requirement that the user corrected. |
| “The timed-out job failed.” | The operation may already be durable. Obtain status before initiating a replacement. |
| “A full transcript is safer.” | Private details spread while the decision that matters becomes harder to find. |

## Red flags

- **The only instruction is to pull a branch with uncommitted work.** List the local paths and arrange an authorized transfer before assuming the recipient has them.
- **A timed-out operation is listed as failed.** Check its status or label the outcome unknown. Give the next reader a safe lookup before retrying.
- **The note copies a session transcript.** Replace it with decisions, evidence and sanitized links relevant to the task.
- **The first instruction changes state before checking it.** Put the authoritative lookup first and state what outcome permits the change.
- **A green result predates the current change.** Label that result as historical and name the smallest affected rerun.
- **The next person lacks the permissions assumed in the note.** Give the authorized role and a safe alternative for progress.

## Worked example

A teammate is taking over the import feature. An earlier update says “Tests passed, staging timed out, try again.” Inspection reveals a shared branch at revision R14, a later local change to request-key generation, a staged guide edit belonging to a teammate and an import job that returned an identifier before the connection closed.

**What changes after inspection?** The previous tests exercised R14 and cannot establish the behavior of the new key generator. A fresh checkout does not contain that change. A new staging submission might choose a different key and duplicate a job that already succeeded.

**Check the intended first action.** Read the operation status in the approved staging console. Suppose it reports `complete` for job J48. The next step is to inspect the imported identities. The earlier recommendation to rerun is now actively misleading.

**Example handoff for the team**

> **Remaining goal** — Confirm that resubmitting one logical import creates one set of records while a new import still works.
>
> **Checkpoint** — Shared revision R14. A local edit to `src/request_key` remains only in the original workspace. The staged guide change belongs to a separate task. Leave it alone.
>
> **Evidence** — The retry test passed on R14 with a stable key. It has not run since the local edit. Staging J48 reported complete at 16:10 UTC. Nobody has reconciled its rows.
>
> **First move** — Open J48 read-only and compare stored record IDs against the approved synthetic fixture. Do not submit another import. If IDs agree, arrange the local edit transfer and rerun the two-request regression in isolation. If duplicates exist, preserve the IDs and inspect the original attempts before any cleanup.

If the recipient cannot access staging, move that observation to the authorized operator and give the recipient the local regression work. Make the split explicit instead of marking the whole effort blocked.

## Stop and hand off

**Finish with** a concise brief with progress, evidence, blockers and next action. Check that a new contributor could locate the right state and continue without repeating a side effect. Mark missing access or ownership.

Stop when the next person knows where to resume and which observation should change their plan. Keep long-running decisions in `navigate` and link the existing map. If the evidence conflicts, give `recall` the specific records to reconcile. If the user only requested the transfer, avoid taking the downstream action on the recipient's behalf.

If the project has no established format, use the [handoff template](references/handoff.md).

## Verification checklist

- [ ] The recipient can identify the objective, exact checkpoint and outstanding criteria.
- [ ] Committed, staged, local and external state are distinguished, including unrelated work to preserve.
- [ ] Checks identify what actually ran and which results became stale.
- [ ] Pending effects have a safe status check and explicit replay constraints.
- [ ] The first next step has a prerequisite and an observable success condition.
- [ ] Any correction that changed the goal is reflected in the current brief.
- [ ] The recipient can reach the referenced artifacts or identify who must provide access.
- [ ] The brief contains no private session history or sensitive evidence that the recipient does not need.
