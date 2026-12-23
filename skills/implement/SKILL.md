---
name: implement
description: >-
  Build a complete feature or behavior change from a clear request, acceptance example or agreed specification. Use when the work spans existing code, callers, tests, configuration or documentation and needs a working result.
  Start from an accepted input and expected effect. Trace callers, capture current behavior, implement the smallest complete path through validation, state and output, then exercise it through the public entry point. Check that an existing caller still works and failures leave the promised state.
  Return integrated changes with evidence for the requested outcomes and any remaining gaps. Investigate unexplained failures before coding a guessed fix.
---

# Deliver one working slice at a time

Own the change through integration. Keep unrelated cleanup and unsettled product decisions out of the patch.

**Start with** the requested behavior, acceptance examples, repository guidance and the current worktree.

## Procedure

1. **Define the first deliverable.** Translate the request into a short list of input, action and expected result triples. Include a rejected action and a behavior that must stay unchanged. Resolve consequential ambiguity before coding that part.

2. **Inventory the current path.** Read project instructions and inspect local changes. Trace a representative caller to validation, business rules, persistence, return value and downstream consumers. Identify the owner of each affected contract and generated output.

3. **Establish a baseline.** Run the closest existing check. Record pre-existing failures and inspect fixtures to see which boundaries they substitute. Decide what observation would prove the requested behavior through the real caller.

4. **Select one complete increment.** Pick a case that can be exercised end to end. List only the layers required for that case. Reuse current validation, error conventions and integration points before adding a new abstraction or dependency.

5. **Make the change.** Edit the authoritative source, enforce permissions and invariants at the responsible boundary, propagate results and handle rejection or partial failure. Update callers and regenerate derived artifacts through existing tools.

6. **Prove this increment.** Exercise the new case using distinguishable data and inspect the visible result and state. Exercise the negative case and an unchanged caller. Add a durable test that distinguishes the old behavior. Resolve failures before adding another increment.

7. **Close the remaining scope.** Repeat for each acceptance example. Revisit default values, exported types, configuration, documentation, compatibility and supported environments. Confirm no placeholder or test double remains in an active path.

8. **Inspect the integrated change.** Run applicable integration and project checks against the combined result. Inspect all changed and new files, including generated differences. Remove only your own temporary work. Report gaps against the original list.

## Decision points

- **Choose the first slice.** Find a representative input that reaches the changed boundary and produces an observable effect. A new function with no caller is usually an intermediate step. Connect it before broadening scope.
- **Preserve the contract.** Check omitted values, old configuration and error responses as carefully as the new case. For generated files, change the source and use the project's existing regeneration process.
- **Manage discoveries.** Fix adjacent defects that prevent the requested behavior. Record independent cleanup separately. If a check fails, compare with the baseline before attributing it to the change.

## Red flags

- **Only the new helper is exercised.** Invoke the real caller and verify it selects the new path with the expected arguments.
- **A new default silently changes old requests.** Replay a request that omits the new field. Preserve the previous contract or obtain a compatibility decision.
- **An error response follows a partial write.** Inspect persisted state and downstream effects. Add a failure case before choosing rollback, compensation or an explicit partial-success result.
- **The diff includes changes without an acceptance example.** Trace them to a required dependency or remove your unrelated edits without touching the user's work.

## Worked example

To add an optional date filter, start with one bounded request through the public entry point. Prove a record outside the range disappears, then try a record exactly at the boundary. Exercise an invalid range and confirm the original unfiltered call still returns the same records. Update the client and documentation if they expose the parameter.

## Completion

**Finish with** the working changes, outcomes demonstrated and remaining gaps. If a new requirement would break compatibility or a necessary environment is missing, isolate that part and explain the unresolved decision or test.

## Verification checklist

- [ ] Every requested behavior maps to an implemented path and an observed result or explicit blocker.
- [ ] The public entry point reaches the change and dependent callers understand its output.
- [ ] A rejected operation and an unchanged caller behave as intended.
- [ ] Required configuration, generated artifacts, tests and documentation agree with the new contract.
- [ ] Final checks ran against the combined change and outstanding failures have evidence.
- [ ] The diff preserves unrelated edits and contains no temporary credentials, diagnostics or fixtures in live paths.
