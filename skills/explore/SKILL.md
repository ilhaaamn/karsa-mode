---
name: explore
description: >-
  Trace how an unfamiliar codebase turns a user action into a result. Use when locating an entry point, following data across modules or processes,
  identifying callers of a shared API, or deciding which implementation actually runs. Follow one distinguishable value from a public entry point to its final reader, checking runtime selection, writes, queues and fallbacks against a focused run.
  Return a source-anchored path, relevant history, observed runtime behavior and the best place to test a future change. Use debug once there is a specific failure to explain.
---

# Follow one real request

Map the current system. Leave diagnosis of a known failure and redesign for separate work.

**Start with** a user-visible operation or a question about a boundary and access to the checkout.

## Procedure

1. **Bound the search.** Phrase the question as an actor, action and observable effect. Record the checkout, target package and environment. For repository orientation, choose one representative operation per requested subsystem.

2. **Locate the runnable project.** Read local instructions, workspace manifests, build targets and the nearest test setup. Identify what launches the relevant process and which directories are generated, vendored or test-only.

3. **Anchor the entry point.** Search for the exact route, visible string, event or public symbol. Follow an actual caller through registrations and configuration. Record the file and symbol where the path becomes specific to this action.

4. **Track one value.** Pick a recognizable field. At each handoff note the prior value, transformation, next owner and side effect. Follow serialization, asynchronous consumers and persistence through to the code that reads the result.

5. **Check alternate paths.** Find the condition selecting the default, error or legacy branch. Inspect a nearby test and relevant history for why the branches exist. Separate current observations from historical rationale.

6. **Confirm the map.** Run a safe example or focused test using a distinctive value. Compare the observed result with the predicted path. Label edges established only by inspection and name how to observe them.

## Decision points

- **Several possible paths.** Start from a concrete caller and the actual build target. Resolve feature flags, registrations and dependency injection before assuming a matching function name proves reachability.
- **A queue or event interrupts the trace.** Connect producer and consumer through the payload contract, routing key and a safe correlation identifier. Distinguish acceptance from eventual completion.
- **History disagrees with code.** Record which version a decision described. Treat the live path and its original rationale as separate questions.

## Red flags

- **Search finds several plausible definitions.** Resolve the actual import, build target or runtime binding before naming an owner.
- **The trace ends at dispatch.** Locate the receiver and final reader, or mark the unobserved process boundary explicitly.
- **An old test contradicts the running target.** Check flags, revision and fixtures before treating the test as authoritative.

## Worked example

“Where does an export get its timezone?” Follow the selected timezone from the request into the queued payload. Compare that payload with the worker's formatter arguments. If the request includes a zone but the job contains only an account ID, inspect the account lookup and fallback. A useful map identifies the value at each boundary and a fixture where the worker and account zones differ.

## Completion

**Finish with** a short path from input to effect, file and symbol anchors, and the best place to test a change. Label inferred links. If runtime wiring is inaccessible, identify the configuration or trace needed to confirm it.

## Verification checklist

- [ ] The answer identifies the requested operation and applicable revision or configuration.
- [ ] Each important handoff has a file and symbol, or an explicit external boundary.
- [ ] Data transformations, state changes and alternate path conditions are visible.
- [ ] Observed behavior is distinguished from inference and historical intent.
- [ ] The map identifies the narrowest place to test a future change.
