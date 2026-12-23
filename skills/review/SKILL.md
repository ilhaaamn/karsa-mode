---
name: review
description: Independently evaluate an existing diff against requirements and architecture when a change needs a second assessment.
---

# Read the change from the caller's side

Assess the patch and report findings. Leave remediation to a separate request.

**Start with** the intended outcome, base and candidate states including relevant untracked files, and project standards.

1. Establish the actual diff and scope. Derive expectations from requirements and callers before reading the author's conclusions. Use a fresh reviewer when authorized and valuable. Disclose self-review.
2. Follow changed contracts to consumers, data stores and failure paths. Check compatibility, authorization, resource ownership and whether complexity buys a required behavior.
3. Try to disprove suspected issues using surrounding code or a safe focused run. Check whether tests would catch the concrete failure. Distinguish introduced issues from older debt.
4. Rank findings by impact and likelihood. Give a location, triggering input, observed or predicted consequence and a minimal correction or check for each.

**Finish with** findings first, followed by coverage and limits. If none are substantiated, say so and name residual risks. Request a missing baseline when attribution depends on it.
