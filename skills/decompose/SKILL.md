---
name: decompose
description: >-
  Turn an accepted specification into small, dependency-aware implementation tasks. Use when a feature is too broad for one change, a team needs a safe delivery order or independent contributions need clear ownership.
  Map acceptance criteria to observable slices, prerequisites, shared contracts, likely files and checks that can run as each slice lands.
  Deliver an ordered plan with coverage gaps and safe parallel candidates. Leave delegation and integration to parallelize.
---

# Slice work by observable progress

Produce a work plan. Assigning workers and integrating changes belong to execution.

**Start with** the specification, acceptance identifiers, architecture decisions and available verification environments.

## Procedure

1. Start with the thinnest end-to-end result that exercises a real boundary. Cut subsequent tasks by added behavior or risk retired.
2. Give each task an identifier, intended effect, likely write surface, prerequisites and a runnable check or observable acceptance example. Mark shared contracts and integration points.
3. Order by actual dependencies. If two tasks require each other, extract the contract or a characterization test first. Mark safe parallel work only after accounting for shared fixtures and state.

## Decision points

- **Define done locally.** A task should leave a usable behavior, validated contract or retired risk. If its only check is that a later task eventually works, change the cut or supply a contract fixture.
- **Expose dependencies.** Name the exact artifact one task needs from another. Remove ordering based on preference alone. Account for shared data setup and backward compatibility at intermediate revisions.
- **Check coverage both ways.** Map every criterion to a check and every task to an outcome. Question tasks justified only by possible future work.

## Worked example

For CSV export, start with one authorized record through the public endpoint and assert the decoded fields. Add quoted delimiters and multi-line values against the established format. Introduce a large-file path after establishing the same output contract. Access-denial checks can run independently if their fixtures and ownership do not collide with the formatter.

## Completion

**Finish with** an ordered task list with acceptance coverage and the first unblocked slice. Verify that each task can be checked when its prerequisites land. Return untestable or uncovered criteria for clarification.
