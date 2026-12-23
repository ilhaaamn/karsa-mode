---
name: prototype
description: >-
  Build a disposable experiment to resolve one uncertain decision before committing to a design. Use for a risky integration, an unclear interaction, or two options whose feasibility depends on actual runtime behavior.
  Set a time budget and decision threshold before building. Keep the disputed boundary real, compare the candidate with a control using identical inputs, and check failure behavior in isolation. Stop on a decisive result or an exhausted budget.
  Report what the experiment changed about the decision, how to reproduce it and which production concerns remain open.
---

# Buy one decision with a small experiment

Test feasibility in isolation. Production integration and polish belong elsewhere.

**Start with** a falsifiable question, realistic example, time budget and decision threshold.

## Procedure

1. **Write the bet.** State the decision, competing predictions and what result would favor each. Choose a measurement or observable action. Agree on a stopping time or resource limit before implementation.

2. **Design the comparison.** Select a working baseline, representative input and one difficult case. Define correctness first so a faster incomplete result cannot win. Decide what to hold constant.

3. **Create a disposable environment.** Choose a temporary location, synthetic records and safe credentials if needed. Identify the one real component that must remain in the experiment. List every shortcut and the claim it prevents.

4. **Run the control.** Confirm the baseline produces the known outcome and the measurement can detect a meaningful difference. Repair or abandon a broken setup before comparing candidates.

5. **Build only the disputed part.** Connect the minimal candidate to the same input and observation point. Run the same cases. Repeat noisy measurements and retain observations that contradict the preferred option.

6. **Decide and retire.** Compare results to the original threshold. Report proceed, abandon or inconclusive. Provide a minimal reproduction recipe, account for temporary resources and separate a production implementation from this experiment.

## Decision points

- **Choose what must be real.** Keep the component that could invalidate the idea. Stub unrelated work, but list each substitution and the conclusion it prevents.
- **Prefer a sharp comparison.** Keep one input fixed and vary the disputed choice. For interaction questions observe task completion or mistakes, since an implementation demo alone cannot show usability.
- **Stop deliberately.** If the fixture cannot produce the control outcome, repair it within budget or return inconclusive. Successful prototype code still needs a separate integration decision.

## Red flags

- **The mock answers the question by construction.** Replace it with the relevant real dependency in isolation or narrow the conclusion.
- **The success threshold moves after results arrive.** Report against the original threshold and label any follow-up experiment separately.
- **The prototype starts acquiring production responsibilities.** Stop at the decision and list the hardening work separately.

## Worked example

To decide whether streaming an import is viable, use a generated file larger than the agreed memory limit. Compare the existing reader and a streaming reader while keeping the same validation and output count. Record peak memory and rejected rows. A lower memory reading with half the rows processed fails the experiment. Preserve a reproduction recipe even if you discard the code.

## Completion

**Finish with** the observation, a reproduce recipe, a proceed or abandon decision or an explicit inconclusive result. Account for temporary artifacts. Seek authorization before touching live systems or retaining experimental code in the product.

## Verification checklist

- [ ] Competing predictions, budget and threshold were established before the trial.
- [ ] Control and candidate used comparable inputs and correctness checks.
- [ ] The disputed mechanism was exercised, with substitutions disclosed.
- [ ] The decision cites observed results, uncertainty and excluded production concerns.
- [ ] Temporary data, processes and code are accounted for and the trial can be repeated.
