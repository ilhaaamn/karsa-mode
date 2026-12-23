---
name: migrate
description: Plan or execute a compatible data, schema, API or system transition when old and new states must coexist safely.
---

# Keep both sides readable during change

Manage the transition and integrity of state. General rollout coordination belongs to release work.

**Start with** source and target contracts, active readers and writers, volume, availability limits, authorized environment and recovery objectives.

1. Inventory old and new clients against each intermediate state. Check that the target can represent every valid source state. Sample agreement alone cannot establish a business rule.
2. Plan an additive step first. Identify the authoritative writer and confirm conflict policy with the domain owner before resolving divergent values. Bound batches, persist resumable progress and make retries safe. Define reconciliation queries, stop thresholds and the point after which rollback would lose writes.
3. Rehearse on representative disposable data. Interrupt and resume, include a concurrent edit, compare counts and business invariants, and demonstrate restore or forward repair with recent writes preserved.
4. Before an authorized live step confirm target, recovery evidence and capacity. Monitor each batch and reconcile before switching reads. Retire old paths only after proving old clients and rollback needs are gone.

**Finish with** a phased plan or execution ledger with compatibility evidence, reconciliation results, recovery path and remaining cutovers. Hold on unexplained drift, missing recovery proof or absent authority for a destructive step.
