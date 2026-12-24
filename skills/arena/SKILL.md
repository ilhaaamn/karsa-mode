---
name: arena
description: >-
  Explicit /arena: run parallel sub-agents when authorized to compare competing designs with a common rubric, evidence and a condition that would reverse the verdict. For a single objection, use skeptic.
---

# Put the options in the same ring

**Start with** one decision, the workload, submitted alternatives, mandatory constraints and available permissions.

```mermaid
flowchart TD
    A["Set winning conditions"] --> B["Develop contenders in parallel when permitted"] --> E["Challenge each contender"] --> C["Compare evidence and gaps"] --> D["Give a verdict and reversal condition"]
```

## Procedure

1. Set the winning conditions before seeing scores. Reject violations of hard requirements before weighing preferences. Give each entry the same brief and realistic chance to win.

2. When delegation is authorized and available, spawn one read-only sub-agent per contender. If given only a goal, assign at least two distinct approaches where viable. Launch all available assignments before waiting, batching excess contenders within capacity. Give each agent the same decision brief and cases, its own approach and no rival answers. Ask for the strongest design, supporting evidence, failure case and rebuttal. Prohibit further delegation.

3. Collect the responses and test each design against its strongest rival objection. If delegation is blocked or a worker fails, explain the limitation and label any locally developed entries unless independent work was required, in which case report the gap. Use [challenge](../challenge/SKILL.md) on each contender against the same normal and adverse cases. Do not simulate independence.

4. Compare evidence in a scorecard. If a missing observation could reverse the result, use [prototype](../prototype/SKILL.md) to design matched trials with identical state, inputs, finish lines and limits. Distinguish proposed from executed trials.

5. Announce the winner, deciding tradeoff and what would dethrone it. End at the verdict unless implementation was requested.

## Red flags

- **One contender is a straw man.** Strengthen it or disclose that only one viable option emerged.
- **A score hides a broken requirement.** Apply disqualifying limits first.
- **The match was decided by one author.** Do not call it independent consensus.

## Worked example

For exports, compare synchronous versus durable async processing with identical completion and recovery criteria. If a disconnected client must still get all records, async may win; benchmark matched implementations before claiming a latency advantage.

## Completion

**Finish with** a short comparative scorecard with evidence, authorship, recommendation and reversal condition.

## Verification checklist

- [ ] Actual worker assignments and any fallback are disclosed.
- [ ] All options faced the same rules.
- [ ] Unverified claims and authorship are explicit.
