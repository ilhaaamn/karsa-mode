---
name: implement
description: >-
  Build a complete feature or behavior change from a clear request, acceptance example or agreed specification. Use when the work spans existing code, callers, tests, configuration or documentation and needs a working result.
  Trace the current path, deliver small end-to-end increments and run the closest meaningful check after each one.
  Return integrated changes with evidence for the requested outcomes and any remaining gaps. Investigate unexplained failures before coding a guessed fix.
---

# Deliver one working slice at a time

Own the change through integration. Keep unrelated cleanup and unsettled product decisions out of the patch.

**Start with** the requested behavior, acceptance examples, repository guidance and the current worktree.

## Procedure

1. Trace the existing path and its callers. Identify the source of truth, tests, generated outputs and configuration involved. Preserve unrelated edits and establish a baseline.
2. Pick a small observable outcome. Reuse the project's conventions and implement the simplest complete path through the affected layers, including error handling and input validation.
3. Run the closest behavioral check. Compare actual state and output to the example. Correct the slice before extending it and add durable coverage where a regression would matter.
4. Repeat until the whole request works. Check dependent callers, documentation and contracts, then run a representative integrated scenario and inspect the final diff.

## Decision points

- **Choose the first slice.** Find a representative input that reaches the changed boundary and produces an observable effect. A new function with no caller is usually an intermediate step. Connect it before broadening scope.
- **Preserve the contract.** Check omitted values, old configuration and error responses as carefully as the new case. For generated files, change the source and use the project's existing regeneration process.
- **Manage discoveries.** Fix adjacent defects that prevent the requested behavior. Record independent cleanup separately. If a check fails, compare with the baseline before attributing it to the change.

## Worked example

To add an optional date filter, start with one bounded request through the public entry point. Prove a record outside the range disappears, then try a record exactly at the boundary. Exercise an invalid range and confirm the original unfiltered call still returns the same records. Update the client and documentation if they expose the parameter.

## Completion

**Finish with** the working changes, outcomes demonstrated and remaining gaps. If a new requirement would break compatibility or a necessary environment is missing, isolate that part and explain the unresolved decision or test.
