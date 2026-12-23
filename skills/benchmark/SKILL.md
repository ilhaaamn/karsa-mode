---
name: benchmark
description: >-
  Use when a performance claim or bottleneck needs measurement: tail latency, throughput, memory, resource cost or an optimization versus a baseline under comparable load.
  Define the target and measurement boundary, verify equivalent outputs, match workload and conditions, record variance and report reproducible distributions and costs.
  Use observe for ongoing operational health, prototype for uncertain feasibility or verify for correctness rather than performance.
---

# Compare like with like

An importer that finishes two seconds earlier might be faster, or it might have skipped every invalid row without reporting it. A query with a lower median might keep more customers waiting at the tail. Decide what work counts and which improvement would change a decision before looking at timings.

**Start with** the user-visible cost, workload distribution, candidate and comparison versions, safe test environment and a meaningful threshold. If only a slowdown is reported, establish a reproducible baseline before proposing an optimization.

## When to use

- “Does the query rewrite improve tail latency under the same load?” Compare the same request population at a matched arrival pattern and inspect timeouts.
- “Find out why imports slowed down.” Separate setup, processing, storage and waiting time before recommending a change.
- “Which implementation fits our memory limit?” Measure comparable peak usage while both perform the complete operation.

## When to skip

Use `observe` for an ongoing service signal or alert. Use `triage` when users are currently affected and a recovery decision comes first. A correctness discrepancy belongs with `debug` before relative speed becomes meaningful.

A measurement request covers experiments within approved environments. Keep load away from shared services without authorization. An isolated microbenchmark can answer a narrower question when the full environment is unavailable. State the missing costs explicitly and avoid extrapolating to live capacity.

```mermaid
flowchart TD
    A["Define interval and workload"] --> B["Prove equivalent work"] --> C["Measure noise and isolate costs"] --> D["Run matched trials"] --> E["Report change and uncertainty"]
```

## Procedure

### 1. Define the decision and the measured interval

State the comparison, unit, workload and threshold. Identify when timing starts and stops. Include retries, queueing, setup and downstream completion when those belong to the user-visible delay. If measuring only an inner operation, give it a precise name.

```text
Question    Can an import complete at least 15% sooner?
Interval    Submit local file through durable completion of all writes
Population  10,000 rows, 2% invalid, same key distribution
Guardrails  Identical stored rows and rejections, peak memory at most 256 MiB
Statistic   Median elapsed time across matched warm trials
```

Define success before collecting results. If the user has no threshold, report the observed range and costs without inventing a release criterion. Choose the statistic for the decision. Throughput concerns completed units per interval. A tail target concerns the distribution of individual waits.

### 2. Specify and bound the workload

Record revisions, build mode, dependency versions, machine or container limits, concurrency, dataset generation, reset policy and warm-up. Pin a reproducible input source or seed. Include important proportions such as large records, repeated keys, cache misses and rejected requests.

Decide whether demand arrives on a fixed schedule or each client waits for a reply before sending another request. A slower build can receive less work in a fixed-client loop. Record offered and achieved rates. If the claim assumes a particular arrival rate, check that the generator actually supplies it and record queued or dropped demand.

Set a safe ceiling for duration, concurrency, resource use and data volume. Start below it and inspect the generator as well as the target. Stop when the environment drifts, resource use threatens other work or the load generator cannot maintain the intended schedule. Keep partial results labeled.

### 3. Prove the versions perform equivalent work

Run each version with identical fixtures and a fresh starting state. Compare returned data, completed and rejected counts, identity-level results and persistent effects. Match error and durability semantics. For an asynchronous pipeline, measure through completion if one implementation returns earlier by queueing work.

Check a small hand-verifiable case first, then verify the measured workload itself. An optimization may change only a rare input or the final partial batch. Equal totals can hide one duplicated record and another missing one.

If outputs disagree, suspend the speed conclusion. Determine whether the candidate is defective, the harness counted different phases or the user intentionally changed the work. Document intentional differences as separate scenarios. Repeat the correctness comparison after changing the harness.

### 4. Measure variation before interpreting a difference

Run repeated baseline trials with the chosen reset policy. Separate cold starts from steady state. If warming is appropriate, apply the same warm-up rule to both versions and keep setup outside the interval unless the decision includes it.

Record per-trial measurements, counts and failures. Observe background work, storage pressure, throttling and cache behavior where available. If successive baseline runs steadily improve, identify what state survives. A new process can still inherit a warm filesystem cache.

Compare the variation with the change that matters. When the target is smaller than ordinary drift, improve isolation or increase independent trials within the safe budget. A single fastest run cannot establish a stable improvement. Avoid selecting a stopping point simply because the last sample looks favorable.

### 5. Localize the likely cost separately

Profile a representative case under controlled conditions. Split elapsed time into work, waiting and queue delay where the available evidence permits. Check whether measured phases overlap before summing them. Compare operation counts, allocations, storage calls and bytes transferred.

Turn the suspected cause into a prediction. If repeated lookups dominate, batching should reduce lookup count at a fixed row count. If the count drops while elapsed time stays flat, inspect the next limiting phase or the added batching cost.

