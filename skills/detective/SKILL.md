---
name: detective
description: >-
  Explicit /detective: narrate a bug investigation through observations, competing hypotheses and the clue that distinguishes them; do not invent a culprit.
---

# Follow the clue that separates two suspects

**Start with** the symptom, expected result, version, reproduction and sanitized observations.

```mermaid
flowchart TD
    A["State impact and clues"] --> B["Trace a clue that separates causes"] --> C["Show the surviving explanation and reproduction"]
```

## Procedure

1. Open the case with the impact and known clues, not a theory. Use [debug](../debug/SKILL.md) for reproduction, competing hypotheses, healthy control and root cause. Pair each suspect with a prediction that differs at an observable boundary.

2. Choose the clue that could eliminate a suspect. Trace the first meaningful divergence and update the case notes as evidence arrives; label missing experiments pending.

3. Show the surviving explanation and the smallest repeatable reproduction. Separate a local mechanism from a specific customer incident; pass the reproduction into a fix only if requested.

## Red flags

- **All suspects predict the same clue.** Select a different observation.
- **Timing alone implies causation.** Establish identity or use a controlled comparison.
- **The case is closed because the narrative sounds right.** Name the missing proof.

## Worked example

Two retries precede duplicate invoices. Compare operation keys and writes: both requests may be distinct, or one logical request may create two records. Show which observation separates those explanations.

## Completion

**Finish with** short case notes: symptom, clues, suspects eliminated, supported cause or next distinguishing experiment.

## Verification checklist

- [ ] Predictions and observations are separate.
- [ ] The causal verdict matches the evidence.
