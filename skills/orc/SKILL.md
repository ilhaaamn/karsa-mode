---
name: orc
description: >-
  Explicit /orc or $orc (orchestrate): coordinate an accepted engineering objective through the applicable bug fix, feature, initiative, incident, migration or improvement route. Establish a goal contract, run every prescribed stage in order, always run iterate even on initial success, then require review and the executable gate.
  Use iterate alone for an established feedback loop, navigate for persistent direction and native goal commands for host-level execution persistence.
---

# Orchestrate intent to verified software

**Start with** the user's requested outcome, current repository baseline, available tools and allowed scope. A request to plan, diagnose, review or rehearse does not imply authority to implement, publish, schedule or modify live systems.

```mermaid
flowchart TD
    A["Freeze contract for each objective"] --> B["Capture baseline and control"]
    B --> C["Run every stage in the matching row"]
    C --> D["Verify candidate and route evidence"]
    D --> E["Iterate even on green and record a round"]
    E --> F{"Criteria and route verified?"}
    F -->|Yes| G["Review current candidate"]
    G --> H{"Goal gate"}
    F -->|No| H
    H -->|0| I["Complete this objective"]
    H -->|1 missing stage| C
    H -->|1 correction needed| J["Correct within shared budget and revalidate affected stages"] --> D
    H -->|1 missing review| G
    H -->|2 or 3| K["Report blocker, stall, exhaustion or invalid state"]
```

## Mandatory workflow for every explicit invocation

Run **contract → baseline → every stage in the matching row, in order → verify → iterate → review → goal gate**. Read and apply each named skill. Before acting, show the stages and the actual outcome each must establish for this request. Revalidate prior evidence and record its relevance at that stage. Never omit a stage for simplicity, prior success or a green first pass.

Bind each distinct objective to its requested outcome. Active harm requires production incident first. A compatibility or data transition requires critical migration. A multi-milestone objective requires complex initiative with separate contracts for its deliverables. Otherwise use bug fix for incorrect behavior, new feature for new behavior and continuous improvement for recurring process failures. Honor an explicit route and retain all applicable safety requirements. For mixed requests, track each deliverable separately under the shared budget. Never substitute an easier row or report overall success while any deliverable is open.

| Route | Select when | Required stages in order | Route-specific gate |
| --- | --- | --- | --- |
| Bug fix | A concrete incorrect behavior exists | [explore](../explore/SKILL.md), [debug](../debug/SKILL.md), [implement](../implement/SKILL.md) | Establish a failing reproduction or explicit evidence gap; protect the healthy control and replay real effects. |
| New feature | A requested new behavior must be delivered | [clarify](../clarify/SKILL.md), [specify](../specify/SKILL.md), [test-drive](../test-drive/SKILL.md), [implement](../implement/SKILL.md) | Settle consequential behavior before coding; prove acceptance, denial, boundary and compatibility through real consumers. |
| Complex initiative | Objective spans milestones, dependencies or teams | [navigate](../navigate/SKILL.md), [clarify](../clarify/SKILL.md), [architect](../architect/SKILL.md), [specify](../specify/SKILL.md), [decompose](../decompose/SKILL.md), [parallelize](../parallelize/SKILL.md) for the isolation decision, [implement](../implement/SKILL.md) | Execute serially without delegation authority. Freeze shared contracts before dependent edits; integrate actual producers and consumers before advancing milestones. |
| Production incident | Active operational harm needs containment and recovery | [triage](../triage/SKILL.md), [explore](../explore/SKILL.md), [debug](../debug/SKILL.md), [observe](../observe/SKILL.md) | Establish severity and permitted mitigation first. Never delay necessary authorized containment for a review; confirm actual recovered outcomes, not just fewer errors. |
| Critical migration | Existing data or clients must survive a transition | [architect](../architect/SKILL.md), [migrate](../migrate/SKILL.md), [release](../release/SKILL.md) | Assess release readiness only until separately authorized after review. Resolve mixed-client rules; prove identity-level reconciliation, interruption and recovery of accepted writes. Independent review and separate cutover authority required. |
| Continuous improvement | Repeated workflow failure suggests a system change | [evolve](../evolve/SKILL.md), [enforce](../enforce/SKILL.md) | Compare failure and healthy neighbor, define a measurable approved intervention, evaluate held-out cases; do not infer model improvement from static validation. |

Add skills when relevant, such as [secure](../secure/SKILL.md) for a sensitive boundary or [benchmark](../benchmark/SKILL.md) for a comparative performance goal. Use the [route diagram and examples](references/routes.md) to check each sequence and its required evidence.

## Procedure

### 1. Contract and bind the request (mandatory)

Record the selected route and why it fits. Use the [goal contract](references/goal.md): baseline, acceptance criteria with IDs, prohibited changes, existing verification commands, permission boundaries, and a finite budget. Default to at most five iteration rounds including the first recheck; stop after two successive rounds with no meaningful progress, respecting stricter limits. Reuse prior settled decisions. Apply clarify or specify when missing behavior changes the outcome; do not repeatedly interrogate the user about settled work. A goal that cannot be objectively checked must stop at a plan or unresolved decision.

For substantial or shared-contract changes, migrations, security, data integrity, or high-impact incidents, mandate independent review. For a small low-risk fix, a scoped self-review is acceptable but must be labeled as such. Review is never optional for completed execution.

