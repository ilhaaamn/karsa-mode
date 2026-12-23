---
name: specify
description: >-
  Translate agreed requirements into a specification that an implementer and tester can interpret the same way. Use before building a feature, changing a public contract or formalizing acceptance criteria from a discussion.
  Define actors, scope, exclusions, constraints and observable outcomes for successful, rejected and interrupted actions.
  Deliver a bounded spec with traceable examples, verification methods and open decisions. Leave task sequencing to decompose.
---

# Turn intent into observable outcomes

Define what the change must accomplish. Leave task ordering and internal module design open unless already constrained.

**Start with** agreed decisions, affected actors, existing contracts and known exclusions.

## Procedure

1. Describe the problem with a concrete before and after. Name the supported users, entry points and explicit non-goals.
2. Assign stable identifiers to outcomes. For each, give starting state, action, observable result and an appropriate way to check it. Include a rejected or interrupted action and required unchanged state.
3. Quantify material limits with units and conditions. Trace each constraint to a decision or source. Keep estimates separate from commitments.
4. Walk the examples against existing clients and edge cases. Send conflicting expectations back for clarification.

## Decision points

- **State the observable boundary.** Identify what a user, API client or operator can observe. Specify required side effects and state that must remain unchanged. Avoid inventing storage or UI details unless they are constraints.
- **Make limits measurable.** Attach units, workload, observation point and comparison rule. If a target is missing, keep it open instead of choosing a convenient number.
- **Check consistency.** Apply two acceptance criteria to the same borderline input. If both apply and prescribe different results, resolve precedence before marking them ready.

## Worked example

For a resend action, AC1 could require one new invitation for an expired link. AC2 could require a denied response and zero mail for an unauthorized actor. Verify mail count in a controlled outbox as well as the response. Now consider an unauthorized actor using an expired link. State which rule takes precedence and whether revealing expiry is permitted.

## Completion

**Finish with** a scoped spec with acceptance examples, compatibility constraints and open issues. It is ready for implementation when a tester can distinguish success from failure without inventing policy.
