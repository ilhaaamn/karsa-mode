---
name: test-drive
description: >-
  Build a feature or fix a known defect test-first using red-green-refactor. Use when the user requests TDD, a regression must fail before the fix, or a new contract needs executable examples to guide design.
  Choose one caller-visible outcome, reproduce a meaningful assertion failure before production edits, make the smallest general change to pass, then restructure while rerunning the tests. Check that the new test detects a real regression and survives internal changes.
  Deliver production changes and durable tests with observed failure and success evidence. Use verify for an already completed change.
---

# Let an observable failure drive the edit

Drive the design with small tests. Investigate an unexplained failure before encoding a guessed fix.

**Start with** a behavior example, a stable public seam and a repeatable test command.

## Procedure

1. **Choose the next example.** Pick one missing behavior and the nearest working neighbor. State the input, public action, result and side effects. Locate an existing test that exercises the same entry point.

2. **Set up a clean baseline.** Run neighboring tests before editing. Match project fixtures and test discovery. Control only dependencies that would make the case nondeterministic. Keep the behavior under test real.

3. **Write one failing test.** Arrange the minimum state, invoke the public operation and assert the contract, including state that must remain unchanged. Name the test for the observed outcome. Run it in isolation.

4. **Inspect red.** Read the exact expected and actual values. If the test passes, verify discovery, input and the existing behavior. If it fails to import or initialize, fix the setup and repeat until the missing behavior is isolated.

5. **Reach green.** Implement the smallest generally correct rule that explains the example. Run the same case, neighboring cases and affected callers. Preserve the intended assertion when correcting production behavior.

6. **Refactor while green.** Simplify duplicated setup or production logic separately. Rerun after each structural change. If a behavior-preserving move breaks the test, check whether it depends on private implementation details.

7. **Repeat and close.** Add the nearest boundary or failure example through another red-green cycle. Run the combined suite and confirm the new tests are selected through the normal project command.

## Decision points

- **Pick a durable seam.** Prefer a public operation and a meaningful result over a private method or the order of internal calls. If the interaction itself is the contract, record its externally relevant payload and frequency.
- **Read the failure.** An import error or unavailable fixture says nothing about the requested behavior. If the test passes immediately, check existing coverage and whether the input actually reaches the case.
- **Control variability.** Supply a controllable clock or a deterministic scheduler at an existing boundary. Avoid sleeps that merely reduce the odds of a flaky test.

## Red flags

- **A test passes before the behavior exists.** Inspect the input and assertion. Check whether a stub supplied the answer or the runner skipped the case.
- **The fix hard-codes the example.** Add an input that varies the distinguishing value and implement the actual rule.
- **Every private call is asserted.** Replace incidental call counts with consumer-visible results unless the interaction itself is contractual.

## Worked example

An invitation should expire exactly at noon. Set the clock to noon, submit the invitation and assert a rejection with no account created. Observe the acceptance bug before correcting the comparison. Add a just-before-noon success case to catch an overbroad rejection. Both examples should pass after moving the expiry calculation to a different module.

## Completion

**Finish with** the tests, implementation and observed red and green outcomes. If the seam cannot reproduce the case, explain the missing observation before extending production interfaces.

## Verification checklist

- [ ] The new case was selected and failed for the expected reason before the fix.
- [ ] The same assertion passes after the implementation change.
- [ ] Relevant existing cases and a contrasting input still behave correctly.
- [ ] The test checks observable results and controls nondeterminism where needed.
- [ ] The last refactor was followed by an actual run and recorded outcome.
