---
name: evolve
description: >-
  Use when repeated engineering mistakes, unclear skill triggers, frustrating procedures or weak checks suggest improving the skill-based workflow itself rather than merely fixing one defect.
  Compare comparable failures and successes, identify the earliest decision causing friction, propose an approved improvement and evaluate it with matched and fresh cases; report measured benefits or regressions.
  Use enforce to implement a known rule, debug for a single product bug and recall to reconstruct prior work. Do not treat one anecdote as proof of improvement.
---

# Turn a repeated miss into a smaller future risk

Own workflow learning. Keep individual bug repairs and general activity reports out of the analysis.

**Start with** authorized session excerpts or artifacts, existing workflow, outcome evidence and change approval scope.

```mermaid
flowchart TD
    A["Define the repeated failure"] --> B["Compare failures with healthy cases"] --> C["Find the earliest preventable decision"] --> D["Choose one change and freeze evaluation"] --> E["Apply within approval"] --> F["Replay held-out cases and decide"]
```

## Procedure

1. **Define the repeated problem.** Write one observable outcome that went wrong, who it affected and when a correct decision was possible. Identify the workflow and version in use. Exclude unrelated requests and private details.

2. **Build a comparison set.** Collect authorized failures and successes with similar constraints. Count misses against all comparable opportunities. Separate failures caused by missing access, unavailable tools or ambiguous requirements.

3. **Locate the earliest preventable decision.** Trace when the agent selected a skill, interpreted the instruction, acted and evaluated evidence. Compare the first divergence with a successful example. Name an alternative cause and test whether it better explains the pattern.

4. **Choose one intervention.** For a selection problem change the trigger. For misuse change the decision point or example. For a deterministic recurring defect prefer an executable guard. Remove conflicting text before adding another rule.

5. **Set the evaluation before editing.** Choose a previously failing case, a healthy neighbor and a new variant. Define an observable pass condition for each and a cost to watch, such as unnecessary prompts or extra execution. Run the original workflow and retain sanitized results.

6. **Apply within approval.** Present the proposed change, expected benefit and reversal plan. Apply only the approved scope. Keep unrelated instructions stable so differences can be attributed to this change.

7. **Replay and decide.** Use fresh contexts where possible with comparable tools, inputs and permissions. Record outcomes and overhead per case, including regressions. Retain, revise or revert within authority. Mark small samples as provisional and name what to monitor next.

## Decision points

- **Define a comparable opportunity.** Count how often the relevant choice appeared and how often it went wrong. Separate missing capabilities or permissions from mistakes caused by instructions.
- **Intervene where the error starts.** If an agent never selected the right skill, improve its trigger. If it selected correctly but missed a boundary, improve the example or the executable check. Avoid duplicating the rule across the catalog.
- **Guard against fitting one example.** Keep a separate case with different wording and a neighboring task that should remain unaffected. Compare results under similar conditions and record unwanted overhead.

## Red flags

- **Only failures were sampled.** Find comparable successes and count opportunities before claiming a trend.
- **Every replay uses the original wording.** Add a distinct case and an adjacent request that should remain unaffected.
- **The workflow now asks for permission on every task.** Measure unnecessary interruptions and narrow the condition to the actual risk.
- **A proposal is mistaken for authorization.** Keep recommendations separate from changes to shared skills or persistent settings until approved.

## Worked example

Several completion reports treat successful submission as completed processing. Replay one successful job, one accepted job that later fails and one submission-only request. Try a prompt that asks which state the user needs proved. Keep it only if the agent distinguishes failed completion without forcing an unnecessary wait when submission alone was requested.

## Completion

**Finish with** the pattern, causal evidence, proposed or applied change, comparative outcomes and follow-up measure. With sparse evidence or missing approval, leave a hypothesis and evaluation plan. Do not persist raw session histories.

## Verification checklist

- [ ] The pattern has a defined outcome, comparison group and evidence of frequency or explicit sample limits.
- [ ] The proposed cause explains both the misses and at least one contrasting case.
- [ ] The smallest intervention targets the responsible decision and respects approval scope.
- [ ] Before and after cases use comparable conditions and include a new variant and a near miss.
- [ ] Benefits, unintended triggers, extra cost and remaining uncertainty are reported separately.
- [ ] Only sanitized evidence and authorized changes persist.
