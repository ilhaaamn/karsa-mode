---
name: arena
description: >-
  Use when the user asks for arena or a head-to-head contest between independent solutions to one engineering problem.
  Set disqualifying limits and comparison criteria before generating alternatives. Give independent contributors the same brief when authorized, use challenge on each option, and propose a matched prototype trial if evidence cannot separate the contenders.
  Return a comparative scorecard, evidence for the strongest choice and conditions that would reverse it. Disclose when the alternatives came from one author.
---

# Put the options in the same ring

A contest between designs gets interesting when the favorite loses a round. A one-request export looks unbeatable on a laptop. Take the laptop offline halfway through the largest supported export and the answer may change. Give each contender a fair shot at the hard case.

The useful part of the contest is seeing which constraint decides it. Someone reading the verdict should know what to reconsider if the workload changes next month.

## When to use

- The user invokes `arena`, wants two independent approaches to the same problem or asks for a head-to-head contest with a verdict.
- Two proposals claim different advantages and the user wants a common basis for comparison. A team's “cheaper” and another team's “faster” need a shared workload.
- The request calls for generating credible contenders, challenging each and seeing which survives a named failure condition.
- A user wants a rematch after a material change in operating limits. Keep the old decision visible so the change in verdict can be explained.

## When to skip

A single plan and a request for the strongest objection suit `skeptic`. A broad design critique belongs with `challenge`. If the choice is settled and the user asks to implement it, go straight to the implementation work. A comparison by itself stays outside production code.

**Start with** one decision, the users affected, any submitted designs, the workload and the authority available for independent contributions or experiments. Use existing proposals when supplied. A request for a contest alone grants no extra permission to delegate or run expensive trials.

## Rules of the match

State who produced the entries. When authorized and available, independent contributors can work from the same brief without seeing the other answers. If working alone, say so and produce separate designs. Two passes by one author can expose different trade-offs. They cannot establish independent agreement.

If independent authorship is itself a condition of acceptance and unavailable, label the comparison preliminary. Preserve the brief so another contributor can enter later without having to adopt the first author's framing.

## Procedure

### 1. Agree on what wins before meeting the contenders

Give each entry the same starting state, workload range, observable success condition and cost of failure. Include the awkward case the system must still serve. Decide whether measurements cover only processing time or the whole wait a user experiences.

Separate limits that an entry must satisfy from preferences used to rank survivors. If “fast” is undefined, find a real boundary such as the client's timeout. If no limit exists, compare the observed times without quietly turning a preference into a requirement.

Choose a tie rule. A lower support burden might decide an otherwise even match. Where the user gave no preference and the result depends on one, show both outcomes or ask the one question that settles priority.

### 2. Give each option a credible path to victory

Write down the mechanism that makes each design different. For a slow report, one streams rows while the connection stays open. Another saves a job that survives disconnects. Two jobs with different queue names compete on very little.

Allow each design its ordinary safeguards and count their cost. If the streaming proposal needs a resumable cursor, include the work of preserving a consistent snapshot across reconnects. If a safeguard changes the design fundamentally, mark it as a revised entrant and judge it again.

When a submitted approach is incomplete, distinguish its missing detail from a demonstrated failure. Show the assumption needed to keep it in contention. Avoid silently inventing a paid service or new infrastructure for only one side.

### 3. Run the same rounds

Use [challenge](../challenge/SKILL.md) on each entry. Start with the everyday case, then apply the same adverse event at the same logical point. Disconnect after half the work is complete. Inspect which work survives and what someone must do to finish.

For each round ask what a user sees, what durable effects remain and who handles recovery. Include the unglamorous costs of retries, retention and cleanup. Check each proposal's strongest defense against the objection before recording a loss.

Distinguish a measured result from a deduction using a documented limit. A 30-second hard timeout can rule out a 50-second uninterrupted request. It tells you nothing about the overhead of the proposed alternative.

### 4. Score the evidence

Build a compact table with one criterion per row and a column for each entry. Put units and conditions in the row. Mark measurements, inferences and unknowns directly in the cells when their status differs.

Eliminate proven violations first. Keep an unresolved hard limit visible even if only one contender remains. Avoid averaging away a mandatory failure or treating missing data as zero cost. Numeric weights help only when grounded in real priorities and comparable measures.

If a decisive result is missing, propose a matched [prototype](../prototype/SKILL.md) trial for every viable option. Specify identical inputs, starting state, limits, observation and the outcome that changes the verdict. State whether the trial actually ran.

### 5. Try to reverse the call

Change the most influential preference while holding the requirements fixed. Would choosing lower maintenance over quicker startup change the winner? If a hard limit settled the match, name the change to that limit or the evidence that would reopen it.

Report a winner, conditional leader, tie or no qualifying entry. If none qualify, show the smallest unmet requirement for each. A winner chosen merely because the format expected one risks sending the user straight into an avoidable failure.

## Common rationalizations

| Ringside claim | How to judge it |
| --- | --- |
| “Our current design is free.” | Count its ongoing support costs alongside the new design's transition costs. |
| “Two agents agreed.” | Check whether both saw the same proposed solution before producing their entries. |
| “The other team could add that.” | Score the submitted mechanism and separately price the revision. |
| “We need more benchmarks.” | Specify which result could still change the call before designing another round. |

## Red flags

- **One entrant has no plausible winning case.** Strengthen its best supported design or disclose that only one real option emerged.
- **The rubric changes after a favorite loses.** Explain the new requirement and rescore all entries.
- **One measurement ends at acceptance and another ends at delivery.** Use the same observable finish line.
- **A high total conceals lost data.** Apply the mandatory rules first.
- **Several voices are presented as independent votes.** Identify the actual authors and shared inputs.

## Worked example

“Arena. Keep our direct download or build background exports? Support wants fewer stuck reports.”

Suppose the client ends requests after 30 seconds even if data keeps flowing. A normal report takes two seconds. The largest required file takes 52 seconds to generate. Users must retrieve it after reconnecting without starting over. The proposed background design stores completed files but keeps the lookup ID only in the original tab.

**First call**

> Neither clears reconnect. The direct download hits the 30-second limit. The job can finish, but a reopened tab has no way to find it. Give both designs a recovery path before declaring a winner.

A new fixture shows an existing authenticated report list already exposes completed jobs. A run with the tab closed halfway retrieves the correct file through that list. Direct downloads still lack a resume mechanism.

**Return a short scorecard**

> Background jobs win on recovery. I evaluated both designs myself.
>
> | Round | Direct | Background |
> | --- | --- | --- |
> | Normal download | 2 s measured | End-to-end wait unknown |
> | Largest file | 52 s exceeds 30 s limit | Retrieved after reconnect in trial |
> | Support cost | Repeated starts likely | File cleanup cost unknown |
>
> Reopen the contest if direct downloads gain resume support. We haven't measured a reduction in support tickets.

If the list only shows job names, withdraw the win. A matched replay should close the tab midway and compare the downloaded file with the expected contents after reopening.

## Stop and hand off

**Finish with** the scorecard, authorship, deciding constraint and the condition for a different call. Pass the unresolved round to a prototype when necessary. Give an authorized implementation the winning mechanism and the adverse example it must preserve. End a contest-only request at the verdict.

## Verification checklist

- [ ] All entries answered the same decision and received the same workload.
- [ ] Shared authorship and any limits on independence are explicit.
- [ ] Each option had a fair defense against the same adverse case.
- [ ] Requirements were applied before preferences.
- [ ] Observed results, deductions and unknowns are distinguishable.
- [ ] A priority change or matched trial could explain a reversal.
- [ ] The call reflects all decisive gaps and stays within the authorized scope.
