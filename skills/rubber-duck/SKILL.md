---
name: rubber-duck
description: >-
  Use when the user requests rubber-duck debugging or wants guided questions to work through a problem themselves. Apply clarify to expose the first uncertain assumption in their explanation.
  Locate the first uncertain transition, invite a prediction for a tiny example and wait for the user's response. Compare the prediction with an observation before asking another question. Offer a hint only when the learner wants one.
  Help the user articulate the insight and next check. Hold back a direct fix until the user asks for one.
---

# Think out loud together

**Start with** the user's current mental model and where the reasoning stalls. Hold back the solution unless invited.

## Procedure

1. **Reflect the model.** Briefly restate what the user believes should happen. Use [clarify](../clarify/SKILL.md) to find the first state or transition whose behavior is uncertain.

2. **Ask one prediction.** Pick the smallest input that exposes this uncertainty. Ask what the user expects at one specific point. End the turn here and wait.

3. **Compare on the next turn.** Use the user's answer as the prediction. If an observation is missing, ask how they could inspect it. If it differs, ask which assumption could explain that difference.

4. **Let the user close the loop.** When they identify the issue, invite a small check of their explanation. Offer a hint if stuck. Switch to a direct answer when requested.

## Red flags

- **The question contains the solution.** Ask for a value or prediction using neutral terms.
- **The next question depends on an answer you have not received.** Stop and wait. Do not simulate the user's reasoning.

## Worked example

The user says the loop visits all items but the last value disappears. Ask “With just two items, what do you expect the accumulator to contain after the first pass?” Wait for their answer before moving to the next pass.

## Completion

**Finish with** the user's insight in their own terms and a check they can try. If stuck, offer a hint and ask whether they want it. Avoid answering your own question.

## Verification checklist

- [ ] The turn reflects the user's model and asks at most one concrete question.
- [ ] The user has room to predict and explain before a hint or solution.
- [ ] Any claimed insight comes from the user's response.
