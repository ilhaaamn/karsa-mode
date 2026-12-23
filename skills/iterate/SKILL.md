---
name: iterate
description: >-
  Run a bounded feedback-and-correction loop when an existing result or attempted change has an established measurable target and real evaluation method, such as a failing regression, performance threshold, failing build or unresolved review finding.
  Improve the candidate through focused corrections, verify after each attempt and stop on demonstrated success, a blocker, stagnation or budget exhaustion. Use orc to select and coordinate an entire engineering workflow.
---

# Improve through measured feedback

**Start with** an existing candidate, one objectively assessable target, the agreed constraints, a real check that distinguishes success from failure, and an available correction budget. Use an already approved contract when one exists. If the user has requested only analysis or a plan, do not edit.

```mermaid
flowchart TD
    A["Pin target, baseline, control and remaining budget"] --> B{"Authorized and within limits?"}
    B -->|No| S["Stop and report the reason"]
    B -->|Yes| C{"Known failure?"}
    C -->|Yes| D["Correct one cause"] --> E["Recheck candidate and control"]
    C -->|Green under orc| E
    E --> F["Record signature and update shared budget"]
    F -->|Under orc| G["Return this round to orc"]
    F -->|Standalone| H{"Loop gate"}
    H -->|0| I["Target met"]
    H -->|1| B
    H -->|2 or 3| S
```

## Procedure

### 1. Pin the baseline and bounds

Record the current candidate revision or reproducible snapshot identifier, the expected observation, actual starting result and a healthy or negative control. Use [verify](../verify/SKILL.md) for an evidence plan. For a quantitative target, use [benchmark](../benchmark/SKILL.md) to hold workload and measurement conditions constant.

Keep the parent goal's remaining budget and stop conditions if called by another skill. Otherwise default to a maximum of five correction attempts or two consecutive rounds without progress; use a shorter user or project limit when specified. Ask only when a missing constraint prevents a meaningful or safe experiment. No permission to deploy, schedule, broaden scope or delegate is implied.

### 2. Correct one material cause

Choose the smallest authorized correction or experiment that could change the observed result. For a known failure, use [debug](../debug/SKILL.md) for the discriminating hypothesis; use [implement](../implement/SKILL.md) for an approved behavior change. Do not reset the target or weaken its checks in response to a failure.

If a parent workflow requested one correction, return after that correction and its check; do not silently start another loop. Carry the same total attempts and signature history back to the parent.

### 3. Evaluate and decide whether to continue

Re-run the real check at the current candidate using verify. Record candidate, commands, exit status and observed outcome. Keep a stable signature for remaining failed criteria and results; omit timestamps or other changes that do not demonstrate progress. Count every attempted correction, including inconclusive setup attempts. Retain controls and earlier failures.

If a check fails, choose a genuinely different evidence-backed correction or stop with a precise reason. Stop when the target is demonstrated, the limit is reached, unchanged failure signatures hit the stall limit, a permission/decision is missing or an unintended effect risks violating a constraint.

Use the standalone [state example](references/loop-state.example.json) and `python3 scripts/loop_gate.py STATE.json` relative to this skill. Exit 0 means the recorded target is satisfied; 1 means continue within bounds; 2 means stopped; 3 means invalid. The script checks declared evidence and budget, not the truth of observations. If called by orc, update the same parent ledger rather than inventing an independent budget. Never report mechanical completion without running the gate.

## Red flags

- **The same failure signature repeats.** Stop at the stall cap instead of retrying an identical operation.
- **The target is changed to match an unsuccessful result.** Preserve the original condition or obtain approval for a new one.
- **A superficially green command is used as proof.** Inspect the intended assertion and real consumer.
- **A parent correction becomes a new full workflow.** Return current evidence and remaining budget; allow the parent to own its final gates.

## Worked example

A benchmark shows p95 320ms against a target of 200ms at equal load. Establish the baseline, change just the query's filtering path, run the same measured workload and correctness controls, then select another evidence-based adjustment only if needed. Stop once the target is proven or the shared budget, stall or a blocker is reached. The loop does not decide whether the code is ready for release or independent review.

## Completion

**Finish with** the target verdict, final candidate and measured observations, attempt count, remaining budget, next evidence-backed correction if any, and precise stop reason. When called by an orchestrator return this result to it; do not declare its overall workflow complete.

## Verification checklist

- [ ] Target, baseline, permission and finite correction budget were established.
- [ ] A focused correction was evaluated using the actual relevant check.
- [ ] Observations correspond to the final candidate and no unrelated check replaced the target.
- [ ] Stagnation and unsuccessful corrections count toward the original budget.
- [ ] Overall workflow or release approval was not inferred from loop success.
