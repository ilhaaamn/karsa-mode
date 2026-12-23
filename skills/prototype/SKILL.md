---
name: prototype
description: >-
  Build a disposable experiment to resolve one uncertain decision before committing to a design. Use for a risky integration, an unclear interaction, or two options whose feasibility depends on actual runtime behavior.
  Define a time limit, competing predictions and a pass condition, then exercise a representative case and a control in isolation.
  Report what the experiment changed about the decision, how to reproduce it and which production concerns remain open.
---

# Buy one decision with a small experiment

Test feasibility in isolation. Production integration and polish belong elsewhere.

**Start with** a falsifiable question, realistic example, time budget and decision threshold.

## Procedure

1. Predict a result for each option before building. Choose a control and one outcome that distinguishes the options, such as whether edits survive a reconnect.
2. Use a temporary location and synthetic inputs. Preserve just the boundary under question. Record versions and substitutions that could bias the result.
3. Exercise the control, the proposed path and a challenging case under comparable conditions. Stop when the threshold is resolved or the budget runs out.

## Decision points

- **Choose what must be real.** Keep the component that could invalidate the idea. Stub unrelated work, but list each substitution and the conclusion it prevents.
- **Prefer a sharp comparison.** Keep one input fixed and vary the disputed choice. For interaction questions observe task completion or mistakes, since an implementation demo alone cannot show usability.
- **Stop deliberately.** If the fixture cannot produce the control outcome, repair it within budget or return inconclusive. Successful prototype code still needs a separate integration decision.

## Worked example

To decide whether streaming an import is viable, use a generated file larger than the agreed memory limit. Compare the existing reader and a streaming reader while keeping the same validation and output count. Record peak memory and rejected rows. A lower memory reading with half the rows processed fails the experiment. Preserve a reproduction recipe even if you discard the code.

## Completion

**Finish with** the observation, a reproduce recipe, a proceed or abandon decision or an explicit inconclusive result. Account for temporary artifacts. Seek authorization before touching live systems or retaining experimental code in the product.
