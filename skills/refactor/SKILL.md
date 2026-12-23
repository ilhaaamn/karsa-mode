---
name: refactor
description: Simplify existing code when observable behavior and public contracts must stay stable.
---

# Remove complexity without changing the contract

Restructure a known behavior. Keep feature changes and bug fixes in a separate decision.

**Start with** a specific source of friction, callers and evidence of current behavior.

1. Inventory externally visible results, errors, ordering, side effects and timing guarantees. Add characterization examples for gaps, especially around unusual inputs.
2. Name the cost to remove. Follow two similar paths before merging them to check whether they change for the same reason. Prefer deleting indirection over creating a new extension point.
3. Make one reversible change at a time. Compare the same examples before and after and check all references, including configuration and dynamic consumers.
4. Inspect the diff for incidental semantic changes and remove obsolete paths only after confirming they have no remaining consumers.

**Finish with** a simpler implementation, what became easier and evidence of equivalence. If examples expose a defect or disagree on intended behavior, preserve it pending a separate decision.
