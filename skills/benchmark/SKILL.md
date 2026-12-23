---
name: benchmark
description: >-
  Measure latency, throughput, memory or resource consumption when a performance claim needs evidence or a bottleneck is unclear. Use before and after an optimization, to investigate a slowdown or compare candidate implementations.
  Define the measurement boundary and target first. Match input, output correctness, concurrency and cache state, alternate baseline and candidate trials, and compare distributions, failures and resource cost before attributing a change to the implementation.
  Return reproducible measurements, a bottleneck hypothesis and a decision tied to the target. Use observe for ongoing service health.
---

# Compare like with like

Measure cost and uncertainty. Leave permanent operational monitoring and tuning changes to separate work.

**Start with** the user-visible metric, workload distribution, baseline and candidate revisions, and a meaningful improvement threshold.

## Procedure

1. **Define the decision.** Choose a metric, units, workload, success threshold and acceptable trade-offs. Specify the measurement start and end. State whether startup, retries and downstream waiting count.

2. **Record the environment.** Pin revisions, build modes, hardware or resource limits, dependencies, input distribution, concurrency and cache policy. Select an isolated target and safe load ceiling. Keep setup outside the timed region unless part of the claim.

3. **Validate correctness first.** Run both versions on identical fixtures. Compare returned data, errors, completed work and state. Resolve mismatches or treat the versions as different workloads.

4. **Measure baseline variability.** Collect repeated baseline samples after the chosen warm-up policy. Record individual results, counts and failures. If the spread obscures the target improvement, investigate background load or unstable inputs before interpreting a change.

5. **Locate candidate costs.** Profile a representative slow case separately. Compare work, waiting, allocation and downstream calls. Predict the metric that should change if the suspected cost is removed.

6. **Run matched trials.** Alternate the order of baseline and candidate runs. Reset state consistently. Keep raw observations including outliers with reasons for any excluded runs. Stop on unsafe load or environmental drift.

7. **Interpret the difference.** Show absolute change, relative change when the baseline is nonzero, sample count and spread. Compare against the target and baseline noise. Include resource and error-rate changes. Repeat independently when the decision is close.

## Decision points

- **Pick a denominator.** Define exactly when timing starts and ends, how work is counted and what happens to failures. Faster successful requests can hide a higher rejection rate.
- **Report variation honestly.** Preserve trial counts, distribution and relevant environmental changes. Avoid tail claims with too few samples and distinguish steady-state results from cold starts.
- **Localize before prescribing.** Separate queue time, work time and downstream waits. Change one suspected cost at a time. Note trade-offs in memory, throughput and correctness.

## Red flags

- **Candidate finishes faster by doing less work.** Reconcile processed, rejected and persisted counts before comparing time.
- **One build is warm and the other cold.** Reset both consistently and report cold and warm measurements separately.
- **A timing improvement disappears when profiling is disabled.** Repeat without instrumentation and limit conclusions to uninstrumented runs.
- **Too few samples support a tail claim.** Collect sufficient representative cases or report the narrower observation.

## Worked example

A revised importer processes 10,000 rows in 8 seconds against a baseline of 10. That suggests 20% less elapsed time. Before claiming a win, compare stored and rejected counts, repeat on matched data, and include peak memory. If the new importer skipped validation or the runs usually vary by three seconds, the comparison cannot establish the intended improvement.

## Completion

**Finish with** a rerunnable recipe, observations, likely bottleneck and whether the improvement is distinguishable. Call the result inconclusive if environment drift or variance can explain it. Keep load tests off shared systems without authorization.

## Verification checklist

- [ ] The result specifies metric, workload, units, versions and success threshold.
- [ ] Both versions performed equivalent work under comparable conditions.
- [ ] Trial counts, failures, variation and material exclusions are visible.
- [ ] The reported change is evaluated against measurement noise and resource trade-offs.
- [ ] Attribution is supported by evidence or explicitly described as a hypothesis.
- [ ] The setup and run sequence can be repeated safely.
