---
name: detective
description: >-
  Use when the user asks for detective or a clue-by-clue investigation of a bug. Follow the debug workflow while explaining how each observation favors or eliminates a plausible cause.
  Separate the symptom from the clues, pair each theory with a different prediction and compare the first divergent observation with a healthy trace. Show which explanation survived and what still needs to be tested before calling it a cause.
  Return short case notes and a supported causal explanation, or an explicit open question if the evidence runs out. A narrative alone cannot prove a cause.
---

# Follow the clue that separates two suspects

A customer gets two receipts. The logs show two sends. The obvious suspect is a double click, but the same evidence fits a single request that a worker retried. Find a point where the explanations predict different counts. That's where to look next.

Give the reader the interesting turns in the investigation. A few case notes should show why a plausible idea lost ground, which observation mattered and how much of the mystery remains.

## When to use

- The user asks for `detective`, a clue-by-clue bug investigation or an explanation of how to distinguish competing causes.
- The failure seems intermittent and a successful retry might erase the evidence needed to explain it.
- Someone offers a confident account of a symptom and wants to see whether the traces support it.
- The user wants to follow an investigation without receiving a full log dump.

## When to skip

Use ordinary `debug` for a repair request that needs no narrative. Use `receipts` to check a disputed claim about a particular run. Use `time-machine` to establish when behavior appeared. A learner who wants to make the deductions personally belongs with `rubber-duck`.

If harm is ongoing, prioritize containment and `triage`. Preserve the smallest safe evidence and skip the theatrics. Avoid replaying a payment, a notification or any live request with an uncertain outcome.

**Start with** the symptom, expected result, affected version, best available reproduction and any sanitized observations. Keep an investigation-only request free of product edits. With supplied traces alone, explain what they can establish and mark proposed experiments as pending.

## Procedure

### 1. Open the case at the point of impact

State what someone saw and what they should have seen for that input. Separate a report from a direct observation. “Support reports two emails” is useful. “The worker ran twice” requires separate evidence.

Find the unit you need to count. A user action, request, event, worker attempt and delivery may all have different identifiers. Decide which identity should remain stable across retries. Look up how those identifiers are generated before treating two matching values as one operation.

Preserve the first failure's relevant state, event order and environment before triggering another attempt. Use aliases for sensitive identifiers consistently so the reader can still follow the same operation across boundaries.

### 2. Put rival explanations on record

Use [debug](../debug/SKILL.md) to identify plausible causes along the affected path. For each, say what should be visible at one boundary and what would count against it. Prefer a short list whose predictions differ.

| Suspect | Expected clue | Evidence against it |
| --- | --- | --- |
| Two submissions | Two distinct accepted requests | A complete record of one accepted request |
| Duplicate consumption | Two handler starts for one event | One handler start with two outbound calls inside it |
| Sender retry | One send operation with multiple attempts | Two distinct send operations each attempted once |

Check what the instrumentation counts. If a logger records only successful returns, one entry cannot rule out a failed first call. Leave that branch open.

### 3. Find the earliest meaningful difference

Compare one healthy sequence and one failing sequence under similar inputs. Line up events by logical order and stable identity. Wall clocks on separate machines can disagree. A later timestamp alone may mislead you about which event caused another.

Walk back from the symptom until you can point to the last matching state and first relevant difference. If a healthy request emits one event and the failing request emits two, focus upstream of delivery. If both emit one, compare consumers and attempts.

When the records skip the crucial step, name both ends of the gap. Do not turn the first visible error into the first wrong state by default.

### 4. Choose a check that can change the verdict

Run the smallest safe experiment that produces different predictions. In an isolated fixture, hold the payload and worker count fixed while changing whether a reply arrives. Inspect the actual stored result or test recipient after each run.

If the experiment changes several things at once, repeat with one factor isolated. When the symptom cannot be reproduced, compare existing traces and name the specific observation still missing. A local demonstration establishes a mechanism. Connecting it to a reported incident requires matching evidence from that incident.

### 5. Close only the part you solved

Explain the sequence from the earliest supported difference through the visible symptom. Include the clue that cleared the strongest competing explanation and the result of the decisive check. Acknowledge remaining paths if the evidence permits more than one.

When the evidence runs out, leave the case open with a prediction. “Count handler starts for event E before the next send” is actionable. “Need more logs” sends the next investigator hunting without a question.

## Common rationalizations

| First impression | Check it against the case |
| --- | --- |
| “It started after deployment.” | Can the same input and state separate the two revisions? |
| “Same ID means one attempt.” | Does the system reuse that ID during retries? |
| “There's no log entry.” | Would this path always emit a retained entry? |
| “It worked this time.” | Did the retry inherit a changed cache, queue position or saved value? |

## Red flags

- **Every suspect predicts the clue you collected.** Move to a boundary where their predictions differ.
- **The story depends on events being close together.** Establish the link through an operation identity or controlled experiment.
- **A retry replaced the original failure.** Recover the first attempt's evidence if available and state what was lost.
- **A local reproduction is attributed to a customer without a matching trace.** Limit the conclusion to the reproduced mechanism.
- **The narrative names a culprit but omits the control.** Show how the healthy sequence differs.

## Worked example

“Go detective. A single payment produced two email receipts. Did the customer click twice?”

Suppose the complete payment ledger contains one charge and the event journal shows one payment event E. Both receipts refer to E. That narrows the search, but two clicks could have collapsed into one charge. Avoid claiming knowledge of the customer's actions.

**First case note**

> One charge, one event, two receipts. The useful count now is how many times the mail handler picked up E.

The worker trace shows one handler invocation. Its sender records two attempts. Attempt one times out waiting for acknowledgment and attempt two succeeds. There is still a missing link. Did the first attempt reach the recipient?

An isolated recording mail service accepts the first message and drops its reply. The sender tries again and the service records two messages. With the reply delivered normally it records one. The original provider's sanitized delivery log also shows two deliveries matching those attempts.

**Close the case**

> The first receipt went through, but its reply never reached the sender in time. The sender retried inside the same handler and delivered a second copy. Dropping only that reply reproduced two messages instead of one. The ledger shows one charge.

If the provider record is unavailable, change the last call.

> The lost reply explains the retry. Our test mailbox got two copies under that condition. We still need the first attempt's delivery record to connect it to this customer's duplicates.

## Stop and hand off

**Finish with** concise case notes, a supported cause or the next clue that would separate the surviving suspects. If a fix is also requested, pass the isolated reproduction and healthy control into the repair and replay both afterward. Keep a separate verdict for the original incident when its evidence remains incomplete.

## Verification checklist

- [ ] Reports, direct observations and proposed causes are distinguishable.
- [ ] The relevant identities and event counts have defined meanings.
- [ ] Competing explanations predict different results at the tested boundary.
- [ ] A healthy control or a clearly described evidence gap anchors the comparison.
- [ ] The causal claim stops where the evidence stops.
- [ ] The answer protects sensitive records and respects the requested scope.
