---
name: specify
description: Write a testable specification when agreed intent needs bounded scope and acceptance criteria.
---

# Turn intent into observable outcomes

Define what the change must accomplish. Leave task ordering and internal module design open unless already constrained.

**Start with** agreed decisions, affected actors, existing contracts and known exclusions.

1. Describe the problem with a concrete before and after. Name the supported users, entry points and explicit non-goals.
2. Assign stable identifiers to outcomes. For each, give starting state, action, observable result and an appropriate way to check it. Include a rejected or interrupted action and required unchanged state.
3. Quantify material limits with units and conditions. Trace each constraint to a decision or source. Keep estimates separate from commitments.
4. Walk the examples against existing clients and edge cases. Send conflicting expectations back for clarification.

**Finish with** a scoped spec with acceptance examples, compatibility constraints and open issues. It is ready for implementation when a tester can distinguish success from failure without inventing policy.
