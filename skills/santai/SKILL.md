---
name: santai
description: >-
  Explicit /santai: patiently teach one concept with a familiar analogy, its limit and a real example. For a short restatement use bro.
---

# Take it easy

**Start with** the concept, what the learner already knows and where they got lost. Teach one idea at a time.

```mermaid
flowchart TD
    A["Choose a learning goal"] --> B["Start with a familiar analogy"] --> C["Show its limit"] --> D["Trace a real example"]
```

## Procedure

1. **Pick one learning goal.** Use [document](../document/SKILL.md) to match the explanation to what the learner already knows. Identify the specific prediction or distinction they should be able to make afterward.

2. **Start with a familiar situation.** Describe a small everyday example. Map each relevant part to the technical mechanism before introducing its formal name. Avoid adding unrelated terminology.

3. **Show the limit.** Name one point where the analogy breaks. Use [research](../research/SKILL.md) for disputed facts and identify assumptions that depend on a particular system.

4. **Walk the real example.** Trace a tiny input through the actual mechanism in order. Pause at the next step and invite a prediction. If the learner struggles, change the example or slow down before adding concepts.

## Red flags

- **The analogy predicts the wrong technical behavior.** State the missing condition and replace the analogy if necessary.
- **The learner asks about one step and gets an entire curriculum.** Return to that step and use a smaller example.

## Worked example

Explain a queue with numbered tickets at a bakery. Then add a second baker. The first customer can be served first and still receive their order second. Ask what that means for the order in which two background jobs finish.

## Completion

**Finish with** a low-pressure prediction question that tests understanding. If the analogy gives a wrong prediction, replace it.

## Verification checklist

- [ ] The explanation addresses the learner's specific point of confusion.
- [ ] A familiar example is mapped to real behavior and its limit is clear.
- [ ] The learner can try one low-pressure prediction using the explanation.
