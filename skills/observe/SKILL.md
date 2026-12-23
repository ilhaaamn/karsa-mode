---
name: observe
description: >-
  Design and validate production telemetry when failures are hard to diagnose, an operator needs an actionable alert, or recovery cannot be confirmed.
  Connect a user-visible outcome to appropriate logs, metrics and traces. Define safe fields, useful dimensions, alert thresholds and missing-data behavior, then rehearse failure and recovery in isolation.
  Deliver diagnostic queries, response guidance and evidence that signals distinguish healthy, failing and unknown states. Use triage for an active incident.
---

# Start from an operator's decision

Make a live condition diagnosable. Incident command and controlled performance comparison have other owners.

**Start with** a user-visible failure, service boundary, existing telemetry, privacy constraints and response owner.

## Procedure

1. Ask what action a signal should change. Trace one successful and one failed request across boundaries. Identify where silence could masquerade as health.
2. Choose the smallest useful signal set. Use bounded labels for counts and latency, correlated redacted events for context and spans where attribution crosses services. Check sampling and volume.
3. Define the alert window, denominator, traffic floor, missing-data behavior, recovery threshold and first diagnostic query. Tie them to service goals and an action.
4. Replay synthetic success, failure and recovery in a safe environment. Inspect emitted fields and actual query results. Test alert logic without paging real responders.

## Decision points

- **Choose by question.** Use metrics to measure population impact, traces to attribute time across dependencies and redacted events for individual transitions. Avoid unbounded per-user metric labels.
- **Look for blind spots.** Compare arrivals and completions so work that never finishes stays visible. Test a broken emitter separately from a quiet service. Account for sampling and ingestion delay.
- **Make alerts reversible.** Identify the responder, first action and clear condition. Test both entry and exit thresholds in a safe rule evaluator before connecting a live notification.

## Worked example

A worker stops consuming jobs. Its error count remains zero. Compare the age of the oldest queued job with incoming and completed job counts. Rehearse a stopped worker, an empty queue and a missing telemetry stream. A useful diagnostic distinguishes all three and shows recovery as the backlog drains.

## Completion

**Finish with** the signal definitions or requested changes, a diagnostic query, expected operator action and observed transitions. Flag untested delivery or missing ownership before enabling notifications.
