---
name: test-drive
description: Use red-green-refactor when a new behavior or defect should drive production edits through a failing test.
---

# Let an observable failure drive the edit

Drive the design with small tests. Investigate an unexplained failure before encoding a guessed fix.

**Start with** a behavior example, a stable public seam and a repeatable test command.

1. Choose one distinguishing example. Assert what a caller observes, including meaningful state after failure. Control clocks, randomness or external effects only where needed.
2. Run it before changing production code. Confirm that it fails for the expected missing behavior. If it passes, inspect the setup and requirement. A broken fixture cannot establish red.
3. Make the smallest production change satisfying that example and previous cases. Run the focused test and neighbors.
4. Refactor while green, rerun and select the next boundary example. Check that removing the behavior would still fail a test.

**Finish with** the tests, implementation and observed red and green outcomes. If the seam cannot reproduce the case, explain the missing observation before extending production interfaces.
