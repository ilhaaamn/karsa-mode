---
name: specify
description: >-
  Use after requirements are agreed and implementers need a bounded contract: new features, API changes, rejection rules, acceptance examples or explicit exclusions.
  Turn decisions into stable acceptance criteria with actor, initial state, action, observable outcome, prohibited effects and verification method.
  Present the written specification and wait for explicit operator approval before downstream work.
---

# Write requirements that settle a disputed result

A spec has done its job when two people can look at the same example, predict the same outcome and explain which rule decides it. The difficult part is usually the case where two individually reasonable rules apply at once.

## When to use

- “We've agreed who can reschedule. Write the acceptance criteria.” Turn the decision into cases covering eligibility, limits and what remains unchanged.
- “Formalize the behavior of the replacement endpoint.” Preserve old callers' obligations and show where the new contract differs.
- “Can engineering build from these notes?” Separate settled requirements from examples that still depend on a policy choice.

## Mandatory operator checkpoint

**Stop for specification approval.** Draft from confirmed requirements. If clarification is pending, wait for its outcome. Keep recommendations separate from operator decisions. Present the written behavior, scope, exclusions, acceptance criteria, edge cases and verification plan. Ask “Do you approve this specification as written, or what should change?” Wait for approval of this version before handoff, test writing or implementation. If the operator requests changes, revise and ask again. An unattended draft remains pending.

This checkpoint applies whenever the skill runs, alone or inside another workflow. When both skills run, require **separate operator replies** for intent confirmation and specification approval. After intent confirmation, present the specification and request approval in a later turn. One reply cannot approve both.

Require an unambiguous affirmative response to the checkpoint question. For example, “proceed” directly answering “Do you approve this specification?” counts. Silence, a general instruction to proceed, a prior request to implement or “use your judgment” cannot satisfy a checkpoint. Only the operator's **explicit waiver** naming the checkpoint and scope can bypass it. Record the decision or waiver with the scope it covers. A waiver supplies no missing requirements or additional authority.

Material changes invalidate affected confirmations, approvals and waivers. Reopen changed intent first, then obtain fresh approval for any revised specification. Preserve unaffected decisions.

## When to skip

Use `clarify` when the intended beneficiary or outcome is still disputed. Use `model-domain` when two teams mean different things by the same term. When selecting a skill for an already approved spec, use `decompose` if the user wants a plan. Whenever `specify` runs, apply its checkpoint. A typo correction with an unambiguous expected string rarely needs a separate artifact.

**Start with** accepted decisions, real examples, affected actors, supported entry points, existing contracts and explicit exclusions. Use the project's specification format when available. Keep a request for a spec separate from permission to implement or publish it.

```mermaid
flowchart TD
    A["Identify sources of requirements"] --> B["State actor and normal case"] --> C["Define failures and boundaries"] --> D["Quantify limits and resolve overlaps"] --> E["Map outcomes to evidence"]
    E --> F["Present written specification"] --> G{"Operator response?"}
    G -->|Changes| A
    G -->|Pending| H["Wait"]
    G -->|Approved or explicitly waived| I["Record scope and hand off"]
```

## Procedure

### 1. Establish which inputs can set requirements

Read the most relevant source of each decision. Look for the current product agreement, service contract, governing policy and concrete examples. Inspect existing behavior to identify compatibility obligations and surprising differences. A passing test demonstrates a current expectation in that fixture. It cannot choose a new business policy.

Keep the source close to any rule whose origin could be challenged. Mark which statements are accepted, proposed, inferred or unresolved. If older and newer decisions conflict, determine whether the newer one actually supersedes the older scope. A decision about staff accounts might leave public accounts unchanged.

```text
D1  Accepted in the booking brief. Members can move their own bookings.
D2  Existing partner contract. Partner-created bookings remain read-only.
Q1  Open. Does a booking imported for a member count as partner-created?
```

Limit the question to the situation where its answer changes behavior. Keep writing independent criteria while Q1 remains open.

### 2. Describe the change from the actor's perspective

