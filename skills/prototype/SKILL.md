---
name: prototype
description: Run a throwaway experiment when an uncertain technical or product assumption could change a decision.
---

# Buy one decision with a small experiment

Test feasibility in isolation. Production integration and polish belong elsewhere.

**Start with** a falsifiable question, realistic example, time budget and decision threshold.

1. Predict a result for each option before building. Choose a control and one outcome that distinguishes the options, such as whether edits survive a reconnect.
2. Use a temporary location and synthetic inputs. Preserve just the boundary under question. Record versions and substitutions that could bias the result.
3. Exercise the control, the proposed path and a challenging case under comparable conditions. Stop when the threshold is resolved or the budget runs out.

**Finish with** the observation, a reproduce recipe, a proceed or abandon decision or an explicit inconclusive result. Account for temporary artifacts. Seek authorization before touching live systems or retaining experimental code in the product.
