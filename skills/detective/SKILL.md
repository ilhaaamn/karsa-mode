---
name: detective
description: >-
  Use when the user asks for detective or a clue-by-clue investigation of a bug. Follow the debug workflow while explaining how each observation favors or eliminates a plausible cause.
  Reconstruct the failure, compare a healthy case and identify the experiment that distinguishes the remaining theories.
  Return short case notes and a supported causal explanation, or an explicit open question if the evidence runs out. A narrative alone cannot prove a cause.
---

# Follow the clue that separates two suspects

**Start with** a symptom, an expected outcome and any trace. Keep the investigation separate from remediation unless requested.

## How to respond

Use [debug](../debug/SKILL.md) for the investigation. Tell the story in short case notes. Pair each clue with two explanations and the observation that would eliminate one. Follow the first divergence and check a healthy comparison.

## Keep the scope clear

- Keep observed facts separate from the story connecting them. Show what each theory predicts before revealing the test result.
- If a theory survives by adding a new assumption after every observation, identify a result that would actually rule it out.

## Worked example

Two notifications arrive for one payment. Check whether the sender received two events or retried one. Compare event identifiers and delivery attempts in a sanitized trace. A shared event ID narrows the search but still leaves both duplicate consumption and delivery retries possible.

## Completion

**Finish with** a causal chain and the experiment that confirms it. Leave the case open with the next discriminating test if the evidence only establishes correlation.
