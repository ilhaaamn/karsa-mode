---
name: model-domain
description: >-
  Use when business terms, identities, relationships or invariants are unsettled: for example whether payer, customer and account are distinct, or what constitutes the same transaction.
  Walk normal, reversal and near-miss examples; return a scoped glossary, valid states and ownership rules independent of implementation.
  Use clarify for broader product choices and architect when the domain is understood and the question is module or API boundaries.
---

# Give business rules a precise meaning

A word can hide several decisions. “Cancel the membership” might stop renewal, revoke entry immediately or end a person's association with a club. The fastest way to distinguish those meanings is to ask what the same person can still do tomorrow.

## When to use

- “Does a transfer create a new booking or change the existing one?” Follow what survives the transfer and which history still belongs to it.
- “Sales counts three customers and support counts five. Which is right?” Identify what each team counts and when its count changes.
- “Both agents can approve this request individually. Can both approvals stand?” Test the timing and ownership of the rule.

## When to skip

Use `clarify` if the central question is which outcome the user wants. Use `specify` when the meanings and rules are settled and the team needs acceptance examples for a particular change. Use `architect` for where to enforce a rule across modules or how to expose it through an interface. A naming cleanup with one uncontested meaning rarely needs a model.

**Start with** a few real or anonymized stories, the words each participant uses, existing policies and a decision made difficult by ambiguous terms. Keep private identities and histories out of examples. Preserve the distinctions that drive the decision.

```mermaid
flowchart TD
    A["Collect conflicting stories"] --> B["Define contexts and identities"] --> C["Map relationships and transitions"] --> D["Stress invariants over time"] --> E["Replay the stories"]
```

## Procedure

### 1. Collect the smallest set of stories that disagree

Start with a routine event. Record who acted, what existed before, what changed and who could observe it. Use the participants' own verbs. “A coordinator reassigned the volunteer” often reveals more than a list of nouns from an administration screen.

Add a correction or reversal and a case someone had to refuse. Look for a point where the same term would lead two people to predict different results. If every case is straightforward, change one fact that could plausibly vary and label the new case hypothetical.

```text
Ordinary    Sam joined the Tuesday class and attended twice.
Correction  Staff corrected Sam's date of birth after the second class.
Reversal    Sam left the class but kept the annual pass.
Near miss   Sam presented that pass at a full Wednesday class.
Question    Does a valid pass imply a place in a specific class?
```

Collect enough detail to explain the disagreement. Avoid modeling every item mentioned in the story. Keep a concept when removing it would obscure who may act, what can change or which outcome follows.

### 2. Locate the context that gives each term meaning

Compare the language of customers, staff, product copy, contracts and implementation. Tag each usage with the decision it supports. A “member” for communications might be anyone who opted into messages. For admissions it might require an active pass. Neither definition automatically governs the other.

Write a definition with a positive example and a near miss. Include aliases that appear in existing systems. If two contexts need different meanings, give the concepts qualified names and describe the translation at the handoff. Ask whether a match is exact, partial or impossible without another fact.

```text
Term       Eligible attendee, in admissions
Meaning    Person currently entitled to attend this class under the entry rules
Example    Active pass plus a confirmed place when reservation is required
Near miss  Active pass alone for a reservation-only class
Alias      "Member" on the entry screen
Limit      Says nothing about permission to send promotional messages
```

When an existing field bundles several meanings, record how to interpret it only where the evidence supports that interpretation. Leave unclear translations visible.

### 3. Separate enduring identities from replaceable values

Take one example through an ordinary correction. Change its display name, address, owner or status one fact at a time. Ask whether someone would still refer to the same thing, which prior events remain attached and which rights follow it.

Now reverse the test. Give two different things identical visible attributes. Two separately issued tickets can have the same buyer, price and event. Ask how a refund of one differs from a refund of both. This reveals distinctions that equality of fields cannot express.

Record how the business distinguishes an identity, where that distinction applies and whether an identifier can be reused. A locker number may identify a physical locker within a branch while saying nothing about which rental occupied it last month. Distinguish the locker, rental and number before proposing a key.

### 4. Describe relationships in both directions and over time

Write a sentence in each direction. Include the smallest and largest permitted counts, the period those counts apply to and whether a link is required only in certain states. One person might have many historical assignments but at most one active assignment per shift.

For each relationship, identify who can establish, transfer or end it. Ask what happens to related facts when one side is corrected, retired or replaced. If a link carries its own dates, responsibilities or cancellation history, test whether people need to discuss that relationship as a thing in its own right.

Separate permission to change something from responsibility for its consequences. A coordinator may cancel a class while only the finance team can waive the fee. Record both decisions if the cancellation story depends on them.

### 5. Turn verbs into transitions

For each consequential event, write the actor, prior state, required facts, resulting state and rejected outcome. Use a short table when several actions affect the same thing.

| Event | Required situation | Result | Refusal |
| --- | --- | --- | --- |
| Organizer confirms place | Request pending and a seat available | Place confirmed, capacity consumed | Request remains pending if full |
| Attendee withdraws | Place confirmed before cutoff | Place released, withdrawal recorded | Late request leaves place confirmed |

