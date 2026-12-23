---
name: parallelize
description: >-
  Coordinate independent implementation tasks in isolated contexts or worktrees when parallel work can reduce elapsed time without competing edits.
  Inspect shared contracts, file ownership, generated outputs and test state before assigning work. Specify each worker's outcome, boundaries, baseline and verification obligations.
  Review returned changes, integrate in dependency order and test the combined result. Use sequential execution if delegation is unavailable or ownership overlaps.
---

# Separate work before assigning it

Coordinate execution and integration of ready slices. Planning an unresolved dependency graph belongs upstream.

**Start with** authorized delegation or isolation facilities, ready tasks, a shared baseline and acceptance checks.

## Procedure

1. Map each slice's read and write sets, including generated files, lockfiles, ports and test data. Settle shared contracts first. Serialize contested edits or tightly coupled changes.
2. Give each permitted worker an isolated context or worktree at the agreed revision, an outcome, ownership limits, checks and a stop condition for crossing boundaries. Keep integration with one owner.
3. Collect diffs, baseline revisions, actual results and unresolved assumptions. Review against the contract. Reconcile conflicts with the owners before integrating in dependency order.
4. Rerun cross-slice tests on the combined tree. Check for uncollected work before cleaning up only temporary resources you own.

## Decision points

- **Define a worker brief.** Include the base revision, allowed changes, read-only dependencies, acceptance example, check command and what to report back. Ask for unresolved assumptions and exact artifacts alongside results.
- **Check isolation beyond files.** Different worktrees may use the same local database, test tenant, output directory or development port. Allocate separate resources or run the conflicting operations in order.
- **Handle drift.** If a shared interface changes mid-task, stop affected work, establish one owner for the new contract and recheck dependents. Avoid silently choosing one conflicting implementation.

## Worked example

With a stable import schema, one worker can implement a reader and another can produce a preview renderer against the same fixture. Assign changes to the shared fixture to the integrator. Run both workers' tests, then feed the reader's actual output to the renderer. A field mismatch at this point overrides either worker's individual success.

## Completion

**Finish with** an integration record of accepted, deferred and conflicting work with combined evidence. If delegation or isolation is unavailable, run slices sequentially and disclose that. Stop integration on baseline drift that changes the contract.
