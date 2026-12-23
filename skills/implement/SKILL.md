---
name: implement
description: >-
  Use when a user requests an agreed feature or behavior change, such as adding an export filter, wiring an endpoint to its client or enforcing a validated input rule.
  Follow the real entry point, deliver small integrated increments and check acceptance, rejection and compatibility through the consumer.
  Use test-drive for explicit test-first red-green-refactor, debug for an unexplained defect, and refactor for behavior-preserving structural changes.
---

# Deliver one working slice at a time

A filter can appear in the client, pass server validation and still never reach the worker that produces the download. Start by identifying where a user can tell the work is complete. Choose a first case that would expose a disconnected step anywhere along that route.

**Start with** the requested outcome, accepted examples, repository guidance and the current worktree. Preserve work already in progress. Use existing contracts to settle routine decisions and surface choices that change what a caller can rely on.

## When to use

- “Add the agreed export filter to the API and client, with tests.” Own the path through the downloaded rows, including callers that omit the filter.
- “Make the importer return a line number on invalid input.” Carry the source location from parsing to the error a user sees. Check what the importer persists on failure.
- “Finish this partly wired preference.” Identify which parts already work. Start at the first gap and verify the saved preference survives the next read.

## When to skip

If the work is to decide which users may export, use `clarify` for that policy. If the behavior is settled and the request is for an executable specification developed test-first, let `test-drive` guide each edit. Use `debug` for an unexplained discrepancy between promised and observed behavior.

A request for a feasibility experiment can end with a measured result and disposable code. A request to implement carries the work through to its callers. Keep publishing, deployment and changes to live data within their own authorization.

```mermaid
flowchart TD
    A["Define observable completion"] --> B["Trace ownership and baseline"] --> C["Choose one complete case"] --> D["Implement at the responsible boundary"] --> E["Verify wider cases and inspect the diff"]
```

## Procedure

### 1. Describe completion in observable terms

Write down what a caller starts with, what it does and what changes afterward. Include a refusal and a prior behavior that has to survive. Skip a formal plan for a small edit if the request already supplies those distinctions.

```text
Given        Existing saved report R with three rows
Action       Request only open rows through the supported client
Result       The downloaded file contains the two open row IDs
Unchanged    R still includes the closed row when opened without a filter
Rejected     Unknown status produces the usual input error, no job queued
```

Check which details come from the request and which come from existing conventions. If stored definitions currently retain filters, changing that behavior affects repeat use. Inspect saved examples and existing callers before deciding. Pause only the part that depends on an unresolved product choice.

### 2. Trace the request and find the source of truth

Read project instructions and inspect modified, staged and untracked files. Follow a real caller from input capture through serialization, validation, permission checks, domain decisions, storage and readback. For asynchronous work, pick up the trace on the consumer side of the message. Locate the eventual user-visible effect.

Find the authoritative definition of each contract you need to change. A generated type can reveal who consumes a field, while the editable schema sits elsewhere. Identify the generator, its pinned version and the expected output files before editing. Inspect examples of how neighbors represent omitted, empty and invalid values.

Look for older consumers that receive new data. A new optional field can break a strict reader. Determine which side can safely change first, or whether compatibility needs a separate rollout decision.

### 3. Establish what works today

Run the closest existing check against the current tree and inspect which cases it actually selects. Record existing failures precisely enough to recognize them later. If the only passing test feeds a prebuilt response to a client, it cannot establish that a server constructs that response.

Try the requested action safely with distinguishable inputs. Include one value that should survive and one that should disappear. Check the output a real caller uses. A stale export can have the right row count and wrong identities.

If part of the behavior already exists, preserve the useful implementation. A missing option in one client may require exposing an existing API rather than introducing another server rule. Confirm the existing operation has the required semantics and access checks.

### 4. Pick the smallest complete case

Choose one request that reaches the changed decision and leaves a visible result. Write down the short chain of edits needed to support it. Delay new abstractions until a concrete second use shows which responsibility the two cases share.

For a selectable status, support one valid selection through the existing flow first. A menu, a type declaration and a query helper are intermediate results until the menu can select the rows. Prefer the project's existing transport, validation and persistence mechanisms. A new dependency needs a concrete capability the current stack lacks.

When work crosses a release boundary, test which combinations of old and new readers and writers can coexist. If the change requires a data migration, isolate that decision with `migrate`. Continue reversible work that leaves current readers functional.

### 5. Wire the rule through the responsible boundary

Edit the source of truth. Enforce permissions and invariants where the operation is accepted, even if the client also prevents invalid selections. Keep any new predicate inside the existing access scope. Pass the validated value through every relevant adapter and return results using the established success and error shapes.

