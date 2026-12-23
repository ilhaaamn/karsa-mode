---
name: triage
description: >-
  Assess a new bug report, service degradation or production incident when impact and response priority are uncertain. Use to establish severity, separate confirmed symptoms from speculation and choose the safest next recovery action.
  Determine who is affected, how many attempts and completions changed, and whether data is at risk. Compare a healthy cohort, identify the authorized owner and monitor actual recovery before closing. Route a contained defect with a minimal reproducer.
  Return an incident update or actionable bug referral with follow-up criteria. Leave deep root-cause work to debug once immediate risk is contained.
---

# Separate impact from explanation

Classify and stabilize. Leave deep causal analysis until immediate risk is under control.

**Start with** the report, time window, affected service, recent changes, service objectives and available responders.

## Procedure

1. **Open a timeline.** Record report time and zone, last known healthy time, first observed symptom, affected operation and evidence source. Identify ongoing harm, potential data loss or active exposure and escalate immediately through the authorized process when required.

2. **Measure impact.** Count distinct affected users or operations against total eligible activity. Compare a healthy region, version or earlier window. Separate retries from unique failures. State who may be invisible to the available telemetry.

3. **Classify and assign.** Apply local severity criteria with a rationale. Name the response owner, update cadence and next reassessment. If impact is contained, capture reproduction steps, expected and actual outcomes, workaround and priority for a bug referral.

4. **Preserve distinguishing evidence.** Retain sanitized timestamps, revision and aggregate signals before mitigation where safe. Separate observed facts from likely causes. Compare recent changes against unaffected users before attributing blame.

5. **Choose containment.** Compare reversible measures by time to relief, affected scope, side effects and reversal plan. Confirm ownership and authority before acting. Record exactly what changed and when. Avoid replaying operations whose outcome is uncertain.

6. **Check recovery.** Compare new attempts, successful completions, latency, outstanding work and integrity signals against the healthy baseline. Verify previously affected users can proceed. Account for delayed or duplicated effects separately.

7. **Publish the assessment within scope.** Prepare the status, impact, mitigation, confidence, open risks and next update. Require sustained evidence before closure. Route deeper diagnosis and follow-up prevention to named owners when known.

## Decision points

- **Size the impact.** Give a denominator and time window. Separate users unable to complete a task from retries that amplify event counts. State which regions, versions or cohorts remain unobserved.
- **Prioritize containment.** If integrity is at risk, identify how to stop further damage without destroying evidence. Check who can authorize a mitigation and whether it can be reversed.
- **Check recovery from the user's side.** Error rates can fall when users stop trying. Look for resumed successful completions, cleared backlog and evidence that previously affected users can proceed.

## Red flags

- **Errors vanished along with all requests.** Check traffic at upstream boundaries and successful completions. Keep status unknown or impaired until meaningful activity returns.
- **A deployment occurred near the first failure.** Treat timing as a lead. Compare cohort exposure and other changes before assigning cause.
- **A proposed replay may duplicate charges or writes.** Check authoritative outcomes and duplicate protection before any retry.
- **There is no owner for ongoing harm.** Escalate through the agreed response path and record the unresolved ownership.

## Worked example

Reports say checkout is down. Compare attempted and completed checkouts by region and payment method. If one provider is failing, identify the affected fraction and any approved fallback. After mitigation compare completions and duplicate charges with the baseline. Keep the incident open if new errors cease while pending payments remain unresolved.

## Completion

**Finish with** a timestamped assessment, priority rationale, mitigation status, owner and next update or debugging step. Escalate ongoing loss, widening impact or missing response authority promptly. Require sustained recovery evidence before closure.

## Verification checklist

- [ ] The timeline distinguishes report, onset, intervention and observation times.
- [ ] Impact has a population, denominator, time window and explicit blind spots.
- [ ] Severity and immediate priority follow observed consequences.
- [ ] For active incidents, mitigations have authority, an owner and measurable results or a clear pending status.
- [ ] Recovery claims include successful completions and prior backlog or integrity checks.
- [ ] The next update or bug referral includes the evidence needed to continue.
