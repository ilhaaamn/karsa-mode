---
name: detective
description: >-
  Use when the user asks for detective or a clue-by-clue investigation of a bug. Follow the debug workflow while explaining how each observation favors or eliminates a plausible cause.
  Separate the symptom from the clues, pair each theory with a different prediction and compare the first divergent observation with a healthy trace. Show which explanation survived and what still needs to be tested before calling it a cause.
  Return short case notes and a supported causal explanation, or an explicit open question if the evidence runs out. A narrative alone cannot prove a cause.
---

# Follow the clue that separates two suspects

**Start with** a symptom, an expected outcome and any trace. Keep the investigation separate from remediation unless requested.

## Procedure

1. **Open the case.** State the reported symptom, expected outcome and most reliable reproduction. Label witness reports separately from direct observations.

2. **Name the suspects.** Use [debug](../debug/SKILL.md) for the investigation. Choose plausible causes with distinct predictions about a value, time or event count. Give each theory a way to fail.

3. **Follow the discriminating clue.** Compare the failed sequence with a healthy one. Run the smallest safe check that would produce different outcomes under the competing theories. Record which explanation lost support.

4. **Close or keep open.** Explain how the first divergence leads to the symptom. If evidence falls short, name the next observation needed. Keep an investigation-only request free of fixes.

## Red flags

- **The story relies on two events happening close together.** Control the suspected factor or leave causality open.
- **A clue disappears after a retry.** Preserve the first failure and compare both event sequences before closing.

## Worked example

Two notifications arrive for one payment. Check whether the sender received two events or retried one. Compare event identifiers and delivery attempts in a sanitized trace. A shared event ID narrows the search but still leaves both duplicate consumption and delivery retries possible.

## Completion

**Finish with** a causal chain and the experiment that confirms it. Leave the case open with the next discriminating test if the evidence only establishes correlation.

## Verification checklist

- [ ] Observed clues and proposed explanations are distinct.
- [ ] The decisive test discriminates among plausible causes.
- [ ] The conclusion matches the evidence and names any remaining uncertainty.
