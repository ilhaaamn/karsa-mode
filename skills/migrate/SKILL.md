---
name: migrate
description: >-
  Plan, rehearse or execute a transition between data models, database schemas, APIs or systems without losing information or breaking active clients.
  Use for schema expansion, backfills, dual reads or writes, cutover and retirement. Build a mixed-version compatibility matrix, reconcile records by stable identity, interrupt and resume the backfill, and prove recovery retains writes accepted after the transition began.
  Produce a phased migration plan or execution record with reconciliation evidence, explicit stop conditions and criteria for retiring the old path.
---

# Keep both sides readable during change

Manage the transition and integrity of state. General rollout coordination belongs to release work.

**Start with** source and target contracts, active readers and writers, volume, availability limits, authorized environment and recovery objectives.

## Procedure

1. **Declare the operation and limits.** Separate a plan, rehearsal and live execution. Record the named target, owner, compatibility window, permitted downtime, acceptable loss, capacity and approval scope. Leave unset limits as open decisions. Do not infer live authority from a request for a plan.

2. **Inventory every reader and writer.** Include old apps, queued jobs, imports, reports, replicas and rollback builds. For each phase record which versions read and write each representation. Identify consumers whose activity cannot be measured.

3. **Prove the mapping.** Define stable identities and field conversions. Check nulls, duplicates, precision, uniqueness, relationships and values that cannot round-trip. Obtain the authoritative conflict rule. Isolate ambiguous records for review rather than silently discarding a value.

4. **Plan the additive phase.** Make the new representation available before removing any old path. Specify how both versions remain usable, which writer is authoritative and how changes made during copying are detected. Define an observable condition for leaving each phase.

5. **Design resumable progress.** Choose a stable ordering and bounded batches. Record checkpoints only after the corresponding work is durable. Define retry behavior for a crash after a write but before checkpointing. Protect newer edits from stale copies. Count copied, skipped, rejected and retried records separately.

6. **Prepare reconciliation and recovery.** Compare identity sets, transformed values, relationships and business totals. Define acceptable exceptions, stop thresholds and the point where reverting code alone would lose writes. Plan restore with replay or forward repair for later failures.

7. **Rehearse on disposable data.** Run mixed-version clients, stop mid-batch, resume twice and introduce a concurrent edit. Reconcile after each transition. Restore into isolation and confirm a write made after the recovery point survives. Measure elapsed time against the recovery objective.

8. **Execute only the authorized phase.** Before a live batch confirm target, current backup, reviewed rehearsal results and monitoring. Start small and inspect load, lag, rejected records and invariant checks. Pause on unexplained drift. Record the last durable checkpoint before recovery or resumption.

9. **Separate cutover from retirement.** Compare old and new reads on representative records, then switch approved traffic progressively. Retain a usable recovery path. Schedule destructive removal separately after old clients, delayed messages and rollback builds no longer need it.

## Decision points

- **Test the representation.** Compare nullable values, precision, uniqueness and distinct business meanings. Decide how to preserve records that cannot round-trip before changing the source. Keep destructive cleanup separate.
- **Protect intervening writes.** Identify a stable progress key. Detect rows changed since a batch read them. Reconcile skipped, rejected and retried rows independently of overall totals.
- **Rehearse a late failure.** Suppose new clients wrote data after cutover. Show where those writes would go during recovery. If a restore would discard them, demonstrate a replay or forward repair first.

## Red flags

- **Counts match but identities differ.** Stop the transition. Compare missing, extra and duplicate keys and inspect transformed values before accepting the batch.
- **A retry overwrites a later user edit.** Pause copying. Define a version check or conflict path and replay the race before proceeding.
- **A backup exists but no restore has succeeded.** Rehearse restoration and post-backup write recovery before relying on it.
- **An old writer can reconnect after apparent inactivity.** Retain compatibility until support and traffic evidence establish that it can no longer write the old shape.
- **The rollback build cannot read new records.** Hold the cutover or prove a forward recovery path. Avoid blindly reverting the binary.

## Worked example

A sample shows identical billing and shipping names. Before merging them, confirm whether recipients may differ from payers. If so, a single name cannot represent all valid orders. Even if equality is required, exercise older clients updating one field during a backfill. Keep both columns until those writes and rollback dependencies are accounted for.

## Completion

**Finish with** a phased plan or execution ledger with compatibility evidence, reconciliation results, recovery path and remaining cutovers. Hold on unexplained drift, missing recovery proof or absent authority for a destructive step.

## Verification checklist

- [ ] The plan identifies the target, mode, limits, decision owners and authority for each live or destructive step.
- [ ] Every supported version has a compatible read and write path at each intermediate state.
- [ ] Mapping exceptions and conflicts have an agreed disposition without silent information loss.
- [ ] Interrupted and repeated batches converge and preserve concurrent changes in rehearsal.
- [ ] Reconciliation covers identities, field values and business invariants in addition to counts.
- [ ] Recovery evidence includes post-checkpoint writes, measured time and the last reversible step.
- [ ] Each executed phase records results, stop conditions and outstanding risks. Unexecuted checks remain open.
- [ ] Retirement is independently gated on consumer, rollback and approval evidence.
