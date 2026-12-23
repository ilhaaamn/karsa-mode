---
name: clarify
description: >-
  Use when intent is ambiguous, examples conflict, product behavior is unsettled or a consequential default is missing, such as who may share a record or what should happen on expiry.
  Inspect existing decisions first, ask one meaningful question at a time, and record the answer, exclusions and unresolved choices.
  Whenever invoked, present the intended outcome and wait for explicit operator confirmation before handoff.
---

# Clarify the decision that changes the work

“Remove inactive members” sounds precise until a colleague asks whether yesterday's invoices should still show their names. The same sentence could mean tidying a list, stopping charges, revoking access or erasing records. Each has a different owner, a different failure cost and a different test.

Your job is to discover which outcome matters and which effects would be unacceptable. The most useful answer may eliminate the feature the user originally named. Preserve their goal when that happens.

## When to use

- A request names a mechanism but leaves the beneficiary or the blocked action unclear. “Send a daily email” leaves open what someone must do after reading it.
- An adjective carries the acceptance criterion. “Make search better” might mean returning a result sooner, surfacing the right result first or finding records despite spelling errors.
- Two authoritative examples imply incompatible behavior for the same input.
- A default would commit the user to a financial, privacy, access or compatibility decision they have not made.
- The user wants an interview to discover scope. In that case, the conversation itself is part of the deliverable.

## Mandatory operator checkpoint

**Stop for intent confirmation.** Present the intended outcome, scope, constraints, exclusions and a boundary example. Ask “Does this capture your intent, or what should change?” Wait for the operator to confirm the summary before advancing. Even a complete request needs this step. An answer about one detail settles only that detail. Resolve corrections and present the revised summary again. Never infer intent from current behavior, defaults or the absence of objections.

This checkpoint applies whenever the skill runs, alone or inside another workflow. When both skills run, require **separate operator replies** for intent confirmation and specification approval. After intent confirmation, present the specification and request approval in a later turn. One reply cannot approve both.

Require an unambiguous affirmative response to the checkpoint question. For example, “proceed” directly answering “Do you approve this specification?” counts. Silence, a general instruction to proceed, a prior request to implement or “use your judgment” cannot satisfy a checkpoint. Only the operator's **explicit waiver** naming the checkpoint and scope can bypass it. Record the decision or waiver with the scope it covers. A waiver supplies no missing requirements or additional authority.

Material changes invalidate affected confirmations, approvals and waivers. Reopen changed intent first, then obtain fresh approval for any revised specification. Preserve unaffected decisions.

## When to skip

When choosing a skill, a determinate edit may need no clarification. Once invoked, the checkpoint applies even to a simple edit. “Change the label from Owner to Maintainer on the team page” needs a search and a check. It rarely needs an interview.

Use `explore` when the uncertainty is how the system behaves today. Use `research` for a missing technical fact. If behavior is agreed and the question is whether a proposed design can deliver it, use `challenge`. Turn settled outcomes into acceptance criteria with `specify` when the user needs a specification.

**Start with** the actual request, examples the user supplied, applicable project guidance, relevant decisions, current behavior and enough context to identify who can resolve the uncertainty. Treat user-provided examples as potential acceptance cases. Keep guesses visibly separate from decisions.

## Working without a live answer

In an unattended run, do the inspection and prepare the exact decision that needs a response. Leave the checkpoint pending and stop before dependent work. An unresolved choice about data destruction, billing or access blocks the dependent action. Record what remains possible and where clarification would unlock it.

If the user explicitly delegates ordinary design judgment, exercise it within their authority and constraints. Name the assumption, why you chose it and how to change it. Delegation about presentation does not settle a separate policy decision.

```mermaid
flowchart TD
    A["Gather settled facts"] --> B["Find the consequential disagreement"] --> C["Ask one unresolved question at a time"] --> D["Check consequences and exceptions"] --> E["Present intent and scope"]
    E --> F{"Operator response?"}
    F -->|Correction| B
    F -->|Pending| G["Wait"]
    F -->|Confirmed or explicitly waived| H["Record scope and hand off"]
```

## Procedure

### 1. Reconstruct what is already known

Read the request again after inspecting the relevant code, tests, examples and prior decisions. Look for places where an existing term already has a specific meaning. For “inactive,” search for filters, scheduled jobs, billing rules and the label users actually see.

For each useful fact ask what it establishes. A nightly job may calculate inactivity for an email campaign. That establishes how the campaign works. Whether the same definition should determine access is still a product decision.

Use a small table when several sources disagree. Here is one possible starting point.

