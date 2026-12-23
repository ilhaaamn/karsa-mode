---
name: observe
description: >-
  Use when operators cannot diagnose production behavior, an alert is noisy or stuck jobs and recovery are invisible, such as success counters dropping to zero without errors.
  Design bounded metrics, redacted logs, traces or queries; verify healthy, failing, silent and recovered cases and the response each signal supports.
  Use triage for an active incident, benchmark for a comparative performance experiment or enforce for an executable engineering constraint.
---

# Start from an operator's decision

Make a live condition diagnosable. Incident command and controlled performance comparison have other owners.

**Start with** a user-visible failure, service boundary, existing telemetry, privacy constraints and response owner.

```mermaid
flowchart TD
    A["Define the operator decision"] --> B["Trace one operation"] --> C["Specify signals and query"] --> D["Set alert and recovery conditions"] --> E["Exercise the path and assess cost"]
```

## Procedure

1. **Choose an operator decision.** Describe the symptom, affected population and safe action a responder should take. Identify the service owner and the existing objective or threshold source.

2. **Trace one operation.** Follow acceptance, queueing, processing and the terminal effect. Mark where a request can disappear without an error. Compare a healthy case with the failure of interest.

3. **Specify signals.** Define event names, measurement units, emission points and label sets. Use bounded categories for metrics, approved correlation identifiers in redacted events and spans where cross-service timing matters. Estimate volume and sampling effects.

4. **Define the diagnostic query.** Record the numerator, denominator, filters, grouping and time window. Check that the population matches the affected users. Distinguish no traffic, missing data and a real zero.

5. **Set alert and recovery conditions.** Specify evaluation duration, minimum volume, missing-data treatment, clear threshold and owner. Tie an alert to a first diagnostic action and escalation condition. Keep unapproved delivery disabled.

6. **Exercise the full path.** In a controlled environment emit known successful and failed events, suppress the emitter separately, then restore normal traffic. Inspect stored fields, run the actual query and evaluate the alert transition without paging real responders.

7. **Review operational cost.** Check for private fields, unbounded labels, duplicate alerts and delays. Record which parts of collection, evaluation and delivery were demonstrated and which still require deployment.

## Decision points

- **Choose by question.** Use metrics to measure population impact, traces to attribute time across dependencies and redacted events for individual transitions. Avoid unbounded per-user metric labels.
- **Look for blind spots.** Compare arrivals and completions so work that never finishes stays visible. Test a broken emitter separately from a quiet service. Account for sampling and ingestion delay.
- **Make alerts reversible.** Identify the responder, first action and clear condition. Test both entry and exit thresholds in a safe rule evaluator before connecting a live notification.

## Red flags

- **No failures are emitted when the worker stalls.** Add an independent measure of arrivals, age or outstanding work.
- **Every user ID creates a new metric series.** Replace it with bounded dimensions and use approved tracing for individual requests.
- **A silent telemetry pipeline looks healthy.** Test missing-data handling separately from low traffic and report an unknown state.
- **An alert has no owner or response.** Keep delivery disabled until a concrete action and route exist.

## Worked example

A worker stops consuming jobs. Its error count remains zero. Compare the age of the oldest queued job with incoming and completed job counts. Rehearse a stopped worker, an empty queue and a missing telemetry stream. A useful diagnostic distinguishes all three and shows recovery as the backlog drains.

## Completion

**Finish with** the signal definitions or requested changes, a diagnostic query, expected operator action and observed transitions. Flag untested delivery or missing ownership before enabling notifications.

## Verification checklist

- [ ] Each signal answers a named operator question and has a defined emission point.
- [ ] Queries were evaluated against known data with the intended filters and window.
- [ ] Healthy, failed, absent-data and recovery conditions have distinct expected outcomes.
- [ ] Sensitive fields, sampling, cardinality and cost were reviewed.
- [ ] Alerts have an owner, first action and clearing condition.
- [ ] The report distinguishes observed transitions from untested delivery.
