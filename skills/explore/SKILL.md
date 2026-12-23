---
name: explore
description: >-
  Trace how an unfamiliar codebase turns a user action into a result. Use when locating an entry point, following data across modules or processes,
  identifying callers of a shared API, or checking which implementation runs under a particular configuration.
  Return a source-anchored path, relevant history, observed runtime behavior and the best place to test a future change. Use debug once there is a specific failure to explain.
---

# Follow one real request

Map the current system. Leave diagnosis of a known failure and redesign for separate work.

**Start with** a user-visible operation or a question about a boundary and access to the checkout.

## Procedure

1. Read local instructions, manifests and test entry points. Locate the public entry by searching for a visible string, route or caller. Check for generated sources before following definitions.
2. Follow a representative input through dispatch, transformations, state changes and the returned result. Mark process boundaries and conditions that select a different path.
3. Run a safe example or an existing focused test. Compare what executes with the static path. Use nearby changes and decision records to explain surprising conventions.

## Decision points

- **Several possible paths.** Start from a concrete caller and the actual build target. Resolve feature flags, registrations and dependency injection before assuming a matching function name proves reachability.
- **A queue or event interrupts the trace.** Connect producer and consumer through the payload contract, routing key and a safe correlation identifier. Distinguish acceptance from eventual completion.
- **History disagrees with code.** Record which version a decision described. Treat the live path and its original rationale as separate questions.

## Worked example

“Where does an export get its timezone?” Follow the selected timezone from the request into the queued payload. Compare that payload with the worker's formatter arguments. If the request includes a zone but the job contains only an account ID, inspect the account lookup and fallback. A useful map identifies the value at each boundary and a fixture where the worker and account zones differ.

## Completion

**Finish with** a short path from input to effect, file and symbol anchors, and the best place to test a change. Label inferred links. If runtime wiring is inaccessible, identify the configuration or trace needed to confirm it.
