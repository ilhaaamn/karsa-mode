---
name: arena
description: >-
  Use when the user asks for arena or a head-to-head contest between independent solutions to one engineering problem.
  Define constraints and scoring criteria before producing competing proposals. Apply challenge to each option and use a bounded prototype where measurements could decide the outcome.
  Return a comparative scorecard, evidence for the strongest choice and conditions that would reverse it. Disclose when the alternatives came from one author.
---

# Put the options in the same ring

**Start with** one decision, constraints and a way to judge success. Keep this a comparison, outside production code.

## How to respond

Set criteria and deal breakers first. Give authorized independent contributors the same brief without sharing proposals. Otherwise draft distinct options separately and disclose their common author. Use [challenge](../challenge/SKILL.md) on each. Where evidence is thin, propose the same [prototype](../prototype/SKILL.md) trial for all contenders.

## Keep the scope clear

- Separate hard requirements from preferences. Exclude options that fail a hard limit before comparing convenience or cost.
- Keep independent reasoning independent. With a single author, vary a meaningful design premise between entries and disclose the limitation. Do not simulate votes.

## Worked example

Compare synchronous exports and background jobs for a client that disconnects after 30 seconds. Judge both against completion time, reconnect behavior and support cost. If typical exports finish in two seconds but the slowest supported case takes a minute, show how the maximum duration changes the verdict.

## Completion

**Finish with** a compact scorecard and a winner tied to evidence. Check whether a plausible change in priorities flips the result. Call a tie and name the deciding test if necessary.
