---
name: arena
description: >-
  Use when the user asks for arena or a head-to-head contest between independent solutions to one engineering problem.
  Set disqualifying limits and comparison criteria before generating alternatives. Give independent contributors the same brief when authorized, use challenge on each option, and propose a matched prototype trial if evidence cannot separate the contenders.
  Return a comparative scorecard, evidence for the strongest choice and conditions that would reverse it. Disclose when the alternatives came from one author.
---

# Put the options in the same ring

**Start with** one decision, constraints and a way to judge success. Keep this a comparison, outside production code.

## Procedure

1. **Write one shared brief.** Define the user outcome, constraints, workload and failure costs. Separate disqualifying limits from preferences. Decide how ties will be handled before seeing proposals.

2. **Create distinct entries.** When permitted, give independent contributors the same brief without revealing other proposals. Otherwise develop materially different approaches yourself and disclose common authorship. Keep the comparison separate from production edits.

3. **Challenge each entry.** Apply [challenge](../challenge/SKILL.md) with the same representative case and the same adverse case. Document assumptions, operating cost and the most serious failure for each.

4. **Compare evidence.** Build a table with one row per criterion and one column per option. Mark measured, inferred and unknown results. If a decisive cell is unknown, propose a matched [prototype](../prototype/SKILL.md) trial for all viable options.

5. **Call the result.** Exclude hard failures, explain the deciding trade-off and vary the most influential preference. Name the winner or the observation needed to break a tie.

## Red flags

- **One option is a weaker restatement of the other.** Vary a real architectural decision or report that only one viable option emerged.
- **A score masks a violated requirement.** Disqualify that candidate before weighting preferences.
- **One author is presented as several independent votes.** Disclose the actual source of each proposal.

## Worked example

Compare synchronous exports and background jobs for a client that disconnects after 30 seconds. Judge both against completion time, reconnect behavior and support cost. If typical exports finish in two seconds but the slowest supported case takes a minute, show how the maximum duration changes the verdict.

## Completion

**Finish with** a compact scorecard and a winner tied to evidence. Check whether a plausible change in priorities flips the result. Call a tie and name the deciding test if necessary.

## Verification checklist

- [ ] Every option faced the same constraints, workload and failure case.
- [ ] The scorecard separates observations from assumptions and unknowns.
- [ ] Independence and disqualifications are reported honestly.
- [ ] A specific change in evidence or priorities could explain a different verdict.
