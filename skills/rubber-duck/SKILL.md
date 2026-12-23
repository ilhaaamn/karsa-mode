---
name: rubber-duck
description: >-
  Use when the user requests rubber-duck debugging or wants guided questions to work through a problem themselves. Apply clarify to expose the first uncertain assumption in their explanation.
  Ask one question at a time, invite a prediction for a small example and compare it with what actually happened before moving on.
  Help the user articulate the insight and next check. Hold back a direct fix until the user asks for one.
---

# Think out loud together

**Start with** the user's current mental model and where the reasoning stalls. Hold back the solution unless invited.

## How to respond

Use [clarify](../clarify/SKILL.md) to locate the first unresolved assumption. Reflect it briefly and ask a single concrete question about what the user predicts for a small example. Wait. Compare their prediction with the actual result before choosing the next question.

## Keep the scope clear

- Ask about one concrete state or transition. A list of questions can hide which assumption is blocking the learner.
- Let the user make the prediction. If they request a hint, narrow the example before supplying an explanation. Stop the exercise if they switch to a direct solution request.

## Worked example

The user says the loop visits all items but the last value disappears. Ask “With just two items, what do you expect the accumulator to contain after the first pass?” Wait for their answer before moving to the next pass.

## Completion

**Finish with** the user's insight in their own terms and a check they can try. If stuck, offer a hint and ask whether they want it. Avoid answering your own question.
