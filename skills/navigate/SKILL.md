---
name: navigate
description: >-
  Use when a complex initiative spans sessions, milestones or teams and progress depends on unresolved objectives, decisions or blockers, such as a platform migration with competing workstreams.
  Maintain a durable map of desired outcomes, dependencies, decision rationale and exit evidence; recommend the next blocking decision.
  Use decompose for an accepted spec's task breakdown, handoff for a one-time transfer or recall to recover past state.
---

# Find the decision blocking progress

A team can finish every ticket in one workstream while the initiative remains unable to deliver its first user outcome. The map should explain that gap and let someone returning next month tell whether today's recommendation still holds.

## When to use

- “We're halfway through a platform move. What should the next team settle first?” Follow the dependencies of the first required outcome.
- “The tracker says the pilot is ready, but support still has an unresolved concern.” Compare the recorded exit condition with direct evidence.
- “Keep this effort coherent across sessions.” Update the existing map as decisions change and preserve the reason for each reversal.

## When to skip

For a one-off transfer of unfinished work, use `handoff`. For a retrospective question about what happened, use `recall`. If the outcome and prerequisites are settled and the remaining need is a task sequence, use `decompose`. A short independent change seldom needs a durable initiative map.

**Start with** the intended outcome, existing planning location, previous checkpoint, current evidence and any limits on who can make or record decisions. Use stable references already in circulation.

```mermaid
flowchart TD
    A["Find the shared record"] --> B["Separate outcomes and reconcile changes"] --> C["Name prerequisites and key decision"] --> D["Update from evidence"] --> E["Test the checkpoint"]
```

## Procedure

### 1. Locate the record people actually rely on

Check the project guide, initiative brief, active issues, decision records and recent handoffs. Determine which location controls scope, which records delivery and which is a summary. A newer summary may repeat an older plan after the governing decision changed.

Identify the date or revision of the last reliable checkpoint. If two documents claim authority, compare who maintains each and which one downstream work references. Preserve the discrepancy when the evidence cannot settle it. Continue with a portable snapshot instead of silently creating a third source of truth.

Use the smallest record the project can keep current. Link detailed specifications, plans and evidence from it. Copying entire task lists creates more places that can disagree after the next change.

### 2. Define outcomes that can change state independently

Write each objective as a result for a named beneficiary. Pair it with an observable exit condition and the evidence that would establish it. Preserve existing identifiers so old discussions and decisions remain intelligible.

```text
O4  A suspended export can resume without duplicate rows.
Exit      Interrupt a supported export and compare the resumed file with a clean run.
Evidence  Worker test W12 passed at revision r18. Client resume remains untested.
State     Waiting for the client to persist a cursor.
Needs     D2, cursor lifetime across sign-out.
Owner     Export team for delivery. Decision owner unconfirmed.
```

Split an objective when parts have independent exit tests or decision owners. Keep coupled behavior together when only the combined result matters. A client and worker can have separate implementation progress while sharing one end-to-end outcome.

If “done” has never been defined, propose a concrete observation and label it provisional. Avoid backfilling an easier criterion to match what has already shipped.

### 3. Reconcile changes since the checkpoint

For each active outcome, compare the previous claim with what changed in the relevant revision, environment or decision record. Check whether a merged implementation is enabled for the intended audience. Read the outcome of the cited check and the conditions under which it ran.

Use language that makes the remaining work apparent. “Available to staff, awaiting pilot validation” carries more information than “90% complete.” Keep proposals, accepted decisions, implementation, deployment and observed results distinguishable when they differ.

When evidence contradicts an earlier conclusion, retain both the previous claim and the reason it changed. A newer failure on a different build may justify a targeted recheck rather than invalidating every prior result. Explicitly identify evidence that is stale or inaccessible.

### 4. Replace vague blockers with named prerequisites

Ask what the blocked owner would need to hold in their hands to proceed. “Waiting on infrastructure” might mean a signed endpoint contract, a working test environment or a capacity decision. These have different producers and consequences.

Express each dependency as a consumer, required output, producer and test of sufficiency. Follow it backward until the next step can be taken without another unresolved prerequisite.

```text
O4 needs D2        Client must know whether a cursor survives sign-out.
D2 needs E7        Confirm whether the service binds cursors to a login session.
E7 ready           Service maintainer can inspect the token validation contract.
```

Distinguish work that cannot start from work that cannot finish. A team can prepare fixtures while a contract is open if those fixtures remain valid under either answer. Avoid declaring an entire workstream blocked by one case.

If A needs B and B needs A, name the loop. Look for a smaller common example, an independently verified limit or a decision that breaks it. Record who can settle the shared premise and what work would remain blocked afterward.

### 5. Identify the choice with the largest consequence now

Start from the next required milestone and trace its longest unresolved dependency chain. Where durations are unknown, describe the ordering without inventing a completion date. Include lead times such as partner response windows, scheduled reviews or access to a test environment when supported by evidence.

Compare candidates by the outcomes they unlock, time lost while waiting, reversibility and cost of a mistaken choice. A decision affecting one outcome can outrank a shared decision if it must precede a long external lead time. Conversely, settling a common contract may remove duplicate effort across several teams.

