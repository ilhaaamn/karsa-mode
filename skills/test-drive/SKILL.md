---
name: test-drive
description: >-
  Build a feature or fix a known defect test-first using red-green-refactor. Use when the user requests TDD, a regression must fail before the fix, or a new contract needs executable examples to guide design.
  Choose one public behavior, confirm the test fails for the intended reason, implement just enough to pass and simplify while the suite stays green.
  Deliver production changes and durable tests with observed failure and success evidence. Use verify for an already completed change.
---

# Let an observable failure drive the edit

Drive the design with small tests. Investigate an unexplained failure before encoding a guessed fix.

**Start with** a behavior example, a stable public seam and a repeatable test command.

## Procedure

1. Choose one distinguishing example. Assert what a caller observes, including meaningful state after failure. Control clocks, randomness or external effects only where needed.
2. Run it before changing production code. Confirm that it fails for the expected missing behavior. If it passes, inspect the setup and requirement. A broken fixture cannot establish red.
3. Make the smallest production change satisfying that example and previous cases. Run the focused test and neighbors.
4. Refactor while green, rerun and select the next boundary example. Check that removing the behavior would still fail a test.

## Decision points

- **Pick a durable seam.** Prefer a public operation and a meaningful result over a private method or the order of internal calls. If the interaction itself is the contract, record its externally relevant payload and frequency.
- **Read the failure.** An import error or unavailable fixture says nothing about the requested behavior. If the test passes immediately, check existing coverage and whether the input actually reaches the case.
- **Control variability.** Supply a controllable clock or a deterministic scheduler at an existing boundary. Avoid sleeps that merely reduce the odds of a flaky test.

## Worked example

An invitation should expire exactly at noon. Set the clock to noon, submit the invitation and assert a rejection with no account created. Observe the acceptance bug before correcting the comparison. Add a just-before-noon success case to catch an overbroad rejection. Both examples should pass after moving the expiry calculation to a different module.

## Completion

**Finish with** the tests, implementation and observed red and green outcomes. If the seam cannot reproduce the case, explain the missing observation before extending production interfaces.
