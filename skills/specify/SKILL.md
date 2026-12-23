---
name: specify
description: >-
  Translate agreed requirements into a specification that an implementer and tester can interpret the same way. Use before building a feature, changing a public contract or formalizing acceptance criteria from a discussion.
  Convert each decision into an identifiable acceptance case with actor, prerequisites, action, observable result, forbidden effects and a verification method. Include boundary and rejection examples, compatibility constraints and unresolved questions without inventing policy.
  Deliver a bounded spec with traceable examples, verification methods and open decisions. Leave task sequencing to decompose.
---

# Turn intent into observable outcomes

Define what the change must accomplish. Leave task ordering and internal module design open unless already constrained.

**Start with** agreed decisions, affected actors, existing contracts and known exclusions.

## Procedure

1. **Gather approved inputs.** Find decisions, contracts, actual examples and relevant project vocabulary. Record their authority. Mark any unresolved interpretation that could change an acceptance outcome.

2. **Describe the behavior change.** State the affected actor, current limitation and intended outcome. Name supported entry points, explicit exclusions and behavior existing clients must retain.

3. **Write the normal case.** Assign a stable criterion ID. Describe initial state, one action, visible response and resulting state. Supply a concrete input and expected output that a tester could use independently.

4. **Derive boundary cases.** Vary one condition at a time. Try equality at each limit, missing input, unauthorized access, duplicate submission and interruption where applicable. Specify which effects must never occur.

5. **Make constraints testable.** Attach units, load, environment, observation window and success threshold to performance or reliability targets. State the source for each limit and leave undecided numbers open.

6. **Map proof and reconcile.** Give every criterion a test, inspection or live observation. Walk overlapping rules against the same example. Resolve precedence or identify the blocked criteria. Remove requirements unsupported by the agreed scope.

## Decision points

- **State the observable boundary.** Identify what a user, API client or operator can observe. Specify required side effects and state that must remain unchanged. Avoid inventing storage or UI details unless they are constraints.
- **Make limits measurable.** Attach units, workload, observation point and comparison rule. If a target is missing, keep it open instead of choosing a convenient number.
- **Check consistency.** Apply two acceptance criteria to the same borderline input. If both apply and prescribe different results, resolve precedence before marking them ready.

## Red flags

- **A criterion says fast, intuitive or reliable.** Ask what change the user could observe and under which conditions they would reject it.
- **A rejection describes only the error message.** Specify whether records, notifications and permissions must remain unchanged.
- **An example decides an unapproved policy.** Label it as a proposal and separate it from requirements ready to implement.

## Worked example

For a resend action, AC1 could require one new invitation for an expired link. AC2 could require a denied response and zero mail for an unauthorized actor. Verify mail count in a controlled outbox as well as the response. Now consider an unauthorized actor using an expired link. State which rule takes precedence and whether revealing expiry is permitted.

## Completion

**Finish with** a scoped spec with acceptance examples, compatibility constraints and open issues. It is ready for implementation when a tester can distinguish success from failure without inventing policy.

## Verification checklist

- [ ] Actors, entry points, exclusions and compatibility expectations are explicit.
- [ ] Every accepted outcome has a stable ID, example and method of verification.
- [ ] Boundary, rejection and interruption cases specify allowed and forbidden effects where relevant.
- [ ] Quantitative limits identify units, conditions and authority.
- [ ] Overlapping rules either agree or name a decision blocking implementation.
