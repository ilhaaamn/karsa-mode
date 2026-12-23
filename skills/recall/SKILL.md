---
name: recall
description: >-
  Use when returning after time away, an interrupted run, stale handoff or unfamiliar work-in-progress branch and needing to discover which prior decisions or operations actually happened.
  Reconcile authorized history, current files, revision and authoritative job state; distinguish proposals, approvals, implementation and verified results, then identify the next safe action.
  Use handoff to record today's state for someone else; use explore for current code paths without needing prior session history.
---

# Rebuild the starting point

Establish what remains true today. Avoid making changes or diagnosing team performance during reconstruction.

**Start with** the objective, available authorized notes, repository state and relevant history.

```mermaid
flowchart TD
    A["Bound the question"] --> B["Capture current state"] --> C["Find anchors and rebuild chronology"] --> D["Resolve conflicts"] --> E["Report the resume point"]
```

## Procedure

1. **Bound the reconstruction.** Identify the task, time span and claim that matters for resuming. Start from the current checkout or supplied artifact. Limit historical retrieval to authorized material relevant to that objective.

2. **Record current state first.** Inspect branch, revision, uncommitted changes and visible running work without mutating them. Note what is local, shared or inaccessible and the time of the observation.

3. **Collect prior anchors.** Find the closest handoff, accepted decision, related commits and check or deployment records. Link each claim to a revision, date, environment or job identity. Treat earlier summaries as leads.

4. **Rebuild the timeline.** Order proposals, approvals, edits, tests and external actions. Mark later changes that invalidate earlier results. Separate intent from what actually reached the target environment.

5. **Resolve conflicts.** Use the authoritative source for each question. Compare current files for implementation, a matching run for verification and live status for deployment. Run safe local checks only where they settle a relevant gap.

6. **Report the resume point.** Group facts, superseded items, assumptions and unknowns. Identify the next action safe under all remaining interpretations. If a side effect is uncertain, give a lookup instead of replaying it.

## Decision points

- **Use the right clock.** A note may be newer than a commit while describing an older build. Match dates, revision identifiers and deployment destinations before resolving a contradiction.
- **Separate absence from failure.** Missing local changes might have moved to another branch. Missing output from a remote task may mean access was lost. Check authoritative status where permitted.
- **Limit retrieval.** Start with the active objective and nearest relevant record. Do not import unrelated conversations or preserve private material in the reconstructed brief.

## Red flags

- **A note says done but names no revision.** Find the corresponding artifact and result before treating it as current.
- **A local branch lacks a change seen in history.** Check other relevant revisions and reversions before concluding it was lost.
- **A remote job cannot be found from this account.** Mark access or outcome unknown. Never repeat the operation to find out whether it ran.

## Worked example

A handoff says a feature shipped. The branch contains the implementation but the deployment record points to an earlier revision. Confirm whether the change was separately applied and whether a flag controls exposure. If running state is inaccessible, say the implementation is confirmed and deployment remains unknown. Suggest a version lookup as the next step.

## Completion

**Finish with** confirmed facts with anchors, assumptions, superseded items and the next safe action. If evidence conflicts on an irreversible operation, identify the authoritative record or owner needed before resuming.

## Verification checklist

- [ ] Every material fact has an applicable source, date or revision.
- [ ] Proposals, approvals, implementation and verified effects are distinguished.
- [ ] Conflicting evidence was reconciled or remains explicitly unresolved.
- [ ] No external operation was replayed during reconstruction.
- [ ] The next action follows from the confirmed state and respects remaining uncertainty.
