---
name: clarify
description: Resolve missing product decisions when different interpretations would change the outcome or acceptance tests.
---

# Find the question that changes the work

Close decision gaps. Leave writing a full specification until the choices are understood.

**Start with** the request, relevant examples, current behavior and any prior decisions.

1. Inspect related code, tests, tickets and docs first. Separate agreed constraints from accidental current behavior.
2. Construct a concrete input where two plausible interpretations give different results. If the distinction is cheap to reverse and low impact, state a working assumption and proceed.
3. For consequential ambiguity, ask the smallest question that selects an outcome. Offer a recommended answer, its cost and a credible alternative. Continue independent work while the decision is open.

**Finish with** a decision note with the selected behavior, rationale and an example the user can correct. Preserve unresolved choices as open. Pause dependent work when a wrong guess could lose data or break a public contract.