Treat a repeat, correction and reversal as separate questions. A repeated withdrawal might be harmless, while correcting the wrong attendee's withdrawal could require a fresh capacity check. A reversal may compensate for an earlier fact without erasing it. Record irreversible effects such as attendance already taken.

If multiple states can coexist, test whether they describe different things. A class can be cancelled while a payment remains settled. Forcing them into one status hides the unresolved refund decision.

### 6. Test each invariant against time and concurrency

Write the rule as a statement that can be violated. Define its scope and when it must hold. “Every confirmed participant has a seat at confirmation” and “the attendance list catches up before doors open” impose different obligations.

Interleave two actions that are individually permitted. Let each observe the same starting state, then apply both proposed results. Name the exact contradiction and who can decide the permissible resolution. Avoid prescribing locking, queues or database layout while the business outcome is unresolved.

If temporary disagreement is allowed, define how long it can last, who can see it, what may happen during the interval and who must resolve it. A later correction cannot undo every consequence of admitting two people to one seat.

### 7. Replay the stories using the proposed vocabulary

Retell the ordinary event, correction, reversal and refusal without relying on ambiguous shorthand. Have each rule predict a visible difference. Remove definitions that merely repeat a label or describe a storage convention.

Where the stories conflict, show the smallest pair of outcomes an owner must choose between. Record the source and scope of settled rules. If the issue affects one context only, preserve the other context's agreed meaning and continue with the independent cases.

## Common rationalizations

| Temptation | Correction |
| --- | --- |
| “They share a customer number.” | Ask whether one can be replaced, merged or retired while the other continues. |
| “There's always one in the examples.” | Check the case before assignment, after transfer and across historical periods. |
| “Undo just takes us back.” | Identify effects already observed by others and obligations that survive reversal. |
| “Everyone knows what active means.” | Ask what someone is entitled to do at the exact moment activity ends. |

## Red flags

- **A definition is just a table name.** Replace it with an event that changes a person's rights or obligations.
- **The same label predicts different counts.** State what each context counts and how to translate between them.
- **A relationship has a maximum but no time scope.** Check historical overlap and the instant of transfer.
- **A rejected action leaves the outcome unspecified.** Identify what stays unchanged and whether a separate obligation arises.
- **A rule holds only when events happen one at a time.** Replay a contested last resource and identify when the invariant must hold.

## Worked example

A tool library asks whether replacing a damaged drill should close a “loan.” The checkout desk uses loan to mean possession of a numbered tool. The membership team uses it to count a member's borrowing allowance. A member may have at most two active loans. The first proposal closes the old loan and opens a new one at each replacement.

**Follow one exchange.** Jo has drill D7 and saw S2. Both are due Friday. On Wednesday, staff exchange the defective D7 for D9. The proposed model gives the new drill a fresh borrowing period. The desk's policy says the original Friday due date and renewal history survive a replacement.

**Look for a contrary case.** The repair team still needs to know exactly when Jo returned D7. Treating the exchange as an edit to a single tool number preserves the due date but loses that fact. The two meanings require separate histories.

**Example model to return**

| Term | Meaning | Distinguishing example |
| --- | --- | --- |
| Loan | One borrowing obligation for one member | The drill loan continues through the exchange |
| Custody period | Interval binding one physical tool to one loan | D7 ends Wednesday and D9 begins Wednesday |
| Tool | Individually tracked physical item | Two drills of the same model remain distinct |

> Each loan belongs to one member. A member can have zero to two active loans and any number of closed loans. A loan has one or more custody periods over its history. A tool can appear in many periods over time and at most one at any instant.
>
> Staff exchanging a tool end the current custody period and begin its replacement under the same loan. Friday's due date and prior renewals survive. A return without replacement closes the loan and releases one allowance. A failed exchange leaves the member's existing obligation intact.
>
> If two desks offer D9 simultaneously, at most one can confirm custody. Open for the desk lead is whether Jo may leave D7 for repair before a replacement exists. That answer determines whether an active loan may temporarily have no current tool.

## Stop and hand off

**Finish with** the scoped glossary, identity tests, relationships, transition rules and any unresolved examples. Stop when the agreed vocabulary predicts each settled story and the remaining disagreement is concrete enough for the appropriate owner to resolve.

Give `specify` the valid and invalid cases. Give `architect` the rules that must hold together and the timing of permitted divergence. Keep proposed storage or API choices separate from the domain agreement.

## Verification checklist

- [ ] Contested terms have context, examples, counterexamples and relevant aliases.
- [ ] Identity survives the right corrections and distinguishes equal-looking instances.
- [ ] Relationships have both directions, cardinalities, time scope and lifecycle effects.
- [ ] Each transition identifies who acts, what permits it and what rejection preserves.
- [ ] Repetition, reversal and competing actions have been exercised where relevant.
- [ ] Invariants state when they hold and which story could violate them.
- [ ] Unresolved interpretations remain visible without silently deciding implementation policy.
