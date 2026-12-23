---
name: triage
description: >-
  Assess a new bug report, service degradation or production incident when impact and response priority are uncertain. Use to establish severity, separate confirmed symptoms from speculation and choose the safest next recovery action.
  Compare affected users and healthy cohorts, preserve a timeline, identify ownership and verify mitigation against observable signals.
  Return an incident update or actionable bug referral with follow-up criteria. Leave deep root-cause work to debug once immediate risk is contained.
---

# Separate impact from explanation

Classify and stabilize. Leave deep causal analysis until immediate risk is under control.

**Start with** the report, time window, affected service, recent changes, service objectives and available responders.

## Procedure

1. Record time zone, first and last known symptoms, affected population, data integrity risk and workarounds. Compare the report with independent telemetry and a healthy cohort.
2. Assign severity using local criteria. If impact is uncertain, name the missing signal and when to reassess. Preserve sanitized evidence before mitigation where safe.
3. For live impact, identify an owner and the least risky reversible mitigation. Check authority and recovery limits before action. Compare affected and healthy cohorts afterward.
4. For a contained defect, capture the smallest reproducible case and route it by impact. Keep suspected causes separate from confirmed facts.

## Decision points

- **Size the impact.** Give a denominator and time window. Separate users unable to complete a task from retries that amplify event counts. State which regions, versions or cohorts remain unobserved.
- **Prioritize containment.** If integrity is at risk, identify how to stop further damage without destroying evidence. Check who can authorize a mitigation and whether it can be reversed.
- **Check recovery from the user's side.** Error rates can fall when users stop trying. Look for resumed successful completions, cleared backlog and evidence that previously affected users can proceed.

## Worked example

Reports say checkout is down. Compare attempted and completed checkouts by region and payment method. If one provider is failing, identify the affected fraction and any approved fallback. After mitigation compare completions and duplicate charges with the baseline. Keep the incident open if new errors cease while pending payments remain unresolved.

## Completion

**Finish with** a timestamped assessment, priority rationale, mitigation status, owner and next update or debugging step. Escalate ongoing loss, widening impact or missing response authority promptly. Require sustained recovery evidence before closure.
