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
    B --> C["Run every stage in the selected playbook"]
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

For GitHub operations, follow the [GitHub adapter](../../adapters/github.md) before accessing the remote.

## Mandatory workflow for every explicit invocation

Run **contract → baseline → every stage in the selected playbook, in order → verify → iterate → review → goal gate**. Read and apply each named skill. Before acting, show the stages and the actual outcome each must establish for this request. Revalidate prior evidence and record its relevance at that stage. Never omit a stage for simplicity, prior success or a green first pass.

For explicit operator invocation only, check for the installed `karsa` CLI before starting the contract. When installed, follow the [Factory protocol](references/factory.md) throughout this workflow. If absent, retain standalone behavior. Never fall back to the original checkout after a Factory failure. Child stages report to their parent task.

## Route index

Choose by the requested outcome. If several triggers apply, handle active harm first, preserve migration safeguards for transitions and give each initiative deliverable its own contract. Honor an explicit route while retaining applicable safety requirements.

- [Production incident](../../playbooks/production-incident.md) — A live service is harming users or data now and needs containment or recovery.
- [Critical migration](../../playbooks/critical-migration.md) — Existing data or clients must survive a transition between schemas, versions or systems.
- [Complex initiative](../../playbooks/complex-initiative.md) — Delivery requires coordinated milestones, dependent workstreams or multiple teams.
- [Bug fix](../../playbooks/bug-fix.md) — Existing behavior violates an established expectation, including a regression.
- [New feature](../../playbooks/new-feature.md) — The user wants a new capability or a deliberate change to expected behavior.
- [Continuous improvement](../../playbooks/continuous-improvement.md) — A recurring process failure calls for a change to how work is done or checked.

Open only the matching playbook for each objective. Check its stage order and route gate up front, then consult each section as needed. Skip unrelated routes and optional examples. If the selected file is unavailable or conflicts with the executable gate, report the blocker. Track mixed deliverables separately under the shared budget and keep the overall request open until all pass.

Add skills when relevant, such as [secure](../secure/SKILL.md) for a sensitive boundary or [benchmark](../benchmark/SKILL.md) for a comparative performance goal.

## Risk- and budget-aware model routing

Bind the routing policy during the contract. Choose the least costly available, capable model and reasoning effort for each delegated outcome, not a fixed model for a skill or agent name. Respect the operator's explicit model, provider, effort, cost and concurrency constraints before any defaults. Check actual host capabilities and the account's available models; do not assume access from a model name.

- **Lightweight:** narrow read-only exploration, documentation lookup, mechanical checks and summaries.
- **Balanced:** orchestration, most implementation, debugging and ordinary review.
- **Visual:** browser and desktop interaction or screenshot-based UI verification; require the relevant vision and computer/browser tools.
- **Advanced:** ambiguous architecture, critical financial/data integrity, security, difficult cross-service defects and high-risk independent review. Use sufficient reasoning effort for the risk.

For Codex, apply the [model-routing adapter](../../adapters/codex-model-routing.md) when spawning agents. On other hosts map the same tiers to available models and controls. If a host cannot select the model per delegate, use its existing permitted configuration and report the limitation; a model selector is not a reason to spawn an extra agent. Do not silently change the parent model, global settings, provider, billing mode or retry with a paid fallback.

State the planned delegation tier and, when supported, explicit model/effort in the task brief. Record selected model, effort and any fallback or unknown value alongside delegated evidence. Use deterministic project commands for repeatable checks; escalate on demonstrated ambiguity, missed evidence or unresolved failures within the same iteration budget. If the available model cannot meet a required check, leave the gate blocked. Model routing never removes a route stage, verification, iteration, independent review or operator approval.

## Procedure

### 1. Contract and bind the request (mandatory)

Record the selected route and why it fits. Use the [goal contract](references/goal.md): baseline, acceptance criteria with IDs, prohibited changes, existing verification commands, permission boundaries, and a finite budget. Default to at most five iteration rounds including the first recheck; stop after two successive rounds with no meaningful progress, respecting stricter limits. Reuse prior settled decisions. When clarify or specify runs, pause at its operator checkpoint. Record intent confirmation and specification approval in separate interactions, or record the operator’s explicit waiver for each affected checkpoint. Do not count a pending checkpoint as a completed stage. A goal that cannot be objectively checked must stop at a plan or unresolved decision.

For substantial or shared-contract changes, migrations, security, data integrity, or high-impact incidents, mandate independent review. For a small low-risk fix, a scoped self-review is acceptable but must be labeled as such. Review is never optional for completed execution.

Use the host's native goal mechanism when available and authorized (see [native adapters](references/automation.md)); otherwise use the same bounded contract inside the current turn. Do not create a persistent agent or recurring schedule by default.

### 2. Baseline and act (mandatory)

Use [verify](../verify/SKILL.md) to identify the actual existing observer, baseline and healthy or negative control before changing the behavior. Execute every prescribed stage. For an already satisfied goal, validate the existing implementation without gratuitous edits. For plan-only work, evaluate each stage against the plan and report only plan completion. Stop blocked if required evidence exceeds authority. Keep reversible, narrowly scoped corrections. Do not expand permission or weaken any agreed requirement.

### 3. Verify and iterate (mandatory)

