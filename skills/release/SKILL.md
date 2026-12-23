---
name: release
description: >-
  Use for readiness assessment or authorized staged deployment of an identified artifact: rollout cohorts, smoke tests, abort thresholds, rollback and confirmation of live user-visible behavior.
  Tie the candidate to reviewed source, built artifact and deployed configuration; report readiness or actual deployment state, evidence and next checkpoint.
  Use pipeline for automation design, migrate for data or client compatibility transitions and git-workflow for commits. Readiness alone does not authorize deployment.
---

# Decide whether to expose the next group of users

A release decision is about a specific change reaching a specific population under specific conditions. A deployment can complete while the new behavior remains disabled, and a release can change user behavior without deploying a new binary. Keep the artifact, configuration and exposure separate.

A useful release report lets the next operator reconstruct what is serving, which users saw it, whether their work succeeded, and which response is still safe if something goes wrong.

## When to use

- “Are we ready to deploy?” Evaluate evidence for the actual candidate, name blockers and leave live actions pending.
- “Move this build to the next region if the canary is healthy.” Confirm what counts as healthy and which regions and actions are authorized.
- “We flipped the flag. Did it work?” Confirm that affected clients received the intended variant, then verify the real outcome.
- “Should we roll back?” Find the last state the recovery target can read and identify work already acknowledged under the new version.

## When to skip

Use `pipeline` when the job graph builds the wrong thing. Use `migrate` to establish that intermediate data representations are safe. If users are actively losing data or access, follow the response owner's incident process and use `triage` to prioritize containment. A routine readiness review must never delay urgent escalation.

**Start with** candidate identity, destination, approval scope, change risk, current baseline and recovery owner.

## Establish the operating mode

| Requested work | Permitted result within that request | Where to stop |
| --- | --- | --- |
| Assess readiness | Evaluate evidence and propose a staged plan | Before changing exposure |
| Observe a rollout | Read permitted deployment and health evidence | Before intervening unless authority is explicit |
| Execute a stage | Apply the specified action to the approved target | At the next decision point or any breached limit |
| Recover | Use the agreed containment or recovery action within its scope | After checking service health and outstanding damage |

If the scope is “first 5%,” success there establishes evidence to consider the next stage. It does not by itself expand the authorized scope. If the user already authorized a full rollout subject to named gates, follow those gates without requesting the same permission at each healthy step.

```mermaid
flowchart TD
    A["Check prerequisites, comparison and recovery"] --> B{"Ready and authorized?"}
    B -->|No| C["Report readiness or hold"]
    B -->|Yes| D["Run one authorized stage"]
    D --> E{"Healthy against baseline?"}
    E -->|No| F["Contain and verify recovery"]
    E -->|Yes| G{"More stages?"}
    G -->|Yes| B
    G -->|No| H["Close rollout with evidence"]
```

## Procedure

### 1. Identify the decision

Record whether the request is readiness only or includes deployment. Confirm the destination, candidate artifact, owner, release window, exposure scope and authorized recovery actions. Verify which version is currently serving.

Find the exact release unit. It might include schema compatibility, a configuration revision, a flag assignment rule and two executables. Read the running values from the target where possible. Record the last healthy combination as a recovery reference.

If the version at the target differs from the expected baseline, determine whether another rollout is active. Two overlapping changes make both attribution and rollback unreliable.

### 2. Verify prerequisites

Match the candidate to review and build results. Confirm configuration, feature flags, dependency health, migration compatibility and known exceptions. Hold if a required gate refers to a different artifact.

Compare the artifact that was tested with the one the deployment tool proposes to use. Resolve mutable references and inspect where flags are evaluated. A server-side default can differ from a client override.

List open exceptions with the observed failure, affected cohort, mitigation and responsible decision-maker. An explicit exception for one known limitation cannot waive an unrelated failing gate.

### 3. Capture the comparison

Measure current successful completions, errors, latency and a business invariant in a relevant cohort. Define the rollout stages, observation windows, minimum meaningful traffic and thresholds to advance, hold or recover before exposure.

Choose signals with a denominator tied to the change. A new payment path serving 1% of orders can fail completely while service-level averages change little. Compare eligible attempts and completions with a contemporaneous control where possible. Include a measure of silent or missing work.

Construct the rule before seeing the result.

```text
Cohort            Eligible users and how their variant is identified
Decision window   Start after confirmed exposure, include measurement lag
Minimum evidence  Required observations of the actual changed path
Advance           Expected success, latency and invariant checks hold
Hold              Low traffic, stale data or conflicting observations
Recover           Named breach, permitted response, decision owner
```

Use local objectives and agreed risk limits. A fixed number of minutes or requests borrowed from another service carries no assurance here.

### 4. Confirm recovery

Identify the prior deployable artifact, flag or traffic control and the person responsible. Check whether old code can read newly written data. Select forward repair if reverting would strand state. Define how to verify recovery.

Rehearse a failure during a transition. A job created by the new service may remain in the queue after an older worker returns. Check whether the older consumer can interpret that job and whether replay would repeat a side effect.

Describe the order of recovery actions. For example, disabling creation of the new job type may be safe while existing jobs must drain on compatible workers. If the only available recovery discards acknowledged writes, stop and obtain a safer plan.

### 5. Decide readiness

State go or hold with evidence for each prerequisite. For assessment-only work finish with the proposed deployment and recovery checks clearly marked pending. A go decision alone does not authorize deployment.

A recommendation should name its boundary. “Ready for a staff-only trial with the new write format disabled” is specific enough to act on. “Ready to release” leaves a later operator to guess what the evidence covers.

