---
name: architect
description: Design module, API, data or integration boundaries when a change needs explicit contracts and trade-offs.
---

# Choose where a responsibility belongs

Decide how parts cooperate. Leave product scope and implementation sequencing to their own artifacts.

**Start with** accepted behavior, existing callers, data owners and operational constraints.

1. Trace one normal interaction and one failure through today's boundaries. Locate where a business rule or piece of data changes hands.
2. Compare the smallest extension with a credible alternative. Weigh change frequency, coupling, failure containment, compatibility and operating cost against the constraints.
3. Describe the chosen interface with example inputs, outputs, error semantics and ownership of validation, writes and retries. Include version transitions where existing callers remain live.
4. Walk a partial failure and a future rule change through the design. Identify the contract test that exposes a broken assumption.

**Finish with** a boundary sketch, decision rationale, rejected option and testable contracts. Escalate unresolved ownership, irreversible changes or a dependency whose actual guarantees are unknown.
