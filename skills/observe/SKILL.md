---
name: observe
description: Design or verify logs, metrics, traces and alerts when an operator needs to distinguish runtime failures and recovery.
---

# Start from an operator's decision

Make a live condition diagnosable. Incident command and controlled performance comparison have other owners.

**Start with** a user-visible failure, service boundary, existing telemetry, privacy constraints and response owner.

1. Ask what action a signal should change. Trace one successful and one failed request across boundaries. Identify where silence could masquerade as health.
2. Choose the smallest useful signal set. Use bounded labels for counts and latency, correlated redacted events for context and spans where attribution crosses services. Check sampling and volume.
3. Define the alert window, denominator, traffic floor, missing-data behavior, recovery threshold and first diagnostic query. Tie them to service goals and an action.
4. Replay synthetic success, failure and recovery in a safe environment. Inspect emitted fields and actual query results. Test alert logic without paging real responders.

**Finish with** the signal definitions or requested changes, a diagnostic query, expected operator action and observed transitions. Flag untested delivery or missing ownership before enabling notifications.