Decide what a failure means at each write. If the operation creates a record and schedules work, inspect what happens when scheduling fails. Use the project's existing transaction or recovery mechanism. Avoid reporting success for missing work or triggering an automatic retry that could duplicate an effect.

Regenerate derived artifacts through the existing tools. Read unexpected changes before keeping them. A large unrelated diff may indicate a different generator version, input set or platform. Resolve that cause while preserving unrelated user edits.

### 6. Verify the case, then widen it

Exercise the new behavior through its entry point. Inspect the request, eventual response, stored effects and any downstream output relevant to the promise. Keep a regression case at the nearest stable interface that would detect the old behavior.

Run the closest negative and compatibility cases. Try the omitted option through an existing caller. For a rejection, inspect whether work was queued or state changed. For an empty result, verify a real empty response reaches the user without reviving a previous result.

When a check fails, compare it with the baseline. If the new path breaks a supported caller, repair the connection before adding more options. If the failure is independent, record the evidence and avoid drawing unrelated work into the patch.

### 7. Inspect the combined result

Revisit the requested examples. Check defaults, exported types, configuration, help text, generated references and documentation where they describe changed behavior. Remove temporary bypasses or fixtures you introduced. Run relevant integration checks and project commands against the complete set of edits.

Inspect new files as well as the tracked diff. Ask which requested effect each changed file enables. Investigate changes you cannot explain and separate your own unrelated churn. If a required environment is unavailable, run the closest supported substitute and state which connection it leaves untested.

## Common rationalizations

| Temptation | Better decision |
| --- | --- |
| “The server accepted it.” | Inspect the eventual artifact. A permissive parser can silently discard a new field. |
| “It is optional, so existing clients are safe.” | Check the wire representation. A client may serialize absence as an explicit empty value. |
| “We should redesign this module while we are here.” | Identify the specific behavior blocked by the current design. Keep other improvements separate. |
| “The old test expects something different.” | Determine whether the change intentionally replaces that promise or accidentally breaks a supported case. |

## Red flags

- **Only the new helper has a caller in tests.** Connect the actual entry point and observe it selecting the changed behavior.
- **A default changes historical requests.** Replay an old serialized example and check how omission is interpreted at every boundary.
- **The request fails after a partial write.** Inspect stored and queued effects before choosing rollback, recovery or an explicit partial result.
- **Generated files and their schema disagree.** Reproduce generation from the authoritative input and compare the output.
- **The feature works only with a local override.** Test the supported configuration and document any required setting.

## Worked example

> Add an optional date range to the activity export. Use calendar days in UTC, include both selected days and keep existing exports unchanged. Reject incomplete and reversed ranges.

Seed one account with these rows and a second account with a row inside the range. The existing client downloads all four rows for the first account. The new request selects April 2 through April 3.

| Row | UTC timestamp | Expected in download |
| --- | --- | --- |
| A | April 1 at 23:59:59 | No |
| B | April 2 at 00:00:00 | Yes |
| C | April 3 at 23:59:59.500 | Yes |
| D | April 4 at 00:00:00 | No |

The synchronous preview returns B and C. The downloaded export still contains A through D. Before changing the query, inspect the queued job. Its normalized options contain only the format. The worker reconstructs its query from those options, so the preview exercised a different path.

Change the job producer to preserve the validated dates. Use the same date conversion in both paths, with an inclusive start and an exclusive midnight following the last day. This includes C without assuming a particular storage precision. Keep the account restriction in the query. Run a job serialized before the change to verify omission still means all permitted rows.

An example delivery note might read as follows.

> Added the two date options to the client, schema and export worker. The local client-to-worker test downloaded B and C, excluded the second account and matched the preview. An older job and the unfiltered client each returned A through D. Incomplete and reversed ranges returned input errors with no queued job.
>
> Regenerated the client and updated its examples. The integration test used the local queue adapter. Delivery through the hosted queue remains untested.

## Stop and hand off

**Finish with** the integrated changes, evidence for each requested outcome and specific gaps. Name any unresolved compatibility choice and what it prevents. For a worker change, give `verify` the stored message and expected output so the remaining environment can exercise the same path.

If the requested work is complete, leave follow-up cleanup separate. If a necessary contract cannot be settled, preserve the working portion and identify exactly what remains disconnected. Avoid claiming a feature is available merely because its files exist.

## Verification checklist

- [ ] Every requested example reaches an implemented outcome or a named blocker.
- [ ] A public caller exercises the change through its eventual effect.
- [ ] Rejected input preserves the required state and an existing caller remains compatible.
- [ ] Schemas, generated files, configuration, tests and documentation agree where affected.
- [ ] Relevant checks ran against the combined result and outstanding failures have evidence.
- [ ] Unrelated work is preserved and temporary diagnostics or fixtures are absent from active paths.
