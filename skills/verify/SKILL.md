---
name: verify
description: >-
  Establish whether a feature, fix or integration actually meets its acceptance criteria on a known revision. Use before claiming completion, when existing tests may miss a boundary, or when a reported result needs reproducing.
  Run targeted checks and representative end-to-end, edge and failure cases. Inspect observable state, distinguish simulations from real dependencies and account for skipped checks.
  Return a verdict and reproducible evidence for each claim, including contradictions and untested behavior.
---

# Make a claim earn its status

Establish what works on a particular revision. Design critique and permanent enforcement are separate tasks.

**Start with** specific claims, target revision and environment, available fixtures and permitted commands.

## Procedure

1. For each material claim choose an input, expected observable result and a failure the check must catch. Include preserved behavior and a negative control. Prioritize consequences over test count.
2. Run the narrowest decisive check from a known state. Confirm it exercised the relevant path by inspecting test selection, output and resulting state. Record skips and substitutions.
3. Exercise the real seam most likely to hide a defect, such as persistence across restart. Try a boundary and a failed operation. Check for unwanted writes and repeat if timing matters.
4. Compare evidence to the original claims on the final revision. Distinguish pre-existing failures with a safe baseline comparison. Redact sensitive output.

## Decision points

- **Match the claim to the observation.** A successful response can establish acceptance. Completion may require checking the downstream job, reading persisted state from a new session or inspecting an emitted artifact with an independent reader.
- **Test the test.** Use a known failing input or deliberately invalid fixture in isolation. Confirm the harness reports a failure and that the relevant assertion ran. Watch for zero selected tests, stale builds and cached output.
- **Scale the proof.** A local formatting change may need a focused example. A cross-service write needs a boundary check and an interrupted case. Preserve the failing result even when a rerun passes.

## Worked example

A queue reports a successful export. Submit a known two-row dataset, wait for the identified job and open the resulting file as the intended reader. Compare column names, row count and a value containing a delimiter. If only the enqueue operation ran, mark submission demonstrated and the exported content untested. A completed job with one missing row contradicts the claim.

## Completion

**Finish with** a verdict per claim (demonstrated, contradicted or untested), reproduction commands, observations and remaining risk. If a mock replaces the decisive boundary or execution is blocked, state the narrower result and what would close the gap.
