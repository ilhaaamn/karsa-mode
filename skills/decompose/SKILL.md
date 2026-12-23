---
name: decompose
description: Split an agreed spec into independently verifiable implementation tasks with explicit prerequisites.
---

# Slice work by observable progress

Produce a work plan. Assigning workers and integrating changes belong to execution.

**Start with** the specification, acceptance identifiers, architecture decisions and available verification environments.

1. Start with the thinnest end-to-end result that exercises a real boundary. Cut subsequent tasks by added behavior or risk retired.
2. Give each task an identifier, intended effect, likely write surface, prerequisites and a runnable check or observable acceptance example. Mark shared contracts and integration points.
3. Order by actual dependencies. If two tasks require each other, extract the contract or a characterization test first. Mark safe parallel work only after accounting for shared fixtures and state.

**Finish with** an ordered task list with acceptance coverage and the first unblocked slice. Verify that each task can be checked when its prerequisites land. Return untestable or uncovered criteria for clarification.
