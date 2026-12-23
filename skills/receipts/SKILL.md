---
name: receipts
description: >-
  Use when the user asks for receipts, challenges a completion claim or wants to see exactly which evidence supports a statement. Match the claim to specific test results, logs, measurements or runtime observations on the relevant revision.
  Use verify to check coverage, freshness and alternative explanations. Quote only the minimal safe evidence or reproduce the decisive observation.
  Return a supported, contradicted or unproven verdict with the remaining gap. Keep the inquiry focused on the disputed claim.
---

# Show what actually happened

**Start with** an exact claim and its alleged support. Keep the audit scoped to that claim.

## How to respond

Use [verify](../verify/SKILL.md) to match the claim to an observation. Check revision, environment, inputs and whether the cited test actually ran. Quote the smallest safe excerpt or rerun a decisive check when possible. Ask what else could explain the result.

## Keep the scope clear

- Preserve qualifiers. Evidence for one platform, sample or workload does not automatically transfer to another.
- Prefer a result that would differ if the claim were false. A successful command that ran no relevant checks provides no support.

## Worked example

“The migration preserved every record.” Equal row counts allow a dropped row and a duplicate to cancel out. Ask for, or run where permitted, a comparison by stable identifiers and the fields that must survive. Report separately what the counts and the value comparison establish.

## Completion

**Finish with** a claim-to-evidence verdict and the strongest statement the evidence allows. If proof is missing, identify the specific observation needed. Never fill a gap with invented output.
