---
name: triage
description: >-
  Use when a new bug report or active service incident needs severity, affected scope, data risk and immediate response determination, such as increasing checkout errors or stuck production jobs.
  Compare affected and healthy cohorts, establish confirmed impact, choose a safe authorized next action and monitor actual recovery; return an incident update or actionable defect referral.
  Use debug for detailed root-cause work once the failure is contained; use observe to improve future signals.
---

# Decide what needs attention now

A support thread has fifteen comments, a dashboard shows zero errors and a customer says checkout is still impossible. Those are three observations with different populations and clocks. Counting comments inflates impact. Trusting the empty chart can hide it. Find the affected action, measure the consequence and decide what can safely happen next.

Triage can end with an actionable bug report, a containment decision or an incident that remains open. An exact explanation for the failure can come later. Preserving evidence must never prevent urgent action by an authorized responder.

## When to use

- “Is this urgent, and who needs to respond?” Determine what users lose, whether the harm is spreading and which local escalation rule applies.
- “The alerts cleared. Can we close?” Verify that traffic, successful outcomes and previously stranded work have recovered.
- “Five customers reported missing exports.” Distinguish duplicate reports, delayed work, visibility issues and confirmed loss before deciding the response.
- “A rollback is proposed. Is it safe?” Compare mitigation options against continuing impact and the state that has already changed.

## When to skip

Use `debug` when a contained, assigned defect already has a clear impact and the request is to isolate its cause. Use `observe` to design durable telemetry after the immediate incident. Use `release` to monitor an ordinary planned deployment until the situation requires coordinated response.

If the task only asks for a status summary, preserve the last supported status. Do not silently take over an incident or send a message to a broader audience.

**Start with** the report, time window, affected service, recent changes, service objectives and available responders.

## Choose the response lane

| Evidence | Immediate result to seek |
| --- | --- |
| Active loss, exposure or irreversible effects | Prompt authorized escalation and a safe containment decision |
| Live degradation with a reliable workaround | Measure who can use the workaround, establish ownership and reassess |
| Isolated reproducible defect with bounded impact | Prioritized referral with reproduction, expectation and workaround |
| Incomplete report with plausible high impact | Obtain the quickest independent signal and set a near-term reassessment |

Use the local severity scale when one exists. If it has not been supplied, state the urgency and rationale without inventing an organization's severity label. A credible threat to data integrity can outweigh a small affected population.

```mermaid
flowchart TD
    A["Open timeline and measure impact"] --> B["Classify and assign ownership"] --> C["Preserve evidence"] --> D["Choose authorized containment"] --> E["Confirm recovery and report within scope"]
```

## Procedure

### 1. Open a timeline

Record report time and zone, last known healthy time, first observed symptom, affected operation and evidence source. Identify ongoing harm, potential data loss or active exposure and escalate immediately through the authorized process when required.

Separate when a customer first noticed the problem from when the underlying event occurred. Preserve both when the original timestamp is ambiguous. Normalize comparisons to one timezone and identify whether a timestamp marks creation, ingestion or display.

An opening record can be very small.

```text
10:02 UTC  Last verified successful download for affected plan
10:07 UTC  First confirmed failing request, endpoint still returns success
10:15 UTC  Support report received, original start time unknown
10:18 UTC  Missing-file reports continue, deletion unconfirmed
```

In a live response, update the record as facts arrive. Leave the gap between known health and known failure visible.

### 2. Measure impact

Count distinct affected users or operations against total eligible activity. Compare a healthy region, version or earlier window. Separate retries from unique failures. State who may be invisible to the available telemetry.

Start from an event upstream of the suspected break. If the API receives no requests, check whether people reached the form or pressed Submit. Use a downstream observation to confirm completion. For asynchronous work, compare cohorts by arrival time and allow for normal processing delay.

If 40 unique orders failed out of 200 submitted and each generated three retries, report the affected 40 orders and 200 eligible submissions. Keep the retry count as evidence of load amplification. Avoid applying the resulting fraction to customers who never reached submission.

When a denominator is missing, state a lower bound, such as “at least eight distinct accounts in the reports.” Identify the next source that could bound the unseen population.

### 3. Classify and assign

Apply local severity criteria with a rationale. Name the response owner, update cadence and next reassessment. If impact is contained, capture reproduction steps, expected and actual outcomes, workaround and priority for a bug referral.

For a referral, provide a reproducible path on synthetic inputs and separate the immediate workaround from the fix. If a workaround requires privileges the affected user does not have, label that limitation. Consider frequency, business deadlines, loss of access, possible corruption and whether a reliable fallback exists.

For a live incident, identify the role responsible for actions and who can authorize a higher-risk response. If no owner is reachable, use the agreed escalation path when authorized. Otherwise surface the need directly to the user.

### 4. Preserve distinguishing evidence

Retain sanitized timestamps, revision and aggregate signals before mitigation where safe. Separate observed facts from likely causes. Compare recent changes against unaffected users before attributing blame.

Capture enough evidence to distinguish two plausible explanations. For a queue delay, compare oldest pending age, new arrivals, worker completions and rejects. For a display issue, inspect the authoritative record independently using approved read-only means.

If a deployment occurred just before the spike, check one population that received it and one that did not. An unaffected population using the same build may reveal a configuration, geography or data dependency. Keep the hypothesis labeled until a controlled observation separates it.

### 5. Choose containment

Compare reversible measures by time to relief, affected scope, side effects and reversal plan. Confirm ownership and authority before acting. Record exactly what changed and when. Avoid replaying operations whose outcome is uncertain.

Assess the consequences of doing nothing for the next interval as well as the intervention. Disabling writes can contain corruption but may block legitimate purchases. Re-enabling an older version may make newer records unreadable. Pausing a consumer may preserve work while a queue approaches its retention limit.

