---
name: benchmark
description: Measure a performance change or locate a bottleneck when a reproducible baseline and comparable workload are needed.
---

# Compare like with like

Measure cost and uncertainty. Leave permanent operational monitoring and tuning changes to separate work.

**Start with** the user-visible metric, workload distribution, baseline and candidate revisions, and a meaningful improvement threshold.

1. Choose units, input sizes, concurrency and an observation window. Fix build mode, runtime, hardware and data. State whether startup, warm-up or caches belong in the measurement.
2. Check output equivalence first. Run repeated baseline trials and record variation. Profile a representative slow case to localize cost, keeping profiling overhead out of timed comparisons.
3. Alternate baseline and candidate under the same conditions. Reset state between trials where needed. Record sample counts, raw values or a summary with spread, and resource trade-offs.
4. Compare absolute and relative changes to noise and the target. Recheck outliers and avoid extrapolating beyond the measured load.

**Finish with** a rerunnable recipe, observations, likely bottleneck and whether the improvement is distinguishable. Call the result inconclusive if environment drift or variance can explain it. Keep load tests off shared systems without authorization.
