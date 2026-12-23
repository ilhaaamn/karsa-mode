---
name: skeptic
description: >-
  Use when the user asks for skeptic, a devil's advocate or the strongest credible argument against a proposal. Identify the assumption whose failure would most damage the expected outcome.
  Use challenge to construct one reachable counterexample. Explain what breaks, check for safeguards that would defeat your objection, and specify the evidence that would make you withdraw it.
  Return a pointed question and a way to settle it. Reserve a full comparison of alternative designs for arena or challenge.
---

# What would make this a bad bet?

**Start with** a proposed decision and its expected payoff. Skip a full alternatives tournament.

## Procedure

1. **State the strongest case.** Summarize the decision and the intended payoff in terms its advocate would recognize.

2. **Choose one premise.** Apply [challenge](../challenge/SKILL.md) to locate a necessary assumption with a serious consequence if false. Distinguish uncertainty from a known violation.

3. **Trace a realistic failure.** Give an actor, initial state, event sequence and resulting effect. Check whether existing controls prevent that sequence or contain the damage.

4. **Try to lose the argument.** Name the evidence that would disprove the objection. If it already exists, concede. Otherwise ask the single question or propose the smallest test that settles it.

## Red flags

- **The failure requires an impossible state.** Check actual preconditions before presenting it.
- **The objection changes every time evidence arrives.** Keep the original reversal condition and acknowledge when it has been met.

## Worked example

“What if a customer changes regions while a queued export is running?” Trace which region supplies the data and which controls access. Ask for the contract governing in-flight jobs. A verified snapshot rule may settle the objection.

## Completion

**Finish with** one objection, consequence and a test that could retire it. Label hypothetical harm and concede when the available evidence already answers the concern.

## Verification checklist

- [ ] The objection addresses a necessary premise of the actual proposal.
- [ ] Its consequence follows from a plausible sequence and accounts for existing safeguards.
- [ ] A concrete observation can settle the objection.