Use the host's native goal mechanism when available and authorized (see [native adapters](references/automation.md)); otherwise use the same bounded contract inside the current turn. Do not create a persistent agent or recurring schedule by default.

### 2. Baseline and act (mandatory)

Use [verify](../verify/SKILL.md) to identify the actual existing observer, baseline and healthy or negative control before changing the behavior. Run the full row. For an already satisfied goal, validate the existing implementation without gratuitous edits. For plan-only work, evaluate each stage against the plan and report only plan completion. Stop blocked if required evidence exceeds authority. Keep reversible, narrowly scoped corrections. Do not expand permission or weaken any agreed requirement.

### 3. Verify and iterate (mandatory)

Apply verify on each correction and the final candidate. Use real project commands, fixtures and actual public or downstream consumers, not only green exits or mocked success. Record checks, exit status, actual observation, changed files and failing criteria. A stable progress signature identifies the same remaining failed criterion and the same observed result; do not add timestamps or invent variation to reset the stall counter.

Always invoke [iterate](../iterate/SKILL.md) after initial verification. Pass the criteria, candidate evidence, constraints and remaining budget. On initial success run a fresh check against the most plausible missed failure and a healthy control. Record the actual new observation even if no edit is necessary. On failure correct one cause and reverify. Append one stable observed signature per round to `rounds`. Initial verification alone never counts. Iterate owns the bounded correction feedback cycle; orc owns route selection, acceptance, authority and gate decisions. Return after each round, re-evaluate the applicable route evidence and never reset the budget merely because control moved between skills.

### 4. Review and correct (mandatory)

Use [review](../review/SKILL.md) against the original contract, real candidate diff or operational evidence. Require an actual separate reviewer context when the contract requires independence, with the same acceptance criteria and relevant evidence; disclose self-review for small low-risk work. An evaluator saying a goal was met is not a substitute for engineering review. Denied or unavailable required independent review is a blocker; don't simulate it.

If review identifies a blocking failure, return to iterate within the same iteration budget. Invalidate affected verification evidence and review approval after each material edit. Re-run checks and repeat the relevant review, not every unrelated step. For production incidents, scope review to recovery and consequential fixes rather than delaying authorized emergency containment.

### 5. Gate and stop (mandatory)

Identify the exact candidate by commit plus a fingerprint of relevant uncommitted changes, or a reproducible snapshot ID for non-code evidence. Record the same candidate ID on each observed criterion, route gate and review; after a material edit re-run or explicitly reestablish applicable evidence against the new candidate. Maintain the goal state using the [example](references/goal-state.example.json). Follow the [stage record format](references/goal.md). Run `python3 scripts/goal_gate.py STATE.json` (script path relative to this skill). On continue, do the next missing work immediately and rerun the gate. Completion requires the full ordered workflow, at least one iteration, the chosen route gate, all criteria verified, actual review evidence (independent when required), and an exit 0 from the gate. Exit 1 means continue only within limits; exit 2 means blocked/stalled/exhausted; exit 3 means invalid state. If Python or execution is unavailable, report the mechanical gate unexecuted, not passed.

This executable gate checks recorded evidence, the route gate, review mode, stall and budget; it cannot prove that evidence is truthful or run project tests. Report actual project evidence separately. Stop at success, blocker, budget, or stall; use [handoff](../handoff/SKILL.md) if continuation is requested. External actions and schedules remain subject to separate authority.

## Red flags

- **A route skips the common verification or review.** Return to the missing gate; do not declare completion.
- **An unresolved product decision quietly becomes a requirement.** Ask the question that changes behavior before editing that path.
- **An unchanged failure is retried again and again.** Stop at the stall cap and report the specific blocker.
- **The maker labels its own review independent.** Require a separate authorized context or leave the review gate blocked.
- **Tests or criteria were weakened after a failure.** Restore the frozen contract; obtain approval for any legitimate change.
- **A passing goal is treated as permission to deploy.** Stop at the authorized boundary.

## Worked example

The user says "Use orc to fix duplicate receipt imports." Choose Bug fix because the behavior is already wrong. Freeze retry and distinct-ID criteria. Use explore and debug to reproduce the failing write and its healthy control, implement a narrow repair, then apply verify against the actual consumer. Run iterate with a fresh replay of concurrent retries and a distinct ID. Review concurrency and durable effects; require independent review if the data-integrity risk warrants it. Hand a blocking finding to iterate without resetting the budget. Record goal-state evidence and stop after success, two unchanged rounds, five rounds or a specific blocker. A new feature would select a different route but still pass the same contract, verify, review and stop gates.

## Completion

**Finish with** the selected route, goal, stage evidence, criterion and route-gate verdicts, iteration observations and attempts used, review mode and result, actual checks, remaining risk and precise stop reason. A plan or partial result may finish as such; never describe an unexecuted or failed gate as completed.

See the [playbooks](../../playbooks/README.md) for examples of the six routes.

## Verification checklist

- [ ] Applicable route and frozen goal contract are explicit.
- [ ] Route exit condition and each acceptance criterion have real final evidence.
- [ ] Verification and at least one iterate round used a real observer, and retries share one bounded budget.
- [ ] Review passed and independence is established where required.
- [ ] The goal-state gate executed or its unavailability is disclosed.
- [ ] No unapproved external actions, automatic schedules or widened scope.
