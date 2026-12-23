---
name: clarify
description: >-
  Resolve ambiguous product behavior before it turns into incompatible implementations. Use when a request admits several valid outcomes, examples contradict each other,
  or a default could change permissions, retention or billing. Inspect available evidence before asking. Use a concrete input where interpretations diverge, recommend an option with its consequence and record exactly what the answer settles.
  Record the selected behavior, assumptions and unresolved choices for whoever writes the spec or code.
---

# Find the question that changes the work

Close decision gaps. Leave writing a full specification until the choices are understood.

**Start with** the request, relevant examples, current behavior and any prior decisions.

## Procedure

1. **Recover decisions already made.** Read the request, related issues, acceptance examples, tests and existing entry points. List each relevant rule with its source. Mark current behavior separately from explicitly agreed requirements.

2. **Locate the fork.** Write two plausible outcomes for the same input. If both interpretations produce the same observable result throughout the requested scope, remove that question.

3. **Rank by consequence.** Resolve choices affecting data loss, access, external contracts or irreversible cost first. State a reversible low-impact assumption when it lets unrelated work continue safely.

4. **Ask a concrete question.** Name the actor and situation, show what changes under each answer and recommend one option with a reason. Avoid implementation jargon when the decision concerns user behavior.

5. **Apply the answer.** Restate the chosen behavior as an example. Check whether it invalidates a previous assumption or resolves other questions. Ask a follow-up only for a remaining consequential difference.

6. **Close the decision record.** Capture the choice, rationale, example and unresolved cases in the existing issue or response. Identify exactly which work is ready and which outcome remains blocked.

## Decision points

- **Look for the decision owner.** A test can establish current behavior. It cannot by itself tell you whether a requested change should preserve that behavior. Use approved requirements to distinguish the two.
- **Ask in dependency order.** Settle the question that removes the most branches first. Bundle independent decisions only when they can be answered without seeing one another's results.
- **Handle silence carefully.** Keep reversible assumptions visible. Do not infer consent to delete data, widen access or change billing from a missing reply.

## Red flags

- **The repository already answers the question.** Cite the established rule and ask only about a genuine conflict or requested change.
- **A suggested answer bundles two policies.** Split the decisions so the user can accept one without accepting the other.
- **Silence would authorize an irreversible default.** Keep the choice open and continue only work unaffected by it.

## Worked example

“Remove inactive members” could revoke access or erase records. Inspect retention rules and the existing suspend action. If history must be retained, ask “Should inactive members lose access while their past contributions stay visible? I recommend suspension because reports still refer to those people.” Capture the answer separately from the unresolved inactivity threshold.

## Completion

**Finish with** a decision note with the selected behavior, rationale and an example the user can correct. Preserve unresolved choices as open. Pause dependent work when a wrong guess could lose data or break a public contract.

## Verification checklist

- [ ] Every question changes an observable result or prevents a material risk.
- [ ] The user can distinguish the options and understand the recommendation's cost.
- [ ] Agreed choices, assumptions and unanswered decisions are labeled separately.
- [ ] At least one specific example demonstrates each resolved ambiguity.
- [ ] Dependent work remains clearly identified when an answer is missing.
