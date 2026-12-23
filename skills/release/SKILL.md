---
name: release
description: >-
  Decide whether an identified build is ready to deploy and supervise an authorized rollout. Use for launch readiness, staged exposure, smoke testing, rollback decisions or post-deployment confirmation.
  Tie the candidate to reviewed artifacts and deployed configuration, set traffic and recovery thresholds before exposure, and check the running version and user-visible result in the affected cohort. Hold expansion when signals are absent or recovery could lose data.
  Return the deployment state, observations and next checkpoint. A readiness assessment alone leaves production unchanged.
---

# Prove the right build is serving

Own go or hold decisions and rollout evidence. Build automation and data conversions have separate scopes.

**Start with** candidate identity, destination, approval scope, change risk, current baseline and recovery owner.

## Procedure

1. **Identify the decision.** Record whether the request is readiness only or includes deployment. Confirm the destination, candidate artifact, owner, release window, exposure scope and authorized recovery actions. Verify which version is currently serving.

2. **Verify prerequisites.** Match the candidate to review and build results. Confirm configuration, feature flags, dependency health, migration compatibility and known exceptions. Hold if a required gate refers to a different artifact.

3. **Capture the comparison.** Measure current successful completions, errors, latency and a business invariant in a relevant cohort. Define the rollout stages, observation windows, minimum meaningful traffic and thresholds to advance, hold or recover before exposure.

4. **Confirm recovery.** Identify the prior deployable artifact, flag or traffic control and the person responsible. Check whether old code can read newly written data. Select forward repair if reverting would strand state. Define how to verify recovery.

5. **Decide readiness.** State go or hold with evidence for each prerequisite. For assessment-only work finish with the proposed deployment and recovery checks clearly marked pending. A go decision alone does not authorize deployment.

6. **Run the authorized stage.** Reconfirm destination, start with the smallest useful exposure and record time and running build. Exercise the changed path using a safe identifiable transaction. Inspect its final effect, then compare the affected cohort with the baseline.

7. **Advance or contain.** Wait for the defined window and meaningful samples. Expand only on healthy attributable observations. On a breach stop expansion, execute the authorized recovery action or escalate, then repeat the same transaction and health comparisons.

8. **Close the rollout.** Report the exact version and exposure, observed outcomes, recovery state, deferred cohorts and next check. Account for temporary flags, smoke data and uncompleted rollout steps.

## Decision points

- **Bind evidence to a version.** Compare the artifact, running build identifier, active configuration and feature flags. A green pipeline for another revision cannot support this candidate.
- **Choose meaningful exposure.** Include traffic that exercises the changed behavior. At low volume, allow an appropriate observation window or use approved synthetic checks. Missing measurements require a hold.
- **Plan for state changes.** Before reverting an executable, verify it can read new records. Identify the alternative recovery action when rolling back software would compound the incident.

## Red flags

- **Running version differs from the approved build.** Stop expansion and resolve the deployment identity before interpreting metrics.
- **Aggregate health is green but the feature has no traffic.** Hold the cohort and obtain representative observations or a safe smoke test.
- **The rollback plan assumes data compatibility.** Demonstrate it with recent writes before selecting rollback.
- **An action timed out after submission.** Read deployment status and running versions before issuing another mutation.

## Worked example

A new checkout build reaches a small cohort. Overall errors stay flat, but the cohort contains no customers using the changed payment method. Keep exposure steady until a permitted smoke transaction or representative traffic exercises it. Record the running version, transaction result and cohort-level error rate before expanding.

## Completion

**Finish with** a go, hold or recovery decision with version, scope, observations and next checkpoint. For readiness-only work, explicitly leave deployment pending. Escalate when recovery is unsafe or the live target cannot be confirmed.

## Verification checklist

- [ ] The exact candidate, destination, current version and authority are known.
- [ ] Gate evidence and recovery compatibility apply to this artifact and configuration.
- [ ] Baseline, minimum traffic, observation window and abort thresholds were defined before exposure.
- [ ] For each deployed stage the correct version and real user-visible effect were observed.
- [ ] A recovery action, if taken, was followed by an independent health check.
- [ ] Pending exposure, missing evidence and the next decision are explicit.
