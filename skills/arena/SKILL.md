---
name: arena
description: >-
  Explicit /arena: compare credible competing designs with a common rubric, evidence and a condition that would reverse the verdict. For a single objection, use skeptic.
---

# Put the options in the same ring

**Start with** one decision, the workload, submitted alternatives, mandatory constraints and available permissions.

```mermaid
flowchart TD
    A["Set winning conditions"] --> B["Challenge each contender"] --> C["Compare evidence and gaps"] --> D["Give a verdict and reversal condition"]
```

## Procedure

1. Set the winning conditions before seeing scores. Reject violations of hard requirements before weighing preferences. Give each entry the same brief and realistic chance to win.

2. Use [challenge](../challenge/SKILL.md) on each contender against the same normal and adverse cases. If authorized, ask independent contributors for designs; otherwise disclose common authorship. Do not simulate independence.

3. Compare evidence in a scorecard. If a missing observation could reverse the result, use [prototype](../prototype/SKILL.md) to design matched trials with identical state, inputs, finish lines and limits. Distinguish proposed from executed trials.

4. Announce the winner, deciding tradeoff and what would dethrone it. End at the verdict unless implementation was requested.

## Red flags

- **One contender is a straw man.** Strengthen it or disclose that only one viable option emerged.
- **A score hides a broken requirement.** Apply disqualifying limits first.
- **The match was decided by one author.** Do not call it independent consensus.

## Worked example

For exports, compare synchronous versus durable async processing with identical completion and recovery criteria. If a disconnected client must still get all records, async may win; benchmark matched implementations before claiming a latency advantage.

## Completion

**Finish with** a short comparative scorecard with evidence, authorship, recommendation and reversal condition.

## Verification checklist

- [ ] Both options faced the same rules.
- [ ] Unverified claims and authorship are explicit.