Apply verify on each correction and the final candidate. Use real project commands, fixtures and actual public or downstream consumers, not only green exits or mocked success. Record checks, exit status, actual observation, changed files and failing criteria. A stable progress signature identifies the same remaining failed criterion and the same observed result; do not add timestamps or invent variation to reset the stall counter.

Always invoke [iterate](../iterate/SKILL.md) after initial verification. Pass the criteria, candidate evidence, constraints and remaining budget. On initial success run a fresh check against the most plausible missed failure and a healthy control. Record the actual new observation even if no edit is necessary. On failure correct one cause and reverify. Append one stable observed signature per round to `rounds`. Initial verification alone never counts. Iterate owns the bounded correction feedback cycle; orc owns route selection, acceptance, authority and gate decisions. Return after each round, re-evaluate the applicable route evidence and never reset the budget merely because control moved between skills.

### 4. Review and correct (mandatory)

Use [review](../review/SKILL.md) against the original contract, real candidate diff or operational evidence. Require an actual separate reviewer context when the contract requires independence, with the same acceptance criteria and relevant evidence; disclose self-review for small low-risk work. An evaluator saying a goal was met is not a substitute for engineering review. Denied or unavailable required independent review is a blocker; don't simulate it.

If review identifies a blocking failure, return to iterate within the same iteration budget. Invalidate affected verification evidence and review approval after each material edit. Re-run checks and repeat the relevant review, not every unrelated step. For production incidents, scope review to recovery and consequential fixes rather than delaying authorized emergency containment.

### 5. Gate and stop (mandatory)

Identify the exact candidate by commit plus a fingerprint of relevant uncommitted changes, or a reproducible snapshot ID for non-code evidence. Record the same candidate ID on each observed criterion, route gate and review; after a material edit re-run or explicitly reestablish applicable evidence against the new candidate. Maintain the goal state using the [example](references/goal-state.example.json). Follow the [stage record format](references/goal.md). Run `python3 scripts/goal_gate.py STATE.json` (script path relative to this skill). On continue, do the next missing work immediately and rerun the gate. Completion requires the full ordered workflow, at least one iteration, the chosen route gate, all criteria verified, actual review evidence (independent when required), and an exit 0 from the gate. Exit 1 means continue only within limits; exit 2 means blocked/stalled/exhausted; exit 3 means invalid state. If Python or execution is unavailable, report the mechanical gate unexecuted, not passed.

This executable gate checks recorded evidence, the route gate, review mode, stall and budget; it cannot prove that evidence is truthful or run project tests. Report actual project evidence separately. Apply the merge approval checkpoint below before any merge. Stop at success, blocker, budget, or stall; use [handoff](../handoff/SKILL.md) if continuation is requested. External actions and schedules remain subject to separate authority.

### 6. Obtain operator approval before merging

For plans and branch-only delivery, stop without asking to merge. Otherwise, when a merge is the next step, pause after successful review and the task goal gate, before queueing, preparing or performing any merge. This applies to local merges too.

Present the task ID, reviewed commit, target branch, verification results and outstanding risks. Ask “Do you approve merging [task ID] at [commit] into [target branch]?” Wait for an unambiguous operator reply to this question or an equivalent explicit merge instruction for the reviewed candidate. Intent confirmation, specification approval, reviewer approval, a passing gate and generic instructions to continue do not authorize a merge.

Record the decision with the task, reviewed commit and target. On resume, reuse matching approval once for that merge, including preparation and promotion. A different task, specification version, reviewed commit or target branch requires fresh approval. Honor withdrawals immediately. A detached integration SHA alone does not require a second prompt. Always revalidate integration checks. If approval is missing or declined, preserve the work and report it as unmerged. Merge approval does not authorize a push or deployment.

## Red flags

- **A route skips the common verification or review.** Return to the missing gate; do not declare completion.
- **An unresolved product decision quietly becomes a requirement.** Ask the question that changes behavior before editing that path.
- **An unchanged failure is retried again and again.** Stop at the stall cap and report the specific blocker.
- **The maker labels its own review independent.** Require a separate authorized context or leave the review gate blocked.
- **Tests or criteria were weakened after a failure.** Restore the frozen contract; obtain approval for any legitimate change.
- **A passing goal is treated as permission to deploy.** Stop at the authorized boundary.

## Worked example

For duplicate imports, select Bug fix because a retry violates the existing one-write guarantee. Record one write per retry and acceptance of distinct IDs as separate criteria. If review exposes concurrent duplicates, reopen the affected evidence and return to iterate with the remaining budget.

## Completion

**Finish with** the selected route, goal, stage evidence, criterion and route-gate verdicts, iteration observations and attempts used, review mode and result, actual checks, remaining risk and precise stop reason. A plan or partial result may finish as such; never describe an unexecuted or failed gate as completed.

## Verification checklist

- [ ] The frozen contract identifies the route, its trigger and required evidence.
- [ ] Route exit condition and each acceptance criterion have real final evidence.
- [ ] Verification and at least one iterate round used a real observer, and retries share one bounded budget.
- [ ] Review passed and independence is established where required.
- [ ] The goal-state gate executed or its unavailability is disclosed.
- [ ] Any merge has separate operator approval for this task, specification, commit and target.
- [ ] No unapproved external actions, automatic schedules or widened scope.
