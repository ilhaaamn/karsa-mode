---
name: review
description: >-
  Assess a patch, branch or pull request independently against its requirements, architectural constraints and callers. Use to find introduced defects, broken compatibility, unnecessary complexity, missing coverage and unintended effects before merge.
  Trace concrete failure paths and challenge suspected issues with available evidence. Distinguish pre-existing debt from regressions and disclose the limits of self-review.
  Return prioritized, location-specific findings with impact and a way to confirm each one. Keep the patch unchanged during assessment.
---

# Read the change from the caller's side

Assess the patch and report findings. Leave remediation to a separate request.

**Start with** the intended outcome, base and candidate states including relevant untracked files, and project standards.

## Procedure

1. Establish the actual diff and scope. Derive expectations from requirements and callers before reading the author's conclusions. Use a fresh reviewer when authorized and valuable. Disclose self-review.
2. Follow changed contracts to consumers, data stores and failure paths. Check compatibility, authorization, resource ownership and whether complexity buys a required behavior.
3. Try to disprove suspected issues using surrounding code or a safe focused run. Check whether tests would catch the concrete failure. Distinguish introduced issues from older debt.
4. Rank findings by impact and likelihood. Give a location, triggering input, observed or predicted consequence and a minimal correction or check for each.

## Decision points

- **Choose the comparison.** Confirm the intended base, especially for stacked branches. Include relevant new files and generated changes. If the working tree mixes tasks, describe which hunks you evaluated.
- **Seek disconfirming evidence.** Inspect upstream validation, transaction boundaries, fallbacks and actual dependency versions. Discard a concern when a verified guard excludes the proposed input.
- **Calibrate findings.** A reachable data-loss path deserves more attention than local naming. Explain the mechanism and likely impact. Keep optional improvements separate from merge-blocking issues.

## Worked example

A patch moves notification delivery inside a transaction. Follow what happens when the write commits unsuccessfully after the message is sent. Look for deferred dispatch or an outbox. If neither intervenes, identify the new call site, show how a user could receive a link to a nonexistent record and suggest a forced commit-failure test.

## Completion

**Finish with** findings first, followed by coverage and limits. If none are substantiated, say so and name residual risks. Request a missing baseline when attribution depends on it.
