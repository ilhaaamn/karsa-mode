---
name: parallelize
description: Coordinate isolated implementation work when multiple ready tasks can change and verify disjoint parts independently.
---

# Separate work before assigning it

Coordinate execution and integration of ready slices. Planning an unresolved dependency graph belongs upstream.

**Start with** authorized delegation or isolation facilities, ready tasks, a shared baseline and acceptance checks.

1. Map each slice's read and write sets, including generated files, lockfiles, ports and test data. Settle shared contracts first. Serialize contested edits or tightly coupled changes.
2. Give each permitted worker an isolated context or worktree at the agreed revision, an outcome, ownership limits, checks and a stop condition for crossing boundaries. Keep integration with one owner.
3. Collect diffs, baseline revisions, actual results and unresolved assumptions. Review against the contract. Reconcile conflicts with the owners before integrating in dependency order.
4. Rerun cross-slice tests on the combined tree. Check for uncollected work before cleaning up only temporary resources you own.

**Finish with** an integration record of accepted, deferred and conflicting work with combined evidence. If delegation or isolation is unavailable, run slices sequentially and disclose that. Stop integration on baseline drift that changes the contract.