For each candidate give an expected signal, how soon it should appear and the condition for stopping or reversing the action. A mitigation with no observable success condition leaves the responder guessing during the next update.

### 6. Check recovery

Compare new attempts, successful completions, latency, outstanding work and integrity signals against the healthy baseline. Verify previously affected users can proceed. Account for delayed or duplicated effects separately.

Separate new work from previously stranded work. A healthy path for new traffic can coexist with a dangerous backlog. Track the disposition of pending items by stable identifiers before approving any replay. Where status is unknown, establish whether the external side effect occurred.

Wait for a window that covers the relevant processing delay and meaningful user activity. When evidence is delayed or unavailable, give a scheduled evaluation condition and leave recovery unconfirmed.

### 7. Publish the assessment within scope

Prepare the status, impact, mitigation, confidence, open risks and next update. Require sustained evidence before closure. Route deeper diagnosis and follow-up prevention to named owners when known.

Use plain language about the affected operation. State what is known, what action has been taken, what users can do safely and when an update is due. Avoid exposing sensitive identifiers, assigning blame or promising a recovery time without support.

When only a draft is requested, return it in the conversation. Distinguish a proposed action, a requested action, an acknowledged action and one whose effect has actually been observed.

## Common rationalizations

| Temptation | Evidence needed |
| --- | --- |
| “Only one customer complained.” | How many people could have noticed or reported this class of failure? |
| “Rollback worked last time.” | Can the previous version consume today's messages and records? |
| “The vendor says they recovered.” | Can a previously affected user complete the operation through our integration? |
| “The backlog is shrinking.” | Is work being successfully delivered, discarded, expired or diverted? |
| “Support needs a cause now.” | Give the confirmed symptom, scope and response plan. Keep candidate causes separate. |

## Red flags

- **Errors vanished along with all requests.** Check traffic at upstream boundaries and successful completions. Keep status unknown or impaired until meaningful activity returns.
- **A deployment occurred near the first failure.** Treat timing as a lead. Compare cohort exposure and other changes before assigning cause.
- **A proposed replay may duplicate charges or writes.** Check authoritative outcomes and duplicate protection before any retry.
- **There is no owner for ongoing harm.** Escalate through the agreed response path and record the unresolved ownership.
- **Backlog drops as retention expires.** Inspect completed, expired and rejected counts before declaring progress.
- **The workaround requires repeated submission.** Identify the last committed effect and the protection against duplicates first.
- **The proposed closure covers only new traffic.** Reconcile the original affected population or assign explicit recovery work with an owner.

## Worked example

Imagine scheduled payroll files are expected to appear within five minutes. Operations sees an empty queue and reports that the issue has resolved. Two customers still see no file. The system keeps separate records of accepted jobs and uploaded files.

**Establish scope.** At 14:15 UTC, examine the 120 jobs accepted from 14:00 through 14:09. All are old enough for their delivery deadline to have passed. There are 90 distinct files in storage. A dashboard shows 120 jobs removed from the queue.

**Find the misleading signal.** A new worker deployment finished at 14:02. It is tempting to revert it. Compare the old and new workers. Both removed jobs without corresponding files. A separate rejected-job store holds 30 entries for a single destination. Removal from the main queue included both delivery and rejection.

**Contain the risk.** The affected customers face a deadline. Escalate through the configured operational route. The owner can direct new work to a healthy destination after verifying the destination is approved for those customers. Before replay, compare the rejected identifiers with the destination's receipt records. A timeout after upload could otherwise create a duplicate payroll file.

**Change the decision when evidence changes.** Five of the 30 rejected IDs have valid receipts but no local confirmation. Reconcile those five first. The remaining 25 have no receipt. That absence alone may reflect delayed receipt reporting. Confirm the destination's authoritative status and its duplicate handling before any authorized replay.

**Example operator update**

> 14:22 UTC. Thirty of 120 payroll jobs due in the affected window had no local delivery confirmation. The receiving system confirms five of those files arrived. The other 25 remain under investigation. Both worker versions were affected, and we have no confirmed cause.
>
> The delivery owner is checking the outstanding IDs. Please avoid resubmitting payroll files while we reconcile them. We'll reassess at 14:35 UTC or sooner if new jobs begin failing.

Close only when normal new deliveries are observed and every affected file has a verified disposition or the incident owner has explicitly transferred remaining work under the local policy.

## Stop and hand off

**Finish with** a timestamped assessment, priority rationale, mitigation status, owner and next update or debugging step. Escalate ongoing loss, widening impact or missing response authority promptly. Require sustained recovery evidence before closure.

For a contained defect, give `debug` the earliest confirmed divergence, affected version, healthy comparison and a way to reproduce without side effects. For a live response passing between operators, use `handoff` to preserve the current authority, last action, outstanding records and next decision. Ask `observe` to close a monitoring gap only after naming the wrong inference the signal allowed.

If the project has no established format, use the [incident report template](references/incident.md).

## Verification checklist

- [ ] The timeline distinguishes report, onset, intervention and observation times.
- [ ] Impact has a population, denominator, time window and explicit blind spots.
- [ ] Severity and immediate priority follow observed consequences.
- [ ] For active incidents, mitigations have authority, an owner and measurable results or a clear pending status.
- [ ] Recovery claims include successful completions and prior backlog or integrity checks.
- [ ] The next update or bug referral includes the evidence needed to continue.
- [ ] The assessment distinguishes user harm from alert volume, duplicate reports and retries.
- [ ] Proposed, requested and observed interventions are labeled separately.
- [ ] Communication went only to the intended audience within the granted authority.
