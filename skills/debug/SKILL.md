---
name: debug
description: Diagnose a reproducible or intermittent failure, isolate its cause and fix it with regression coverage when requested.
---

# Find the first wrong state

Resolve a specific defect. Incident coordination and service restoration decisions stay with the incident owner.

**Start with** expected and actual behavior, a failing input or trace, environment and revision.

1. Reproduce safely and capture the mismatch before edits. Reduce inputs while keeping the failure. For intermittent cases, record frequency, ordering and a comparable success.
2. Trace backwards from the symptom to where state first diverges. Rank competing explanations. Predict a different observation for each and change one variable to discriminate.
3. Confirm the mechanism by controlling the suspected cause and checking a nearby case that should stay healthy. Remove temporary diagnostics without disturbing other work.
4. If a fix is in scope, capture the failure in a regression case, correct the responsible boundary and replay the original path and unaffected neighbors.

**Finish with** reproduction steps, the causal chain and evidence for the fix or diagnosis. If the failure cannot be isolated, report competing hypotheses and the next discriminating observation. Keep speculation out of the root cause.
