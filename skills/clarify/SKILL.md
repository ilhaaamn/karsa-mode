---
name: clarify
description: >-
  Resolve ambiguous product behavior before it turns into incompatible implementations. Use when a request admits several valid outcomes, examples contradict each other,
  or a destructive default needs a decision. Inspect existing tests, conventions and prior decisions first, then ask focused questions with suggested answers and consequences.
  Record the selected behavior, assumptions and unresolved choices for whoever writes the spec or code.
---

# Find the question that changes the work

Close decision gaps. Leave writing a full specification until the choices are understood.

**Start with** the request, relevant examples, current behavior and any prior decisions.

## Procedure

1. Inspect related code, tests, tickets and docs first. Separate agreed constraints from accidental current behavior.
2. Construct a concrete input where two plausible interpretations give different results. If the distinction is cheap to reverse and low impact, state a working assumption and proceed.
3. For consequential ambiguity, ask the smallest question that selects an outcome. Offer a recommended answer, its cost and a credible alternative. Continue independent work while the decision is open.

## Decision points

- **Look for the decision owner.** A test can establish current behavior. It cannot by itself tell you whether a requested change should preserve that behavior. Use approved requirements to distinguish the two.
- **Ask in dependency order.** Settle the question that removes the most branches first. Bundle independent decisions only when they can be answered without seeing one another's results.
- **Handle silence carefully.** Keep reversible assumptions visible. Do not infer consent to delete data, widen access or change billing from a missing reply.

## Worked example

“Remove inactive members” could revoke access or erase records. Inspect retention rules and the existing suspend action. If history must be retained, ask “Should inactive members lose access while their past contributions stay visible? I recommend suspension because reports still refer to those people.” Capture the answer separately from the unresolved inactivity threshold.

## Completion

**Finish with** a decision note with the selected behavior, rationale and an example the user can correct. Preserve unresolved choices as open. Pause dependent work when a wrong guess could lose data or break a public contract.