Treat profiling as a separate experiment when it perturbs timing. Rerun decisive measurements without the profiler. When several implementation details changed together, attribute the observed result to the candidate as a whole unless an isolated comparison separates their effects.

### 6. Run matched trials and retain the raw observations

Alternate or randomize which version runs first in a pair. Restore equivalent inputs and state between trials. Keep the exact order so a trend or first-run advantage is visible. Avoid running the candidates concurrently on the same constrained resources unless contention is the question.

For each trial retain the version, offered load, completed work, elapsed time, relevant percentiles, errors, peak cost and environmental notes. Keep unusually slow runs. If an interruption invalidates a trial, record the exclusion rule, affected observations and whether including them changes the conclusion.

For tail analysis, retain request-level observations or suitable histograms. Do not average worker percentiles to claim a global percentile. Identify the population behind each number. Report timeouts and incomplete work separately so a faster successful subset cannot hide a worsening experience. With few tail observations, narrow the claim.

### 7. Calculate the change and decide what it supports

For elapsed time, subtract the candidate from the baseline to report time saved. Divide by a nonzero baseline for relative savings. For throughput, compare completed work per unit time in the opposite direction. A 20% reduction in elapsed time for fixed work corresponds to a 25% rise in throughput.

Name the aggregation. A difference between two medians can differ from the median of paired differences. Report absolute values, variation across trials, failure counts and resource trade-offs. If evidence is close to a decision boundary, repeat with an independent run or label the result inconclusive.

Distinguish a measurable gain from a gain worth adopting. A candidate can improve the primary metric while violating a memory budget. If a limit is unresolved, report the trade-off without choosing it for the owner.

## Common rationalizations

| Temptation | Correction |
| --- | --- |
| “Both builds handled a thousand requests.” | Compare offered, accepted and completed requests, response contents and failures. |
| “The slow run was obviously noise.” | Keep it and investigate whether the same condition recurs for real users. |
| “We have a million samples.” | Check how many independent trials generated them and whether the load changed during collection. |
| “The profile proves why it improved.” | Verify the predicted cost changed and rerun timings without profiling overhead. |

## Red flags

- **The candidate processes fewer records.** Reconcile identities and final effects before comparing elapsed time.
- **One build always runs second.** Alternate order and inspect reused caches or shared setup.
- **The tail improves while timeouts rise.** Show the missing population and evaluate the full service outcome.
- **The workload generator is saturated.** Reduce load or change the approved setup and repeat the comparison.
- **The claim depends on an unrepeatable best run.** Show the trial distribution and qualify the result against ordinary variation.

## Worked example

> Compare the revised importer with the current build. We need at least 15% less elapsed time without exceeding 256 MiB of peak process memory.

The first local run takes 10 seconds on A and 8 on B. Both report 9,800 stored rows. Comparing the rejected rows reveals that B returned as soon as it scheduled the rejection report. A waited for the complete report. The initial 20% saving compares different intervals.

Change the harness to wait for the durable report on both versions. Reuse a synthetic input with 9,800 valid rows and 200 invalid rows. Reset the store, warm each process with the same separate fixture and alternate order. In this illustrative run, every pair now agrees on the stored identities and reasons for rejection.

| Pair | Order | A seconds | B seconds | A peak MiB | B peak MiB |
| --- | --- | --- | --- | --- | --- |
| 1 | A then B | 10.0 | 8.4 | 207 | 267 |
| 2 | B then A | 10.2 | 8.6 | 211 | 270 |
| 3 | A then B | 9.9 | 8.3 | 209 | 265 |
| 4 | B then A | 10.1 | 8.5 | 210 | 269 |
| 5 | A then B | 9.8 | 8.2 | 208 | 266 |

The medians are 10.0 and 8.4 seconds. Every pair saves 1.6 seconds. B exceeds the memory limit even in its lowest observed peak. A separate profile shows fewer storage calls and a larger retained batch. That suggests a useful next comparison but does not isolate the source of the memory increase.

A concise decision note could read as follows.

> Hold B under the current memory limit. In five matched warm pairs on the same local runner, median completion improved by 1.6 seconds, or 16%. B peaked at 265–270 MiB against a 256 MiB cap. Both versions persisted 9,800 rows and reported the same 200 rejections. Test a smaller batch under the same completion rule. Cold starts and production concurrency remain unmeasured.

## Stop and hand off

**Finish with** the repeatable setup and run sequence, raw or summarized observations, decision against the target, likely cost and remaining uncertainty. Include any correction to an earlier misleading comparison.

If the result cannot distinguish the alternatives, name the limiting factor and the smallest useful next experiment. Pass a measured bottleneck and guardrails to `implement` when optimization is requested. Keep production monitoring or rollout decisions separate.

## Verification checklist

- [ ] The metric, units, interval, workload, versions and decision threshold are explicit.
- [ ] Both versions performed equivalent work under comparable conditions.
- [ ] Repeated observations include trial order, variability, failures and material exclusions.
- [ ] The conclusion accounts for measurement noise, incomplete work and resource trade-offs.
- [ ] Any causal explanation is supported by an isolated check or labeled as a hypothesis.
- [ ] The run sequence can be repeated safely within the stated limits.