| Observation | What it settles | What remains open |
| --- | --- | --- |
| The directory hides archived accounts by default | The UI can omit members without deletion | Whether this requester wants them hidden |
| A monthly statement lists named contributors | Some historical records refer to members | Whether names must remain visible |
| Support calls the billing owner “admin” | There is a local naming convention | Whether all admins may change billing |

Never imply that a source exists if you could not inspect it. Carry answers already supplied into the summary without repeating the individual questions.

### 2. Find a case where the answers disagree

Write a provisional sentence in the user's vocabulary. Give it an actor, a situation and an effect they would notice. Then construct a second plausible interpretation and feed both the same concrete situation.

For “automatically close old tickets,” try an issue opened six months ago with a customer reply yesterday. An age-based rule closes it. A last-activity rule leaves it open. That case produces a useful question without asking the user to design a scheduling system.

If the answers differ only in an internal choice the user delegated, resolve it from project conventions. If you cannot produce a meaningful difference, drop the question.

### 3. Decide which uncertainty to resolve first

Ask what decision would make the most remaining questions unnecessary. Prefer the question about the outcome over the question about the interface. Within the same outcome, resolve decisions with the highest consequence first.

For a requested daily email, ask what currently gets missed. If the answer is “I need to know immediately when a payment fails,” the hour of the digest no longer matters. If the answer is “I need a morning list for reconciliation,” it does.

Use this order when the next move is unclear.

| Situation | Next move |
| --- | --- |
| A missing fact is accessible in the project | Inspect it before interrupting anyone |
| A harmless, reversible choice follows a local convention | State the convention and proceed |
| Two outcomes would materially change the work | Present one distinguishing example |
| The decision belongs to a different owner | Identify the owner and what can proceed meanwhile |
| The user has already resolved the case | Reuse the answer in the final summary |

### 4. Ask one decision-sized question

Give the person a recognizable situation, a real choice and your recommendation when the evidence supports one. Keep the cost of that recommendation visible. Avoid steering them into a false choice. Invite a different interpretation when the options may miss the point.

> A ticket opened in January got a customer reply yesterday. Should it stay open? I’d keep it open because support still owes a response. That means old tickets with recent replies will remain in the queue.

Wait when the answer determines the next question. During a requested interview, ask one question per turn. For a short implementation request, only bundle decisions that are genuinely independent and can be answered without reading a long questionnaire.

When the answer is “whatever is standard,” check whether a standard actually applies. If two local conventions disagree, show the difference. If the person delegates an ordinary choice, accept it and state the resulting behavior.

### 5. Follow corrections through every affected assumption

After each answer, identify the example it resolves, any new contradiction and questions that should be discarded. A correction to the intended actor can invalidate permissions, supported devices, default filters and the definition of success all at once.

If the user responds with an aspiration such as “more professional,” ask about a recent moment when the current experience let them down. Ask what they tried, what they saw and what they needed to do next, one detail at a time. Use the first answer that changes the task.

If a conversation circles back to the same ambiguity, change the evidence. Ask for a recent record, show a pair of sample outcomes or propose an isolated experiment. If all three are unavailable, name the missing policy or owner. Rephrasing the same question indefinitely will not resolve it.

### 6. Test the decision against its nearest exception

Construct one example that should be included and one that must be excluded. Change just one fact between them. Try a boundary value, an existing client, a different role or an interrupted action.

For a deadline, “at noon” is often the case that matters. For a sharing feature, compare an invited recipient with someone who obtained a forwarded link. If the answer changes what another person can see, establish the applicable authority before adopting the permissive behavior.

Include the boundary in the final summary. Ask about it separately only if the intended result remains uncertain.

### 7. Write the smallest decision note someone can act on

Use a short paragraph for a single choice. When decisions interact, capture the following fields. Leave unresolved entries visibly open and distinguish a proposed default from a user's answer.

```text
Outcome           Who needs to do what, and what prompted the change
Example           Starting state, action and expected result
Counterexample    One similar case that must behave differently
Preserve          Existing behavior, data or permissions that must survive
Excluded          A plausible interpretation being deliberately left out
Basis             User decision, project rule or delegated judgment
Open              Missing decision, its owner and the work it blocks
```

Return the note in the conversation unless a persistent artifact is requested or belongs in an agreed project location. A request to clarify scope by itself does not authorize changing an issue, altering production behavior or starting implementation.

### 8. Obtain operator confirmation

Present the note and ask for confirmation on its own. Record the response against this version of the note. If the operator corrects it, revisit the affected examples before asking again.

## Tempting shortcuts

