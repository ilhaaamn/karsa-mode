---
name: navigate
description: >-
  Keep a multi-session initiative coherent when several teams, milestones or open decisions depend on each other. Use when priorities drift, a blocker spans tasks or the next useful decision is unclear.
  Maintain one durable map linking each outcome to its exit condition, unresolved decisions and prerequisites. Reconcile shipped behavior with prior notes, find the first unresolved dependency on the critical path and update the map without erasing earlier rationale.
  Recommend the next choice that unlocks progress. Use handoff for a one-time transfer of current work.
---

# Find the decision blocking progress

Maintain a living view of the initiative. A single-session recap belongs in a handoff.

**Start with** the outcome, existing planning location, current evidence and constraints on who can decide.

## Procedure

1. **Locate the current map.** Check planning documents, issue trackers and recent handoffs. Choose the existing canonical location and record the revision or date. If persistence is unavailable, work in a portable snapshot.

2. **Define outcomes.** Give each objective a stable identifier, user-visible result and measurable exit condition. Include its current evidence, state and accountable party when known. Split unrelated outcomes.

3. **Reconcile progress.** Compare the previous checkpoint to actual changes, decisions and runtime results. Update facts that changed. Mark proposals, waiting approvals and verified outcomes distinctly.

4. **Draw dependencies.** For each blocked objective name the exact decision, contract or artifact it needs and which other item provides it. Follow links backward to an actionable question. Break cycles by isolating a smaller prerequisite or experiment.

5. **Select the next decision.** Compare what becomes possible after each candidate choice, the cost of delay and the cost of being wrong. Recommend one with a concrete example and the evidence needed to decide.

6. **Persist the change.** Update the map in place with a short decision record, rationale and reopening condition. Link superseded choices. Leave a checkpoint another session can verify before proceeding.

## Decision points

- **Keep the map small.** Give objectives stable names and link out to specs or tasks. A useful entry says what changes for whom, how to tell it worked, what blocks it and where the latest evidence lives.
- **Distinguish readiness from activity.** A task may be underway while its objective still depends on an unresolved contract. Record both facts. Replace percentage estimates with observable milestones.
- **Reopen deliberately.** If a premise changes, flag only the decisions that depend on it. Record what evidence invalidated the old choice so a future session can reconstruct the change.

## Red flags

- **A dashboard says complete but the exit check has no result.** Separate implementation from verified delivery and reopen the missing observation.
- **Two planning files claim ownership.** Identify the authoritative location before changing status. Link the secondary view to it.
- **A blocker points back to itself.** Show the cycle and propose the smallest independent decision that can break it.

## Worked example

An export redesign has a finished worker and a blocked client. Both the retention policy and retrieval API depend on whether old links remain valid. Link those objectives to a single unresolved decision on link lifetime. Put an example of opening yesterday's link beside it. The next action is to settle that contract, even if several implementation tickets are ready.

## Completion

**Finish with** the current map, one next decision, its owner if known and evidence needed to settle it. Check that every active objective has a next step or a named blocker. If persistence is unavailable, return a portable snapshot.

## Verification checklist

- [ ] Each active objective has a stable reference, exit condition and current evidence.
- [ ] Dependencies resolve to specific decisions or artifacts and cycles are visible.
- [ ] Superseded decisions retain their rationale and date.
- [ ] The next decision names affected objectives, available options and needed evidence.
- [ ] Another session can locate the updated map or use the returned snapshot.
