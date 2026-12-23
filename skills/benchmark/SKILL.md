---
name: benchmark
description: >-
  Measure latency, throughput, memory or resource consumption when a performance claim needs evidence or a bottleneck is unclear. Use before and after an optimization, to investigate a slowdown or compare candidate implementations.
  Control workload, environment and warm-up, validate equivalent results and repeat comparable trials to quantify variability.
  Return reproducible measurements, a bottleneck hypothesis and a decision tied to the target. Use observe for ongoing service health.
---

# Compare like with like

Measure cost and uncertainty. Leave permanent operational monitoring and tuning changes to separate work.

**Start with** the user-visible metric, workload distribution, baseline and candidate revisions, and a meaningful improvement threshold.

## Procedure

1. Choose units, input sizes, concurrency and an observation window. Fix build mode, runtime, hardware and data. State whether startup, warm-up or caches belong in the measurement.
2. Check output equivalence first. Run repeated baseline trials and record variation. Profile a representative slow case to localize cost, keeping profiling overhead out of timed comparisons.
3. Alternate baseline and candidate under the same conditions. Reset state between trials where needed. Record sample counts, raw values or a summary with spread, and resource trade-offs.
4. Compare absolute and relative changes to noise and the target. Recheck outliers and avoid extrapolating beyond the measured load.

## Decision points

- **Pick a denominator.** Define exactly when timing starts and ends, how work is counted and what happens to failures. Faster successful requests can hide a higher rejection rate.
- **Report variation honestly.** Preserve trial counts, distribution and relevant environmental changes. Avoid tail claims with too few samples and distinguish steady-state results from cold starts.
- **Localize before prescribing.** Separate queue time, work time and downstream waits. Change one suspected cost at a time. Note trade-offs in memory, throughput and correctness.

## Worked example

A revised importer processes 10,000 rows in 8 seconds against a baseline of 10. That suggests 20% less elapsed time. Before claiming a win, compare stored and rejected counts, repeat on matched data, and include peak memory. If the new importer skipped validation or the runs usually vary by three seconds, the comparison cannot establish the intended improvement.

## Completion

**Finish with** a rerunnable recipe, observations, likely bottleneck and whether the improvement is distinguishable. Call the result inconclusive if environment drift or variance can explain it. Keep load tests off shared systems without authorization.
