---
name: decompose
description: >-
  Use when an accepted specification is too large for one change or needs a dependency-aware delivery plan across independent tasks.
  Map acceptance criteria to small independently verifiable increments, prerequisites, ownership and completion checks; identify shared surfaces and safe parallel candidates.
  Use specify for missing acceptance criteria, navigate for evolving multi-session direction and parallelize for executing already-ready tasks.
---

# Slice work by observable progress

Produce a work plan. Assigning workers and integrating changes belong to execution.

**Start with** the specification, acceptance identifiers, architecture decisions and available verification environments.

```mermaid
flowchart TD
    A["Map acceptance criteria"] --> B["Choose a visible increment"] --> C["Define tasks and dependencies"] --> D["Identify integration hazards"] --> E["Audit coverage"]
```

## Procedure

1. **Index the outcomes.** Extract acceptance IDs, constraints, affected callers and evidence obligations. Mark decisions still open. Avoid building a task around an invented answer.

2. **Choose the first observable increment.** Find the smallest behavior that traverses a real boundary. If that requires a contract or fixture first, define how the prerequisite itself can be validated.

3. **Write each task.** Give it an ID, intended effect, scope exclusions, likely files, inputs, acceptance IDs, expected result and check. Describe how a reviewer can tell the work is complete without waiting for a future task.

4. **Order by evidence dependencies.** Connect tasks only when one consumes another's output. Start with tasks with no unmet prerequisites and repeatedly remove ready tasks. If work remains with nothing ready, trace and break the cycle.

5. **Mark integration hazards.** Compare shared contracts, schemas, generated files, configuration and test resources. Identify what must land together, what can safely ship first and when an integration check becomes possible.

6. **Audit the plan.** Trace each criterion to a task and each task back to a criterion or material risk. Rehearse the delivery order from an unchanged checkout and identify the first independently runnable check.

## Decision points

- **Define done locally.** A task should leave a usable behavior, validated contract or retired risk. If its only check is that a later task eventually works, change the cut or supply a contract fixture.
- **Expose dependencies.** Name the exact artifact one task needs from another. Remove ordering based on preference alone. Account for shared data setup and backward compatibility at intermediate revisions.
- **Check coverage both ways.** Map every criterion to a check and every task to an outcome. Question tasks justified only by possible future work.

## Red flags

- **Tasks are just layers such as backend and frontend.** Re-cut around an observable result or validated interface so each increment can fail meaningfully.
- **A task is ready only when a later task exists.** Move the dependency earlier, supply a contract fixture or combine the pair.
- **Parallel candidates both regenerate one artifact.** Assign that artifact to one integration step and serialize other writers.

## Worked example

For CSV export, start with one authorized record through the public endpoint and assert the decoded fields. Add quoted delimiters and multi-line values against the established format. Introduce a large-file path after establishing the same output contract. Access-denial checks can run independently if their fixtures and ownership do not collide with the formatter.

## Completion

**Finish with** an ordered task list with acceptance coverage and the first unblocked slice. Verify that each task can be checked when its prerequisites land. Return untestable or uncovered criteria for clarification.

## Verification checklist

- [ ] Every criterion maps to a task and a concrete observation.
- [ ] Each dependency names an actual deliverable with a preceding producer.
- [ ] A valid execution order exists and each task can be tested when scheduled.
- [ ] Shared files and test state have explicit ownership or sequencing.
- [ ] The first unblocked task and final integration check are clear.