Treat an unavailable decisive check as a hold for the affected stage. Continue independent checks and state what evidence would resolve the hold.

### 6. Run the authorized stage

Reconfirm destination, start with the smallest useful exposure and record time and running build. Exercise the changed path using a safe identifiable transaction. Inspect its final effect, then compare the affected cohort with the baseline.

Verify the change reached the intended target rather than relying on an accepted deployment request. If caches or multiple instances are involved, inspect enough routing evidence to distinguish mixed versions from a complete rollout.

A smoke action should exercise the changed behavior and have a safe cleanup path. Prefer a designated test tenant. If an action would make a real purchase, send a customer message or create personal data, use approved synthetic facilities or leave that effect untested.

### 7. Advance or contain

Wait for the defined window and meaningful samples. Expand only on healthy attributable observations. On a breach stop expansion, execute the authorized recovery action or escalate, then repeat the same transaction and health comparisons.

A hard integrity breach can require immediate containment even while the measurement window is young. A slow-moving metric may instead require holding exposure while data arrives. Report which condition applied.

Use fresh identifiers when repeating a smoke action with side effects. A prior timeout might have followed a committed write. Check the original outcome first. Verify the recovery target is serving and that the affected population can complete the task again.

### 8. Close the rollout

Report the exact version and exposure, observed outcomes, recovery state, deferred cohorts and next check. Account for temporary flags, smoke data and uncompleted rollout steps.

Differentiate deployment complete, feature exposed and service healthy. Record timestamps with a zone, links to evidence that authorized readers can use and the person or role responsible for any follow-up. Never copy secrets or customer payloads into the report.

## Common rationalizations

| Temptation | Question that changes the decision |
| --- | --- |
| “The deployment says 100%.” | Which fraction of eligible users have exercised the new behavior? |
| “We can always revert.” | Can the previous version consume the last message this version produced? |
| “There are no complaints.” | Is the affected population active, and how long would a complaint take to arrive? |
| “A bigger cohort will give us data.” | Is expanding without evidence allowed by the agreed risk limit? Can a safer synthetic case remove the uncertainty? |

## Red flags

- **Running version differs from the approved build.** Stop expansion and resolve the deployment identity before interpreting metrics.
- **Aggregate health is green but the feature has no traffic.** Hold the cohort and obtain representative observations or a safe smoke test.
- **The rollback plan assumes data compatibility.** Demonstrate it with recent writes before selecting rollback.
- **An action timed out after submission.** Read deployment status and running versions before issuing another mutation.
- **Both cohorts degrade simultaneously.** Investigate the shared dependency and hold exposure. Do not assume the candidate is either the cause or safe.
- **A smoke action times out after a possible write.** Look up the operation before retrying or undoing it.

## Worked example

A team introduces immediate PDF receipt generation. The candidate is authorized for a staff tenant and a small external cohort only. The local rule requires twenty completed eligible purchases over at least fifteen minutes, a receipt for each, no duplicate deliveries and no sustained queue growth. These figures are illustrative project decisions.

**At 09:00 UTC** the deployment reports completion. All instances serve build R22. The flag is on for staff only. Staff accounts simulate payment through a route that bypasses the PDF worker. Forty successful staff checkouts show the UI works. They supply zero qualifying receipt observations.

**At 09:05** an approved synthetic purchase reaches the actual worker. The job completes and the receipt opens. The team proceeds to the already authorized external cohort after confirming the staff-stage exit conditions.

**At 09:20** the dashboard shows 24 completed purchases, 24 delivered receipts and no errors. A comparison by purchase ID reveals that one order has two receipts and another has none. The apparent pass violates two conditions. Hold further exposure immediately.

**Recovery decision.** The old worker cannot read R22's queued payload. The agreed response permits disabling creation of new PDF jobs while retaining compatible workers for the existing queue. Preserve delivery IDs before reconciling outstanding work. Do not automatically send a replacement for an order whose delivery status is unknown.

**Example update**

> Expansion stopped at the first external cohort. Build R22 is serving, and new PDF job creation was disabled at 09:22 UTC. Of 24 eligible purchases, 22 received exactly one receipt, one received two and one received none. Aggregate counts hid the mismatch.
>
> Compatible workers remain in place to drain existing jobs. The receipts owner is reconciling the two exceptions. Recovery is pending until new purchases complete through the fallback and outstanding deliveries are accounted for. No wider rollout was attempted.

## Stop and hand off

**Finish with** a go, hold or recovery decision with version, scope, observations and next checkpoint. For readiness-only work, explicitly leave deployment pending. Escalate when recovery is unsafe or the live target cannot be confirmed.

Close only the decision reached. If a live failure needs coordination, pass the exact cohort, last healthy state, interventions and unresolved effects to `triage`. If the next stage is merely waiting for evidence, leave its evaluation time and threshold with `handoff`.

## Verification checklist

- [ ] The exact candidate, destination, current version and authority are known.
- [ ] Gate evidence and recovery compatibility apply to this artifact and configuration.
- [ ] Baseline, minimum traffic, observation window and abort thresholds were defined before exposure.
- [ ] For each deployed stage the correct version and real user-visible effect were observed.
- [ ] A recovery action, if taken, was followed by an independent health check.
- [ ] Pending exposure, missing evidence and the next decision are explicit.
- [ ] The observed cohort actually exercised the changed path, with denominators and time windows recorded.
- [ ] Outstanding work created by the new version has a safe consumer during recovery.
