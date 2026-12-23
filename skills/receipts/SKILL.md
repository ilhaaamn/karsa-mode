---
name: receipts
description: >-
  Use when the user asks for receipts, challenges a completion claim or wants to see exactly which evidence supports a statement. Match the claim to specific test results, logs, measurements or runtime observations on the relevant revision.
  Use verify to check revision, test selection and whether an observation could also occur if the claim were false. Reproduce the decisive case when safe and quote the smallest sanitized evidence that supports the verdict.
  Return a supported, contradicted or unproven verdict with the remaining gap. Keep the inquiry focused on the disputed claim.
---

# Show what actually happened

**Start with** an exact claim and its alleged support. Keep the audit scoped to that claim.

## Procedure

1. **Pin the disputed statement.** Keep its quantifiers, workload, environment and version. Split compound claims if their verdicts could differ.

2. **Locate the strongest evidence.** Use [verify](../verify/SKILL.md) to inspect the exact run, test selection, measurement or resulting state. Connect it to the claimed artifact or execution with a revision, identifier or distinctive value.

3. **Cross-examine the result.** Ask whether the same evidence could appear if the claim were false. Where permitted, run the smallest distinguishing check and capture the relevant observation.

4. **Give the verdict.** State supported, contradicted or unproven for each claim. Pair it with a command, reference or sanitized excerpt. Narrow the conclusion and name the missing observation when necessary.

## Red flags

- **The evidence belongs to another revision or environment.** Limit the claim to that context or obtain a matching run.
- **A success message is the only evidence of a side effect.** Check the actual record or downstream consumer before accepting it.

## Worked example

“The migration preserved every record.” Equal row counts allow a dropped row and a duplicate to cancel out. Ask for, or run where permitted, a comparison by stable identifiers and the fields that must survive. Report separately what the counts and the value comparison establish.

## Completion

**Finish with** a claim-to-evidence verdict and the strongest statement the evidence allows. If proof is missing, identify the specific observation needed. Never fill a gap with invented output.

## Verification checklist

- [ ] The original claim and its scope are intact.
- [ ] Each verdict is tied to a direct observation or a precise evidence gap.
- [ ] The cited material is attributable, reproducible where possible and safe to share.
