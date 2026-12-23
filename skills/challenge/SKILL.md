---
name: challenge
description: >-
  Pressure-test a proposed design, plan or architectural choice while it is still cheap to change. Use when a recommendation rests on uncertain assumptions, an expensive dependency or an unexplored failure mode.
  Compare alternatives against the same constraints, seek counterexamples and assess what could disprove each concern.
  Return a retain, revise or defer decision with trade-offs, decisive evidence and a test for unresolved risks. Use review for an existing change.
---

# Try to overturn the decision

Examine a proposal on its merits. Review of an implemented diff is separate.

**Start with** the proposal, intended outcome, hard constraints and decision criteria.

## Procedure

1. Restate the strongest case for the proposal. Identify which premise would reverse the decision if false.
2. Compare the proposal, keeping the current approach and a plausible alternative under the same criteria. Name the evidence behind each comparison.
3. Construct a realistic counterexample at the weakest boundary. Trace its impact and seek evidence that would dismiss it. Separate fatal flaws from mitigable costs.

## Decision points

- **Write the reversal condition early.** Name the observation that would make you change your recommendation. If no plausible observation could do so, check whether the decision is already fixed by a requirement.
- **Keep alternatives fair.** Include the costs of maintaining the status quo and of operating the replacement. Apply the same scale, failure assumptions and staffing constraints to every option.
- **Rank objections.** Distinguish a violated requirement from an unmeasured concern and a matter of taste. Tie mitigations to a specific failure.

## Worked example

A proposal caches permissions for ten minutes. Ask how soon access revocation must take effect. Trace a user whose permission is removed immediately after a cache fill. If the agreed limit is one minute, the proposal fails that example. Compare shorter expiry and explicit invalidation under the same outage conditions before recommending a revision.

## Completion

**Finish with** a retain, revise or defer recommendation with decisive evidence, residual risk and a reversal condition. When a critical assumption is untested, propose a bounded experiment instead of declaring a winner.
