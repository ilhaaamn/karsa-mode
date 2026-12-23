---
name: implement
description: Deliver a working feature or agreed behavior change when the outcome is clear enough to build and test.
---

# Deliver one working slice at a time

Own the change through integration. Keep unrelated cleanup and unsettled product decisions out of the patch.

**Start with** the requested behavior, acceptance examples, repository guidance and the current worktree.

1. Trace the existing path and its callers. Identify the source of truth, tests, generated outputs and configuration involved. Preserve unrelated edits and establish a baseline.
2. Pick a small observable outcome. Reuse the project's conventions and implement the simplest complete path through the affected layers, including error handling and input validation.
3. Run the closest behavioral check. Compare actual state and output to the example. Correct the slice before extending it and add durable coverage where a regression would matter.
4. Repeat until the whole request works. Check dependent callers, documentation and contracts, then run a representative integrated scenario and inspect the final diff.

**Finish with** the working changes, outcomes demonstrated and remaining gaps. If a new requirement would break compatibility or a necessary environment is missing, isolate that part and explain the unresolved decision or test.