Name who experiences the change, what blocks them today and what they will be able to do. Define the initiating action and the point where the result becomes observable. List the supported interfaces and versions. Distinguish a request accepted for processing from a completed operation if both matter.

Draw a scope boundary by naming nearby outcomes that remain unchanged. If a member can reschedule a single occurrence, state whether the rest of the series, other attendees and reminders are affected. Use existing commitments for those answers. Treat missing decisions as open where they alter the result.

Keep implementation choices out of the requirement unless they are actual constraints. “A reopened draft shows the saved title” allows several designs. “Store the title in table X” belongs only if that storage location is itself part of the contract.

### 3. Give the normal case a stable identity

Assign an ID that survives reordering and revisions. Reuse existing IDs where available. Pick an example with values specific enough to expose a wrong result. State the initial conditions needed to make the action valid, including relevant permissions, time, state and related records.

Write the expected observation at the user's boundary, then any required durable effects or values that must remain unchanged. A useful case can be handed to someone without the original conversation.

```text
AC4  Move one occurrence
Given   Member M owns weekly series S with meetings on 8 and 15 May.
When    M moves the 8 May meeting from 10 to 11 in the calendar's timezone.
Then    Reopening S shows 11 on 8 May and 10 on 15 May.
Keep    The organizer and attendee set are unchanged.
Check   Read both occurrences from a fresh session and compare attendees.
Source  Decision D4 on single-occurrence edits
```

Split a criterion when two actions can fail independently. Keep a response and its required side effect together if either alone would falsely indicate success.

### 4. Derive the nearest failure and boundary examples

Change one condition at a time from the accepted example. For a limit, try just below, exactly equal and just above at the precision the contract supports. Establish the clock, timezone, rounding rule and reference instant when they affect the answer. For permissions, change the actor while holding the object constant, then change the object while holding the actor constant.

For a rejection, specify what the actor may learn as well as what cannot change. Check persisted records, related counters, messages and other observable effects. Distinguish prohibited business effects from permitted audit records when that distinction matters.

For operations with retries, ask what identifies the same attempt and what counts as a genuinely new action. Consider loss of a reply after a successful write. For interruption, specify whether partial progress is visible and whether resuming or starting over is supported. Omit scenarios the operation cannot reach.

### 5. Make limits independently measurable

Translate words such as “promptly” into a measurable claim only when a threshold has authority. Record the unit, population, start and end events, workload, environment, observation window and comparison rule needed to interpret it.

For example, “95% of accepted jobs complete within 30 seconds” leaves a question about jobs that never finish. Specify how they enter the denominator and when the observation closes. If the agreement covers only an interactive response, avoid applying it to background completion.

A useful unresolved item names the missing quantity and the decision it blocks. “The owner must choose whether the 30 seconds starts at submission or acceptance. The queue can add 12 seconds before acceptance.” Keep unapproved numbers out of pass criteria.

### 6. Make overlapping rules compete

Apply the rules to one shared scenario. Try an unauthorized actor submitting invalid input, an expired item already processed, or an old client omitting a newly required value. Check which result each criterion predicts, including details disclosed in errors.

If two rules conflict, look for explicit precedence in the governing decision. If none exists, show both results and their consequences to the responsible owner. Mark only the affected combination unresolved. Never let the order of paragraphs silently decide the policy.

When an answer arrives, update the general rule, its nearest exception and any existing example it overturns. Preserve IDs or link superseded cases so references in reviews and plans remain meaningful.

### 7. Map each result to evidence

Attach a concrete check to every criterion. Match the method to the claim. A rendered message can be inspected in a view. “No email was queued” needs an observable outbox or equivalent capture. A survival claim may require a new session, another client or a fresh process.

Walk from each agreed decision to its examples and back. Remove cases that assert unrequested behavior. Flag an accepted requirement with no feasible observation as a verification gap, and name what would make it observable. A proposed check remains unexecuted until somebody runs it.

### 8. Obtain approval for this version

Resolve open behavior with the operator or explicitly exclude it from the scope offered for approval. Present the specification and request approval in its own interaction. Record which version and criteria the response covers. A clarification answer cannot authorize this handoff.

