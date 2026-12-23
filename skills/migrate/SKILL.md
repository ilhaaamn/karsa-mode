---
name: migrate
description: >-
  Plan, rehearse or execute a transition between data models, database schemas, APIs or systems without losing information or breaking active clients.
  Use for backfills, column removal, contract replacement or a cutover with overlapping readers and writers. Check valid source states, conflict policy, mixed-version compatibility, resumable progress and recovery after new writes.
  Produce a phased migration plan or execution record with reconciliation evidence, explicit stop conditions and criteria for retiring the old path.
---

# Keep both sides readable during change

Manage the transition and integrity of state. General rollout coordination belongs to release work.

**Start with** source and target contracts, active readers and writers, volume, availability limits, authorized environment and recovery objectives.

## Procedure

1. Inventory old and new clients against each intermediate state. Check that the target can represent every valid source state. Sample agreement alone cannot establish a business rule.
2. Plan an additive step first. Identify the authoritative writer and confirm conflict policy with the domain owner before resolving divergent values. Bound batches, persist resumable progress and make retries safe. Define reconciliation queries, stop thresholds and the point after which rollback would lose writes.
3. Rehearse on representative disposable data. Interrupt and resume, include a concurrent edit, compare counts and business invariants, and demonstrate restore or forward repair with recent writes preserved.
4. Before an authorized live step confirm target, recovery evidence and capacity. Monitor each batch and reconcile before switching reads. Retire old paths only after proving old clients and rollback needs are gone.

## Decision points

- **Test the representation.** Compare nullable values, precision, uniqueness and distinct business meanings. Decide how to preserve records that cannot round-trip before changing the source. Keep destructive cleanup separate.
- **Protect intervening writes.** Identify a stable progress key. Detect rows changed since a batch read them. Reconcile skipped, rejected and retried rows independently of overall totals.
- **Rehearse a late failure.** Suppose new clients wrote data after cutover. Show where those writes would go during recovery. If a restore would discard them, demonstrate a replay or forward repair first.

## Worked example

A sample shows identical billing and shipping names. Before merging them, confirm whether recipients may differ from payers. If so, a single name cannot represent all valid orders. Even if equality is required, exercise older clients updating one field during a backfill. Keep both columns until those writes and rollback dependencies are accounted for.

## Completion

**Finish with** a phased plan or execution ledger with compatibility evidence, reconciliation results, recovery path and remaining cutovers. Hold on unexplained drift, missing recovery proof or absent authority for a destructive step.
