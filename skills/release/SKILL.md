---
name: release
description: >-
  Decide whether an identified build is ready to deploy and supervise an authorized rollout. Use for launch readiness, staged exposure, smoke testing, rollback decisions or post-deployment confirmation.
  Check the candidate against its evidence and recovery plan, define measurable go and stop criteria, and compare actual user-visible behavior and telemetry across cohorts.
  Return the deployment state, observations and next checkpoint. A readiness assessment alone leaves production unchanged.
---

# Prove the right build is serving

Own go or hold decisions and rollout evidence. Build automation and data conversions have separate scopes.

**Start with** candidate identity, destination, approval scope, change risk, current baseline and recovery owner.

## Procedure

1. Match the candidate to reviewed changes and gate results. Check configuration, dependency availability, migration compatibility and the last usable recovery target.
2. Define exposure steps, observation windows, success and abort thresholds, decision owner and a safe smoke transaction. Verify rollback or forward recovery can preserve newly written state.
3. With deployment authority, confirm the target again and expose the smallest useful cohort. Check running version and user-visible behavior, then compare errors, latency and business signals with the baseline.
4. Expand only on attributable healthy evidence. On a breach halt expansion, follow the authorized recovery plan and repeat health checks. Treat missing telemetry as unknown.

## Decision points

- **Bind evidence to a version.** Compare the artifact, running build identifier, active configuration and feature flags. A green pipeline for another revision cannot support this candidate.
- **Choose meaningful exposure.** Include traffic that exercises the changed behavior. At low volume, allow an appropriate observation window or use approved synthetic checks. Missing measurements require a hold.
- **Plan for state changes.** Before reverting an executable, verify it can read new records. Identify the alternative recovery action when rolling back software would compound the incident.

## Worked example

A new checkout build reaches a small cohort. Overall errors stay flat, but the cohort contains no customers using the changed payment method. Keep exposure steady until a permitted smoke transaction or representative traffic exercises it. Record the running version, transaction result and cohort-level error rate before expanding.

## Completion

**Finish with** a go, hold or recovery decision with version, scope, observations and next checkpoint. For readiness-only work, explicitly leave deployment pending. Escalate when recovery is unsafe or the live target cannot be confirmed.