| Thought | Check before acting |
| --- | --- |
| “They asked for a button, so the interaction is settled.” | What should be different immediately after pressing it? What would make the button unnecessary? |
| “The test already says thirty days.” | Which business operation does the test govern? Is this the same decision? |
| “A yes settled everything.” | Read back the single choice that the reply actually answered. Do any independent questions remain? |
| “It is faster to build both options.” | Would that add a setting, permission or maintenance obligation nobody requested? |
| “We can always undo it.” | Could a notification, deletion or disclosure survive a rollback? |

## Red flags

- **The first question asks for information already visible in the checkout.** Inspect the relevant source and ask only about the part it cannot establish.
- **The options differ in wording but lead to identical behavior.** Replace them with a case that would change the implementation or drop the question.
- **The suggested default quietly changes authority.** Separate presentation from access, retention and billing.
- **A correction changes the beneficiary while the original plan survives intact.** Re-evaluate the path, examples and exclusions for the new actor.
- **The same concern comes back in different language.** Ask for a recent example or identify the missing decision-maker.
- **A user accepted one example and the summary added a general policy.** Narrow the note to the supported scope and test the broader case separately.
- **The conversation has become an implementation interview.** Return to the observable outcome and choose delegated technical details from evidence.

## Worked example

Consider a project where the member directory has an archive action and the billing page shows all purchased seats. The user says, “Remove inactive people before renewal.”

**A costly first move** would be to ask for an inactivity threshold and implement automatic archival. Archiving accounts might leave the purchased seat count exactly where it was.

**First turn**

> I found that archiving hides someone from the directory, while renewal uses a separate seat count. If someone vanishes from the list and the invoice stays the same, would that solve the problem?

The user replies, “No. Finance wants a list of seats we could give up. Nobody should lose access.”

The requested artifact just changed. Drop the archive action, revoke-access flow and billing write. There is still a choice about who goes on the list.

**Second turn**

> Someone joined last week and has never signed in. Should they appear alongside someone who last signed in six months ago? I’d keep recent invites off the list so Finance doesn't mistake onboarding for inactivity.

The user replies, “Exclude pending invites. Include paid members who have never signed in if they accepted at least 90 days ago. Use the same 90 days for last sign-in.”

**Boundary turn**

> A paid member accepted exactly 90 days ago and never signed in. I’ll include them. For a member who signed in exactly 90 days ago, should the same inclusive cutoff apply?

The user says, “Yes. Compare calendar dates in the account's timezone. The time of day doesn't matter. Show the date that qualified them.”

**Result to return**

> Finance needs a read-only list of paid seats to review before renewal. Use the account's calendar date. Include accepted members whose last sign-in date was at least 90 days ago. For never-signed-in members, use the acceptance date. Show the qualifying date.
>
> Include a paid member exactly at the cutoff. Exclude a paid member one day newer and all pending invitations. Leave access, purchased seat count and renewal settings unchanged. No one is automatically removed.

> Does this capture your intended report and its exclusions?

Wait here. If the operator confirms, carry that scope into the next authorized stage. A reply changing the cutoff to 60 days requires a revised note and confirmation.

If the project records only invitation creation dates, report that gap before promising the never-signed-in case. An invitation date is a poor substitute for an acceptance date when someone can wait weeks before joining.

## Stop and hand off

**Finish with** a decision note that another person can use to predict the normal case and its nearest exception. Stop asking when the remaining questions would not affect scope, behavior, safety or the user's decision. Where an answer is unavailable, state the precise blocked case and a safe next move.

After confirmation or a scoped waiver, end an interview-only request with the note. Once the checkpoint is satisfied, carry the resolved example and exclusions into `specify` or `implement`. Carry a disputed definition into `model-domain`. If a proposed approach is still unproven, give `prototype` the specific uncertainty and the observation that would settle it. Follow the corrected outcome even if the original request named a different artifact.

## Verification checklist

- [ ] The operator confirmed the current intent summary or explicitly waived this checkpoint for this scope.
- [ ] The relevant project evidence was inspected, or unavailable sources were identified.
- [ ] The intended actor, current problem and expected change are concrete.
- [ ] Each question separated outcomes that matter to the work.
- [ ] Recommendations explained trade-offs without smuggling in an extra policy.
- [ ] Corrections changed the affected assumptions, examples and exclusions.
- [ ] A positive example and a nearby counterexample distinguish the selected behavior.
- [ ] Delegated choices, explicit decisions and unresolved questions are distinguishable.
- [ ] The note preserves required data, access and compatibility boundaries.
- [ ] The next action respects the requested scope and any remaining dependency.
