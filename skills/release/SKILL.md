---
name: release
description: Evaluate deployment readiness and manage an authorized rollout when a candidate needs live smoke tests and rollback criteria.
---

# Prove the right build is serving

Own go or hold decisions and rollout evidence. Build automation and data conversions have separate scopes.

**Start with** candidate identity, destination, approval scope, change risk, current baseline and recovery owner.

1. Match the candidate to reviewed changes and gate results. Check configuration, dependency availability, migration compatibility and the last usable recovery target.
2. Define exposure steps, observation windows, success and abort thresholds, decision owner and a safe smoke transaction. Verify rollback or forward recovery can preserve newly written state.
3. With deployment authority, confirm the target again and expose the smallest useful cohort. Check running version and user-visible behavior, then compare errors, latency and business signals with the baseline.
4. Expand only on attributable healthy evidence. On a breach halt expansion, follow the authorized recovery plan and repeat health checks. Treat missing telemetry as unknown.

**Finish with** a go, hold or recovery decision with version, scope, observations and next checkpoint. For readiness-only work, explicitly leave deployment pending. Escalate when recovery is unsafe or the live target cannot be confirmed.
