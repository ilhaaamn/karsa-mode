---
name: parallelize
description: >-
  Coordinate independent implementation tasks in isolated contexts or worktrees when parallel work can reduce elapsed time without competing edits.
  Check delegation authority, pin one baseline, assign disjoint files and test resources, and give each worker a concrete deliverable and stop condition. On return, inspect ownership violations and rerun the shared contract against the combined tree.
  Review returned changes, integrate in dependency order and test the combined result. Use sequential execution if delegation is unavailable or ownership overlaps.
---

# Separate work before assigning it

Coordinate execution and integration of ready slices. Planning an unresolved dependency graph belongs upstream.

**Start with** authorized delegation or isolation facilities, ready tasks, a shared baseline and acceptance checks.

## Procedure

1. **Decide whether to split.** List ready tasks and the artifact each consumes. Estimate the coordination and integration cost. Use a single execution path when one task must discover a contract the others need first or when delegation is unavailable.

2. **Freeze the shared baseline.** Record the common revision, local changes that must travel with it, agreed interface examples and a baseline test result. Check that every context actually has those inputs.

3. **Allocate ownership.** For each task list allowed files, read-only dependencies, generated outputs, data stores, ports and fixtures. Assign one owner for shared artifacts. Serialize conflicting tasks even if their source files differ.

4. **Prepare each assignment.** State the outcome, scope exclusions, baseline, acceptance example, checks and expected return format. Require the worker to pause if the contract or ownership boundary changes. Delegate only within the permitted scope.

5. **Inspect each return.** Collect the diff, commands, observed results and outstanding assumptions. Compare actual changes to ownership. Resolve conflicts with the relevant owner and review for unrequested behavior or missing tests.

6. **Integrate incrementally.** Apply accepted work to the integration tree in dependency order. Run the contract check after each addition. At the end feed the actual output of one component into its consumer and run cross-cutting tests.

7. **Close the work.** Account for every assignment, pending process and unmerged edit. Retain uncollected work. Clean up only owned temporary resources when permitted and report which outcomes were verified together.

## Decision points

- **Define a worker brief.** Include the base revision, allowed changes, read-only dependencies, acceptance example, check command and what to report back. Ask for unresolved assumptions and exact artifacts alongside results.
- **Check isolation beyond files.** Different worktrees may use the same local database, test tenant, output directory or development port. Allocate separate resources or run the conflicting operations in order.
- **Handle drift.** If a shared interface changes mid-task, stop affected work, establish one owner for the new contract and recheck dependents. Avoid silently choosing one conflicting implementation.

## Red flags

- **A worker needs another worker's files.** Pause the overlapping work and reassign the shared responsibility explicitly.
- **A worker used an older contract or branch.** Compare against the actual baseline and repeat affected checks before integration.
- **Each worker passed only against its own stub.** Run the real components together and treat any mismatch as an integration failure.
- **Cleanup would discard unreturned changes.** Preserve the workspace and record the owner and location.

## Worked example

With a stable import schema, one worker can implement a reader and another can produce a preview renderer against the same fixture. Assign changes to the shared fixture to the integrator. Run both workers' tests, then feed the reader's actual output to the renderer. A field mismatch at this point overrides either worker's individual success.

## Completion

**Finish with** an integration record of accepted, deferred and conflicting work with combined evidence. If delegation or isolation is unavailable, run slices sequentially and disclose that. Stop integration on baseline drift that changes the contract.

## Verification checklist

- [ ] Delegation was permitted and every worker used the intended baseline.
- [ ] Ownership covered source files, generated artifacts and shared test state.
- [ ] Each returned change was reviewed against its assignment and checks.
- [ ] The combined tree passed the shared contract or an integration blocker is recorded.
- [ ] All assignments and temporary resources have a known final state.
