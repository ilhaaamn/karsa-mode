---
name: challenge
description: >-
  Use before implementing or committing to a proposed plan, architecture or dependency when assumptions may fail, alternatives are unexplored or a counterexample could reverse the decision.
  Compare plausible alternatives against the same constraints and return retain, revise or defer, with decisive risks, trade-offs and unresolved evidence.
  Use architect to design a chosen interface, review for an existing diff, or verify for an observed implementation claim.
---

# Try to overturn the decision

Examine a proposal on its merits. Review of an implemented diff is separate.

**Start with** the proposal, intended outcome, hard constraints and decision criteria.

```mermaid
flowchart TD
    A["State the strongest case"] --> B["Fix criteria and expose assumptions"] --> C["Try a counterexample"] --> D["Compare alternatives"] --> E["Retain, revise or decline"]
```

## Procedure

1. **Reconstruct the case for change.** State the desired outcome and strongest reason for this proposal. Identify which requirement would remain unsatisfied if nothing changed.

2. **Fix evaluation criteria.** List hard constraints, preferences, supported scale and failure modes. Give each criterion its evidence source. Establish what result would change the recommendation.

3. **Expose the assumptions.** Trace the proposal from input to outcome. Mark each unsupported transition, who controls it and what happens if it fails. Select the premise with the largest effect on the decision.

4. **Construct a counterexample.** Choose a plausible user, starting state and event order. Walk through the resulting behavior and identify the exact requirement it violates. Check existing safeguards that might disprove the objection.

5. **Compare on equal terms.** Run the same case through the status quo and a credible alternative. Include transition cost, steady-state operation, recovery and the cost of leaving the original problem unsolved.

6. **Decide what follows.** Recommend retain, revise or defer. Tie each serious objection to a mitigation or a bounded test with a threshold that would resolve it. Identify the residual cost after mitigation.

## Decision points

- **Write the reversal condition early.** Name the observation that would make you change your recommendation. If no plausible observation could do so, check whether the decision is already fixed by a requirement.
- **Keep alternatives fair.** Include the costs of maintaining the status quo and of operating the replacement. Apply the same scale, failure assumptions and staffing constraints to every option.
- **Rank objections.** Distinguish a violated requirement from an unmeasured concern and a matter of taste. Tie mitigations to a specific failure.

## Red flags

- **Only the preferred plan gets ideal conditions.** Use the same traffic, failure assumptions and staffing for all candidates.
- **A dramatic failure depends on an impossible state.** Validate the preconditions against the project and remove unsupported objections.
- **The recommendation survives every possible result.** Name the fixed requirement or identify a real reversal condition before calling this a comparison.

## Worked example

A proposal caches permissions for ten minutes. Ask how soon access revocation must take effect. Trace a user whose permission is removed immediately after a cache fill. If the agreed limit is one minute, the proposal fails that example. Compare shorter expiry and explicit invalidation under the same outage conditions before recommending a revision.

## Completion

**Finish with** a retain, revise or defer recommendation with decisive evidence, residual risk and a reversal condition. When a critical assumption is untested, propose a bounded experiment instead of declaring a winner.

## Verification checklist

- [ ] The proposal's strongest argument and the cost of doing nothing are represented fairly.
- [ ] Hard requirements and preferences are evaluated separately.
- [ ] The strongest counterexample has a reachable trigger, consequence and evidence.
- [ ] Alternative designs face the same scenario and constraints.
- [ ] The verdict states what would change it and how to resolve remaining uncertainty.