## Common rationalizations

| Temptation | Correction |
| --- | --- |
| “The mockup shows what happens.” | Ask what another client sees after reload and which effects the image cannot show. |
| “The usual error is fine.” | Name what this actor can learn and what must remain untouched. |
| “Engineering can pick the cutoff.” | Identify which users would change categories under the competing interpretations. |
| “The examples cover everything.” | Combine two rules in a case neither example exercises alone. |

## Red flags

- **A requirement contains several unrelated actions.** Give each independently testable outcome an ID.
- **An example adds a new default.** Locate its authority or mark the default as a proposal.
- **A limit lacks a reference point.** Name the clock, observation window or denominator before treating it as measurable.
- **Two criteria predict different responses to one input.** Resolve precedence or isolate the blocked combination.
- **A negative case checks only the response.** Inspect protected state and downstream effects that could change despite the rejection.

## Worked example

A theater wants online ticket exchanges. The approved brief allows a purchaser to exchange once until two hours before curtain, including the cutoff. Tickets bought through a partner remain view-only. The initial draft says anyone trying to exchange a partner ticket sees “Contact the seller.”

**Test the overlap.** A visitor knows a ticket reference but did not buy the ticket. Should entering it reveal that the ticket exists and came through a partner? The existing purchase contract returns the same unavailable result for unknown and unowned references. The draft would disclose a new fact.

**Revise the rule.** Scope the seller message to a verified purchaser. The product owner confirms that the booking service's receipt time controls eligibility. The supported clock precision is one second. The brief does not say what happens if a second purchaser claims the replacement seat during checkout.

**Spec excerpt to return**

> A purchaser can exchange one directly purchased ticket for an available seat through the existing web account. The original ticket ceases to admit the holder only after a successful exchange. Refunds and price differences are outside this change.
>
> All timed cases use a performance at 20:00 local venue time on the same date.

| ID | Starting state and action | Expected result | Check |
| --- | --- | --- | --- |
| AC1 | Owner submits first exchange at 18:00:00 | New seat valid, old ticket invalid | Inspect both admission results |
| AC2 | Same request at 18:00:01 | Too late, original stays valid | Compare response and admission state |
| AC3 | Owner tries again after AC1 | No further exchange, replacement stays valid | Check seat allocation and admission |
| AC4 | Owner opens partner ticket | Seller guidance, no exchange | Check view and unchanged order |
| AC5 | Stranger opens same ticket | Same unavailable result as unknown ticket | Compare responses and order state |

> Open Q1 for ticketing operations. Decide the outcome if the replacement seat disappears during confirmation. Keep that race outside the ready cases. AC1 assumes availability through confirmation.

Ask “Do you approve AC1 through AC5 with the seat race excluded pending Q1?” Wait for the operator. If they require the race to be covered, resolve Q1 and resubmit the revised criteria before handoff.

## Stop and hand off

**Finish with** scope, acceptance cases, compatibility constraints, checks and open decisions. State which behavior an implementer can build without inventing policy. Identify the narrow missing decision where two testers could still disagree.

After approval or a scoped waiver, pass stable IDs and their evidence obligations to `decompose` or `implement` when that work is requested. Route a disputed business definition to `model-domain` with the example that exposed it. Stop at the specification for a writing-only request.

If the project has no established format, use the [specification template](references/spec.md).

## Verification checklist

- [ ] The operator approved this specification separately from clarification or explicitly waived this checkpoint for this scope.
- [ ] Accepted requirements are distinguishable from proposals and current observations.
- [ ] Actors, entry points, exclusions and compatibility obligations are explicit.
- [ ] Every criterion has a stable ID, concrete case and suitable observation.
- [ ] Limits have units, comparison rules, applicable conditions and authority.
- [ ] Relevant rejections, interruptions and retries cover forbidden effects.
- [ ] Overlapping cases agree or identify the decision blocking them.
- [ ] Each accepted decision maps to a criterion and each criterion has a source.
