---
name: verify
description: >-
  Establish whether a feature, fix or integration actually meets its acceptance criteria on a known revision. Use before claiming completion, when existing tests may miss a boundary, or when a reported result needs reproducing.
  For each claim, specify a result that would disprove it, run a control and the requested path, and inspect the final state through its real consumer. Treat a skipped test, stale artifact, or mocked boundary as a limit on the verdict.
  Return a verdict and reproducible evidence for each claim, including contradictions and untested behavior.
---

# Make a claim earn its status

Establish what works on a particular revision. Design critique and permanent enforcement are separate tasks.

**Start with** specific claims, target revision and environment, available fixtures and permitted commands.

## Procedure

1. **Write the claim before running anything.** Turn each acceptance criterion into a row with a starting state, action, expected observable result and a concrete failure. Separate claims that could have different answers, such as upload accepted, file readable and file durable across restart.

2. **Identify the thing under test.** Record the revision, relevant local edits, build target, configuration and test identity. Confirm the running process or built artifact includes the change. Discover the project's supported commands and required services from its own instructions and CI.

3. **Make the run distinguishable.** Use an isolated fixture with a fresh identifier or unusual known value. Check the initial state before performing the action. Decide how to reset it without deleting unrelated data.

4. **Establish a control.** Run a known-good case and a case that must be rejected or produce a different result. Verify the harness can actually observe the difference. Where safe, run a regression case on the prior revision to confirm it catches the old defect.

5. **Run the focused check.** Capture the command, exit status, selected test names, counts, skips and relevant assertion. If execution fails during setup, record the setup failure separately from the behavior under test.

6. **Cross the disputed boundary.** Drive the public operation and read its effects through a real consumer. For async work, follow this run's job ID to a terminal state within a bounded wait. For persistence, reopen from a fresh process. For permissions, repeat as a denied actor and inspect state.

7. **Challenge the result.** Choose a boundary, interruption or retry according to likely harm. Compare output and side effects against the prediction. Count writes and check preserved data as well as returned values. If the outcome varies, report the attempts and conditions.

8. **Close each row.** Compare actual to expected. Mark demonstrated only for the exercised scope, contradicted for an observed mismatch and untested for missing proof. Record the smallest safe next check for gaps. Clean up owned fixtures and rerun affected checks after any further edit.

## Decision points

- **Match the claim to the observation.** A successful response can establish acceptance. Completion may require checking the downstream job, reading persisted state from a new session or inspecting an emitted artifact with an independent reader.
- **Test the test.** Use a known failing input or deliberately invalid fixture in isolation. Confirm the harness reports a failure and that the relevant assertion ran. Watch for zero selected tests, stale builds and cached output.
- **Scale the proof.** A local formatting change may need a focused example. A cross-service write needs a boundary check and an interrupted case. Preserve the failing result even when a rerun passes.

## Red flags

- **Green exit, zero relevant tests.** Inspect discovery filters and skipped suites. Run a named case and confirm its assertion or leave the claim untested.
- **Output existed before this run.** Change the input marker and follow it through to a fresh artifact. A recent timestamp alone cannot establish provenance.
- **Mock supplies the very result being claimed.** Narrow the verdict to the surrounding code. Identify the integration run required to establish the external effect.
- **A retry hides a failure.** Keep the initial result and reproduction conditions. Resolve the discrepancy or flag it as intermittent.

## Worked example

A queue reports a successful export. Submit a known two-row dataset, wait for the identified job and open the resulting file as the intended reader. Compare column names, row count and a value containing a delimiter. If only the enqueue operation ran, mark submission demonstrated and the exported content untested. A completed job with one missing row contradicts the claim.

## Completion

**Finish with** a verdict per claim (demonstrated, contradicted or untested), reproduction commands, observations and remaining risk. If a mock replaces the decisive boundary or execution is blocked, state the narrower result and what would close the gap.

## Verification checklist

- [ ] Each acceptance criterion has an expected observation, actual result and explicit verdict.
- [ ] The revision, configuration and fixture identify exactly what ran.
- [ ] The intended checks ran and a control distinguished a bad result from a good one.
- [ ] Evidence reaches the claimed boundary, with all substitutes and skipped checks disclosed.
- [ ] Boundary and failure cases include checks for unwanted effects where relevant.
- [ ] Commands and sanitized observations are reproducible, and evidence still applies to the final state.
