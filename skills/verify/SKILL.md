---
name: verify
description: Demonstrate whether a change meets acceptance criteria through actual execution, including integration and failure cases.
---

# Make a claim earn its status

Establish what works on a particular revision. Design critique and permanent enforcement are separate tasks.

**Start with** specific claims, target revision and environment, available fixtures and permitted commands.

1. For each material claim choose an input, expected observable result and a failure the check must catch. Include preserved behavior and a negative control. Prioritize consequences over test count.
2. Run the narrowest decisive check from a known state. Confirm it exercised the relevant path by inspecting test selection, output and resulting state. Record skips and substitutions.
3. Exercise the real seam most likely to hide a defect, such as persistence across restart. Try a boundary and a failed operation. Check for unwanted writes and repeat if timing matters.
4. Compare evidence to the original claims on the final revision. Distinguish pre-existing failures with a safe baseline comparison. Redact sensitive output.

**Finish with** a verdict per claim (demonstrated, contradicted or untested), reproduction commands, observations and remaining risk. If a mock replaces the decisive boundary or execution is blocked, state the narrower result and what would close the gap.
