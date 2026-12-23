---
name: boss-fight
description: >-
  Use when the user asks for boss-fight or a focused stress test of an implementation under realistic adverse conditions. Look for edge inputs, concurrent changes, duplicate requests, timeouts and interrupted operations that threaten an explicit invariant.
  Use verify to establish a healthy control, force a specific adverse event order in isolation and inspect durable effects after recovery. Compare the result with the invariant and reduce a failure to its smallest repeatable sequence.
  Report what survived, the smallest reproducible break and untested conditions. Avoid live disruption or unbounded load.
---

# Try to break the winning run

Two saves finish successfully. There's one row in the database. The customer still receives two invitations. Which result decides the round?

Write down what has to survive before you add a single stressor. Then arrange the moment that threatens it, prove that moment actually happened and inspect the effects left behind. A well-timed pair of requests can teach more than a thousand requests that never overlap.

## When to use

- The user invokes `boss-fight` or asks for a focused attempt to break an implemented path under realistic adverse conditions.
- A success case already works, but retries, simultaneous edits, cancellation or recovery could violate an important guarantee.
- They want to know what survives a timeout, a boundary input or an interruption partway through an operation.
- They need a repeatable failing sequence for a suspected race that ordinary tests rarely hit.

## When to skip

Challenge a proposal on paper before testing a mechanism that doesn't exist yet. Use ordinary verification to establish basic behavior. Use a benchmark for throughput claims. Treat active production failures as incidents and keep fault injection away from live users.

**Start with** the implementation, an explicit property to protect, the environment and access available, and a way to restore the fixture. If the target or its downstream connections cannot be isolated, return the proposed rounds and expected observations only.

## Set the limits

Use synthetic inputs and a disposable target. Check where the worker sends notifications, where retries land and whether a reset could touch someone else's records. A local process can have real credentials or a shared queue. Route effects into controlled test doubles and name which behavior they simulate.

Set a maximum number of actors and attempts, a timeout, resource limits and a stop condition appropriate to the scenario. Plan how to release paused workers if a check fails. Stop immediately on unexpected external traffic, escaped writes or a growing backlog beyond the agreed limit.

## Procedure

### 1. Write the rule for winning

Name the starting state, operation, allowed outcomes, forbidden effects and observation point. “The system remains consistent” gives you no way to score. “Retrying the same invitation leaves one active invite and one queued email after the worker drains” does.

Choose the right identity. Two requests with identical payloads might be legitimate separate operations. State what marks a retry and what marks fresh intent. Where a product decision is missing, report the observed state without inventing the rule.

For concurrent edits, decide which outcomes the contract allows. A conflict response may be a perfectly good defense against lost updates. Two successful replies with one edit silently missing might be the real loss.

### 2. Establish a control and a reset

Use [verify](../verify/SKILL.md) to run the ordinary path with the same fixture and observation method. Inspect stored data through a fresh reader, count queued effects and check that the test recipient captures what it should. Record baseline counts so leftovers cannot masquerade as duplicates.

Prove you can restore the initial state using only resources owned by the test. A clean database with a pending worker from the last round is a dirty starting point. Drain or isolate work by run and account for delayed retries.

If the control fails, investigate the baseline before adding pressure. A normal failure gives no basis for blaming concurrency.

### 3. Choreograph the dangerous moment

Select one credible schedule or edge case. Identify a point you can observe and hold using the test runner, a controlled dependency or a barrier. Arrange the second action relative to that point.

| Threat | Arrange this order | Confirm it happened |
| --- | --- | --- |
| Lost reply | Commit, suppress acknowledgment, retry the same operation | First commit precedes retry |
| Stale editor | Both readers open version 4, one saves, then the other submits | Both saves carry version 4 |
| Interrupted batch | Apply one item, stop before saving progress, resume | Applied item is in the replay range |
| Expiry | Move a controlled clock from just before expiry to the boundary | The decision uses the intended clock |

Check the recorded order. A timer that sleeps for an arbitrary interval can miss the overlap. If the barrier prevents the system from ever making progress, release it and mark that round inconclusive.

### 4. Inspect the aftermath twice

Read the immediate result and the state after recovery. Count durable effects, pending work, duplicate notifications and later changes that could undo an apparent success. Compare each with the rule from the first round.

Distinguish the injected event from the observed effect. A simulated lost acknowledgment can reveal a real duplicate write in the isolated store. A stub that records two send attempts cannot establish two deliveries through a provider that may deduplicate.

If delayed work outlives the test ceiling, report the remaining uncertainty. Avoid declaring a pass because the retry had no time to run.

### 5. Reduce the break and reset

Once a violation appears, remove one condition at a time while preserving the relevant schedule. If two actors suffice, drop the other eight. If a lost reply alone reproduces the issue, remove the unrelated concurrent edit.

Replay the smallest failing sequence from a clean fixture and compare with a control that changes one event. If it does not repeat, preserve the observed failure and say which timing condition you cannot yet force reliably.

Release barriers, stop owned workers and clean up the isolated resources. Report any unresolved effects and their scope. Leave product repairs for the authorized next step.

## Common rationalizations

| Temptation | Better round |
| --- | --- |
| “Let's just add more load.” | Find the two events that must overlap and control their order. |
| “No exception means it survived.” | Count the records and downstream effects the user cares about. |
| “The retry was rejected, so we won.” | Check whether the original result remains recoverable under the contract. |
| “It passed twenty times.” | Show that one of those runs actually reached the dangerous state. |

## Red flags

- **The destination of a side effect is unknown.** Hold execution until isolation is established.
- **The control starts with another run's pending work.** Restore a known state and repeat.
- **The recorded schedule differs from the intended one.** Mark the round inconclusive and coordinate the critical events.
- **The score comes entirely from response codes.** Inspect the state and effects after recovery.
- **The stress test exceeds its ceiling.** Stop owned activity and account for outstanding work.

## Worked example

“Boss-fight our invite writer. Two people might click Save together, and a reply could get lost.”

Assume a retry reuses operation key K. The contract allows one active invitation and one queued email per key. The isolated fixture has a local store, a paused mail worker and a recording mailbox.

The normal round leaves one invite and one queue entry. Draining the worker produces one recorded message. Next, hold two submissions of K until both reach the writer. The trace shows the store serializes them. One row and one queue entry survive.

Now let the first operation commit, suppress the response and retry K. The writer finds the existing row and enqueues another email. A replay with one actor and no simultaneous save still produces two queue entries.

**Return the score**

> Round 1 passed. One ordinary save produced one invite and one queued email.
>
> Round 2 passed for the observed overlap. The store serialized both saves.
>
> Round 3 broke the email rule. Commit K, drop its reply, retry K. One invite survived, but two emails entered the queue. One actor was enough. The mailbox was simulated.

If the first write rolled back before the retry, the lost-reply round never happened. Report the missing commit observation and rerun with a barrier after commit if safe.

## Stop and hand off

**Finish with** a compact round-by-round verdict, the smallest replayable break, the matching control and any untested conditions. Give a repair effort the operation identity, exact order and failed observation. Where isolation was unavailable, label the output a test design with no executed rounds.

## Verification checklist

- [ ] The invariant distinguishes a retry from an independent action where relevant.
- [ ] The control, resource ceilings and isolation were established before stress.
- [ ] Recorded events show which adverse orders actually occurred.
- [ ] Immediate and recovered effects were checked through appropriate readers.
- [ ] The failure sequence is reproducible or its timing limits are stated.
- [ ] Simulated boundaries, untested combinations and cleanup status are clear.