Give one recommendation. Show the alternatives with an example that produces different results. Name the person or role with authority when known. If the missing item is a fact, recommend how to obtain it before asking someone to choose between unsupported positions.

### 6. Update only what the new evidence changes

Walk forward from the changed premise to its consumers. Reopen a decision when its earlier rationale no longer holds. Keep unaffected outcomes closed. For a reopened item, preserve the original date, reasoning and evidence, then link the replacement or mark it pending.

A short decision record should let the next session reconstruct the change.

```text
D2   Proposed 10 May. Keep a cursor valid until the export expires.
Why  Users often sign out between shifts.
New  12 May, E7 shows tokens bound to the original session.
Now  Reopen O4 sign-out case. Same-session resume evidence still applies.
Next Decide whether the service may reissue a cursor after fresh authorization.
```

When authorized to maintain the canonical record, check for intervening edits before updating it. Preserve unrelated changes and read back the affected entries. If writes are unavailable or beyond scope, return the proposed update with its base revision and destination. Do not claim that another team's tracker changed.

### 7. Test the checkpoint from a returning contributor's perspective

Pick the first active objective. Can someone find the latest evidence, see what remains unsettled and take a useful next step without reconstructing the conversation? Repeat for any blocked objective whose dependency changed.

Check identifiers and references in both directions. Every blocker should resolve to an owner, a concrete evidence request or an explicit unknown. Every recommended decision should identify the objectives affected by each answer. Remove stale duplicate entries while retaining the rationale required to understand superseded choices.

## Common rationalizations

| Temptation | Correction |
| --- | --- |
| “All the subtasks are closed.” | Find the exit observation for the combined user outcome. |
| “Let's settle the question with the most comments.” | Trace which outcome each answer actually unlocks and when delay becomes costly. |
| “It's obvious who owns this.” | Distinguish the implementer from the person authorized to set the rule. |
| “We can rewrite the old decision now that we know better.” | Preserve the old premise and show exactly what invalidated it. |

## Red flags

- **Two records give different launch states.** Compare audience, enabled configuration, date and governing evidence before reconciling them.
- **A blocker names only a team.** Identify the exact answer or artifact that would let its consumer advance.
- **Every objective depends on the same vague milestone.** Trace one dependency to a concrete output and test whether the others actually consume it.
- **A changed premise reopens the entire plan.** Follow its dependent decisions and protect unrelated verified work.
- **A checkpoint assumes access to the previous chat.** Replace conversational references with stable evidence and explicit next actions.

## Worked example

A library network is introducing self-service pickup lockers. The pilot must let patrons collect holds at two branches, including when the branch desk is closed. The 4 June map marks locker integration complete and lists reminder wording as the final decision. The team asks what to prioritize this week.

**Check the exit condition.** The integration report covers opening lockers from the staff console. The patron walkthrough covers branch East during desk hours. At West the terminal sends an expired code to the desk for reissue. Nobody has observed an after-hours pickup there.

**Trace the dependency.** The reminder team needs to know where patrons should go if a code expires. The terminal team needs to know whether fresh identification can authorize a replacement. Both have been waiting for the other team to specify the flow. The circulation policy already allows reissue after an identity check. A vendor note says only East's terminal supports that check.

**Change the recommendation.** Wording cannot resolve a missing capability. West's terminal upgrade needs a reserved maintenance slot with a two-week lead time. The library can either secure that slot or seek a narrower pilot. Dropping West changes the agreed outcome and requires a decision by the pilot owner.

**Example portable checkpoint**

```text
Base     Pilot plan, 4 June. Proposed update, 7 June. Tracker unchanged.
O1       Staff unlock at both branches verified by integration report I6.
O2       After-hours pickup at both branches open. West lacks identity checks.
O3       Recovery instructions waiting on D5. Normal reminder text can proceed.
D3       4 June readiness assumed staff unlock covered patrons. Reopened by I6.
D5       Pilot owner to choose West upgrade or explicitly revise branch scope.
Next     Recommend retaining both branches and requesting the earliest West slot.
Recheck  After desk closure, expire a code at each branch, reidentify and collect.
```

If a newer West firmware record proves the capability is already installed, drop the upgrade recommendation and prioritize the walkthrough. Keep O2 open until the patron outcome is observed.

## Stop and hand off

**Finish with** the current map or portable update, the next decision, its owner if known, and the evidence that would settle it. Say what can continue in parallel and where the record lives. Stop once each active outcome has a usable next step or a specific blocker.

Carry a disputed product outcome into `clarify` or a shared ownership decision into `architect`. When the next milestone is sufficiently defined, give `decompose` the exit tests and confirmed prerequisites. Maintaining the map alone grants no authority to assign work, contact another team or change the agreed scope.

## Verification checklist

- [ ] The authoritative location and base checkpoint are identifiable or their ambiguity is explicit.
- [ ] Each active outcome has a stable reference, beneficiary, exit condition and evidence status.
- [ ] Implementation progress and verified delivery are distinguished where they differ.
- [ ] Dependencies name concrete outputs and expose cycles or missing owners.
- [ ] The recommended decision explains the alternatives, urgency and affected outcomes.
- [ ] Reopened decisions preserve earlier rationale and the evidence that changed it.
- [ ] The updated record was checked or a portable snapshot clearly identifies pending writes.
