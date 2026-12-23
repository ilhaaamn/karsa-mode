---
name: migrate
description: >-
  Use for schema, data model, API or system transitions involving existing records, mixed-version clients, backfills, reconciliation, cutover or retiring an old contract.
  Plan or rehearse compatibility, identity-level reconciliation, resumption, rollback and preservation of writes made during transition; report actual evidence separately from plans.
  Use architect for an initial design without a transition, release for artifact rollout, or verify for a single migration outcome.
---

# Keep both sides readable during change

A migration has intermediate states that can last longer than a release. A worker can pick up yesterday's message after today's deployment. A user can change a record between the backfill reading it and the target saving it. Design for those intervals. The most revealing question is often “What happens to the last write we acknowledged if we switch back right now?”

## When to use

- “Can we change the public identifier while partners keep sending the old one?” Trace both directions of the mapping through every supported client.
- “The copy stalled halfway through. Is it safe to restart?” Determine which effects may already be durable and which edits arrived since.
- “We've switched reads. Can we remove the old store?” Establish what still depends on it, including the recovery procedure.

## When to skip

Use a local edit for an internal rename with no persisted or exchanged representation. If the contracts already coexist safely and the question concerns deployment of a particular build, take the compatibility evidence to `release`. For active customer impact, prioritize containment with `triage`. Preserve migration checkpoints and logs while investigating.

**Start with** the requested outcome, source and target contracts, active readers and writers, data volume, availability limits, recovery objectives and authorized environment. Inspect the actual migrations, client code, operating records and support policy before asking for missing facts.

```mermaid
flowchart TD
    A["Bound authority and trace a write"] --> B["Challenge mapping and compatibility"] --> C["Plan expansion and safe replay"] --> D["Set stop conditions"] --> E["Rehearse interruption and recovery"] --> F["Advance only authorized phases"]
```

## Procedure

### 1. Define the permitted operation and its limits

Identify which operation the requester authorized.

| Mode | Work in scope | Result |
| --- | --- | --- |
| Plan | Inspect available evidence and specify transitions | Proposed actions, owners and exit tests |
| Rehearse | Exercise the transition on authorized disposable data | Measured outcomes, failures and remaining uncertainty |
| Execute | Change the named target within the authorized phases | Durable progress and a decision on the next phase |

Record downtime, acceptable data loss, recovery time, compatibility window and spare capacity. Keep unknown limits visible. If nobody has set a maximum write pause, develop the online path and identify who can decide whether a simpler offline copy fits. A rehearsal cannot authorize a live operation.

### 2. Trace one write through every version

Follow a create, an update and a delete from request to durable storage and back to the next reader. Include scheduled imports, offline clients, reports, replicas, queue retries and the build used for rollback. Check what each writer sends when the user changes an unrelated field. A full replacement can erase a value the client never displayed.

Build a matrix for the actual versions. This example assumes a shared service that updates both representations in one transaction. A direct database writer would invalidate that assumption.

| Phase | Old client | New client | Authority and exit test |
| --- | --- | --- | --- |
| Expand | Reads and writes old | Disabled | Old values survive schema change |
| Copy | Reads old, writes through service | Compares both, writes through service | Old wins until comparisons agree |
| Switch reads | Still uses old | Reads new, writes through service | Both views agree after each write |
| Retire | Access ended | Reads and writes new | No legacy or rollback dependency remains |

Mark unknown callers explicitly. Find the oldest pending message and the last supported client version. If traffic cannot identify a consumer, use its support agreement or a verified access cutoff to bound the risk.

### 3. Try to break the proposed mapping

Choose a stable identity, including tenant or parent when keys are local. State how many target records each source identity should produce. For splits and merges, keep enough lineage to trace any target value back to its inputs.

Look for two valid inputs that become indistinguishable. Try missing versus empty, differing precision, case folding, reused identifiers and independently editable fields. Test uniqueness and references after conversion. For example, converting `"007"` and `"7"` to integers can turn two valid accounts into one.

Check what the contract permits even when observed values all agree. If the conversion loses meaning, show the owner a counterexample and its consequence. Preserve both values until an authoritative rule resolves the conflict. Isolate affected records with a reason and a way to retry them. Continue independent checks.

### 4. Expand before moving traffic

Add the new representation while existing clients still work. Check how long the change locks busy objects and whether old code tolerates the extra fields. Defer mandatory constraints until existing records and every writer satisfy them.

Choose one authority for each phase. If writes cannot commit together, capture changes durably from a position coordinated with the initial snapshot. Replay inserts, edits and deletes in order per identity. A gap between taking the snapshot and starting capture can permanently lose an update. If capture cannot cover the gap, prove an authorized write pause or change the copy strategy.

Define what readers see during lag. Keep reads on the authoritative path when a stale value would violate the contract. Count fallback reads separately so they cannot hide missing target data.

### 5. Make replay safe before optimizing the copy

Scan bounded batches in stable key order. Save the last completed key and snapshot identifier only after the corresponding work is durable. Track the change stream position separately. The cursor alone cannot tell you how current the records are.

Assume a crash can occur after any commit and before the checkpoint advances. Revisit the entire uncertain range. For comparable monotonic source revisions, enforce this decision atomically at the destination.

```text
incoming revision lower than stored     skip stale input
same revision and same mapped content   count a replay
same revision and different content     isolate and investigate
higher revision or unseen identity      apply once
```

