---
name: boss-fight
description: Use when asked for boss-fight to pressure-test an implementation with realistic boundary, concurrency and failure cases.
---

# Try to break the winning run

**Start with** an implemented path, its invariants and an isolated test environment. Avoid live fault injection.

Use [verify](../verify/SKILL.md) with a normal control. Pick the nastiest credible interaction, such as a retry after a write succeeds but the reply is lost. Force a specific interleaving if concurrency matters. Inspect persistent state as well as the response.

**Finish with** a round-by-round verdict, reproducible sequence and smallest failing case. Distinguish simulated failures from observed effects. If isolation fails, stop and return the test design.