Retain deletion markers through the retry window so an old copy cannot resurrect a record. Guard secondary effects such as notifications against duplicates. Without reliable revisions, use a guarded reread under a lock or another proven serialization mechanism. Wall clocks alone may disagree.

### 6. Specify what would stop the move

Compare both sides at the same logical position. Check missing, unexpected and duplicate identities independently. Compare transformed fields, parent links and business invariants such as balances per currency. A global sum can conceal transfers between accounts.

Count copied, skipped and rejected records separately. Track retries independently because a retry can end in a successful copy. Record exceptions by reason and owner, with any agreed tolerance. Stop advancement on unexplained differences. If lag might explain a mismatch, wait for the target to reach the comparison position and repeat against the corresponding source snapshot.

### 7. Rehearse interruption and late recovery

On a disposable fixture, run old and new clients together. Interrupt a batch after partial progress, change a copied record and delete another. Resume twice. Reconcile after each transition and verify through the clients that the edit survived, the deletion held and no effect repeated.

Find the first write the previous build cannot represent. Before that boundary, test switching back against current data. Beyond it, rehearse forward repair or restoration into isolation followed by replay through the last acknowledged write. Include a distinctive write after the backup and retrieve it through the recovered service. Measure time through reconciliation and compare actual loss and elapsed time with the objectives.

### 8. Advance one authorized phase at a time

Before live work, confirm the destination, backup and replay coverage, rehearsal results, monitoring and authority for this phase. Start with a small representative batch. Compare load, lock waits, replication lag and rejection rates with the agreed limits. On breach, pause the affected work and preserve the durable checkpoint, outstanding range and change positions.

Compare representative reads before increasing traffic. Keep the recovery path usable until the replacement has passed its own recovery drill. Schedule destructive cleanup separately once delayed work, supported consumers and rollback builds have released their dependencies and removal is authorized.

## Common rationalizations

| Temptation | Correction |
| --- | --- |
| “We can always rerun the script.” | Replay a committed batch after a newer edit. Inspect the edit and any downstream effects. |
| “The dashboard has been quiet all week.” | Check whether a monthly import or offline client would have appeared during that interval. |
| “We'll restore if anything goes wrong.” | Locate the records accepted since the backup and prove they can be applied to the recovered shape. |

## Red flags

- **New reads succeed only through fallback.** Measure direct target hits and reconcile the missing identities before expanding traffic.
- **A retry changes the result.** Pause copying and reproduce the exact commit and checkpoint order in isolation.
- **The totals balance but keys differ.** Hold cutover and trace each missing, extra or repeated identity through the mapping.
- **A legacy write silently rounds a new value.** Restrict the new value range or keep that writer away from incompatible records until a safe path exists.
- **Recovery depends on an expired log segment.** Establish a fresh recovery point with continuous replay coverage and repeat the drill.

## Worked example

A reminder service stores whole hours before an appointment. The team wants to switch to minutes and offer a 90-minute preset. Both clients use the same service. The owner permits a disposable rehearsal with zero lost writes and a ten-minute recovery target.

**Initial proposal.** Multiply hours by 60, switch reads and enable the preset together. All 2,400 synthetic settings round-trip exactly. The first comparison finds no differences.

**Contrary evidence.** Set reminder R8 to 90 minutes in the new app. The old app displays one hour. Change only the sound there. Its full update sends `hours=1`, and the new app now reads 60 minutes. Both requests succeeded. The comparison tested only values that originated in the old format.

**Revised rehearsal.** Reset the fixture. Keep the preset disabled and enforce whole hours at the service boundary. Interrupt the copy after committing R8 at revision 12 but before saving the checkpoint. Take a backup. An old client changes R8 from two to three hours at revision 13. On both resumes the stale copy yields to revision 13. Restore the backup into isolation and replay the log including that edit.

**Example handoff**

```text
Decision       Keep the 90-minute preset blocked. No live changes.
Scope          Disposable rehearsal, whole hours only
Comparison     2,400 unique settings, no missing, extra or divergent values
Replay         R8 retained 180 minutes after both resumes
Recovery       6m 40s through reconciliation, zero acknowledged writes lost
Next           Service owner to resolve legacy full updates and repeat R8 test
Still open     Production capacity, live cutover and removal of hours
```

## Stop and hand off

**Finish with** the phased plan or execution record. Lead with the decision the requester needs. Give the last safe state, evidence for it, the next permitted action and the condition that would change your recommendation. Keep proposed checks distinct from observed results.

If blocked, name the affected phase and who can resolve it. Give `verify` the fixture, comparison position and expected invariants when independent reproduction is useful. Give `release` the supported version matrix, stop thresholds and tested recovery boundary when rollout planning remains.

## Verification checklist

- [ ] The operation, target, limits, owners and scope of authority are explicit.
- [ ] Supported readers, writers, delayed work and rollback builds have a path through each phase.
- [ ] The mapping preserves identity, relationships and meaning or records unresolved exceptions.
- [ ] Repeated resumes preserve concurrent updates and deletes without duplicating effects.
- [ ] Reconciliation compares identities, values and business invariants at a common position.
- [ ] Recovery evidence covers recent writes, elapsed time, actual loss and the limit of code rollback.
- [ ] Executed phases record durable progress and stop conditions. Outstanding checks remain open.
- [ ] Retirement has separate evidence of consumer inactivity, recovery independence and authority.
