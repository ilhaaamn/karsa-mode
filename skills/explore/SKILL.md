---
name: explore
description: >-
  Use when learning an unfamiliar repository, tracing where a value comes from, locating entry points or identifying which caller, configuration or implementation is active.
  Trace source, runtime and relevant history to produce a file-and-symbol map, data flow and the narrowest place to inspect or change.
  Choose debug for a known incorrect result, recall to reconstruct a previous session, or research for external facts.
---

# Follow one action all the way to its reader

Two functions can have the right name, accept the same arguments and produce identical output for the default fixture. Only one might ship. A useful map explains how to tell them apart and which part of the result each component controls.

## When to use

- “Where does the delivery window in this message come from?” Follow the displayed value back to its producer, then trace a specific example forward.
- “Who still calls the old parser?” Start at the public contract and account for direct calls, registrations and consumers beyond the checkout.
- “I'm new here. How does an edit get saved?” Locate the runnable project and follow a representative edit from the interaction through a fresh read.

## When to skip

A known failure with a request for causation belongs in `debug`. Use `recall` when the deliverable is a reconstruction of past decisions and which ones survived. An inventory of every directory usually obscures a question about one behavior. If broad orientation is requested, cover the requested subsystems with short representative paths and identify their shared boundaries.

**Start with** the question, checkout, target build and an example input or observable result. Establish whether the user wants the current working tree, a released revision or a particular running environment. Keep local edits intact.

```mermaid
flowchart TD
    A["Define the trace endpoint"] --> B["Identify executable inputs and caller"] --> C["Follow one value across boundaries"] --> D["Compare the alternate path"] --> E["Challenge the map"]
```

## Procedure

### 1. Decide what would count as the end of the trace

Write down who acts, what they do and what they can observe. “How does search work?” might end at candidate selection, result ordering or highlighted text. Use the example or nearest caller to choose a useful endpoint. If multiple interpretations remain, state the one you followed and its limit.

```text
Actor          Editor returning after a reload
Action         Rename a draft from Oak to Larch
Endpoint       Title shown by a fresh page load
Discriminator  Fresh load reads Larch even after the editor process exits
```

An optimistic title change ends a different trace. For an asynchronous operation, decide whether the question concerns acceptance, completion or delivery. Keep those observations separate even when the happy path makes them appear simultaneous.

### 2. Identify the executable and its inputs

Read project guidance and the nearest manifest, workspace target, startup code and test configuration. In a repository with several applications, work from the command that launches the relevant application back to its entry module. Inspect the resolved import when two packages expose the same name.

Determine whether the executable consumes source, a generated client, a checked-in bundle or a separately installed build. Follow generated code back to its schema or generator for the edit location. Retain the generated artifact in the runtime path if that is what executes. A stale artifact can explain why source and local behavior differ.

Record the revision and only the configuration that selects the path. Report a flag name and observed choice without dumping environment contents. If the deployed revision is unavailable, narrow the answer to the checkout.

### 3. Find a caller that can reach the candidate

Search first for the most specific clue the user supplied. A URL fragment may locate a route table. A translated label may lead to a translation key, then the component using it. An event name can reveal a producer and several subscribers. Start with a concrete invocation before following general helpers.

For each plausible definition, find the link that would invoke it. Resolve re-exports, interface bindings, registration order and feature gates. If two implementations remain possible, identify the selector and report both conditional paths until you can observe its value.

For a caller inventory, reverse the search as well. Look for factories, serialized operation names and external entry points that bypass direct references. Separate known production callers from tests, examples and compatibility shims. State where your inventory ends. An exported method can have consumers outside this repository.

### 4. Carry one distinguishable value across each boundary

Choose a synthetic value valid for the field and different from defaults. If the question is about precedence, give competing sources different values. An account setting and a device setting both equal to English cannot tell you which wins.

At each meaningful handoff, record the file and symbol, input, output, destination and effect. Skip wrappers that preserve all five unless they choose the implementation. A compact trace might look like this.

```text
ui/edit.ts submit        "  Larch  " → title="Larch"    request sent
api/drafts.ts rename     title + draft D7 → revision 9   transaction committed
web/load.ts loadDraft    D7 → title from revision 9       page rendered
```

Watch for a value becoming a reference. If a job carries only a record ID, the worker might read a newer value than the sender saw. Inspect when the lookup happens, which version it selects and what happens if the record disappears.

### 5. Cross process and storage boundaries explicitly

Connect producer and consumer using the actual routing key, payload version and registration. Follow one safe correlation ID through dispatch, receipt and the final effect. A producer test that asserts the envelope doesn't establish that any deployed worker consumes it.

For durable state, identify the actual commit point and the next reader. Check for cache, replica, derived index or local state between the write and the visible result. A write can be durable while the interface reads an older projection. If an external provider owns the rest, state the last local observation and what receipt or callback would extend it.

Check whether multiple consumers act on the same event. Trace only those affecting the requested result, but flag a second writer when it could replace the first value before the read.

### 6. Explain the closest alternate path

Find one condition that changes the answer. Try a missing field, older payload, disabled rollout flag, cache hit or denied request. Read the nearest tests for how that condition is created and what they actually assert. Look for a test override that bypasses real registration.

Inspect relevant change history when it explains a surprising branch. Tie the explanation to a specific revision or decision. A commit adding a temporary fallback establishes when it appeared. Current registration and callers establish whether it can still run. Leave motive unknown if no record explains it.

### 7. Put the map at risk

Predict the result of a focused test or safe local example before running it. Choose an input on which the plausible paths disagree. Use a disposable fixture and an observation point beyond the disputed branch. Avoid sending real notifications or changing shared data to answer a navigation question.

If the observation contradicts the path, find the earliest boundary where the predicted and actual values differ. Check the executable, fixture and selectors again before drawing conclusions. A differing output can disprove a proposed path without establishing which alternative ran.

Mark links observed in the run separately from those inferred by reading. If you cannot run the target, give the exact test input and the values each remaining path predicts.

## Common rationalizations

| Temptation | Better check |
| --- | --- |
| “This is the only method with that name.” | Verify the caller imports this package and the active build includes it. |
| “The request succeeded, so the file is ready.” | Find the completion state and the code that opens the resulting file. |
| “Every fixture gets the same answer.” | Give the competing sources different values and vary just one. |
| “The old implementation was deprecated.” | Search for the compatibility route and the condition that still selects it. |

## Red flags

- **The map begins at a helper with no identified caller.** Work inward from a registered route or action until the paths meet.
- **The example hits a test double.** Limit the observation to the double's boundary and inspect the production registration separately.
- **Two unrelated requests share the evidence.** Correlate one synthetic record and revision across the whole trace.
- **The last observed event is enqueue success.** Identify the consuming process and seek a durable result or mark delivery unobserved.
- **A historical explanation overrides a current observation.** Check whether the revision, configuration or contract changed since the decision.

## Worked example

A team asks, “Which language does the weekly digest use when I switch my profile from French to German?” In this illustrative checkout, the search for `locale` finds `web/preview.ts:render` passing the current profile language to a formatter. The preview changes immediately. It is tempting to tell the team the digest does too.

**Check the caller.** The weekly scheduler starts in `jobs/weekly.ts:enqueue`. It writes an envelope containing `subscriptionId=S4` and `week=21`. There is no language field. That leaves at least two plausible sources for the worker, the profile and a setting saved with the subscription.

**Force the sources apart.** Use a disposable subscription created in French, a current profile in German and a site default in English. The worker registration in `jobs/start.ts:install` maps `weekly.v2` to `digest/send.ts:prepare`. A local run captures the rendered subject before the mail transport. It is French.

**Challenge the result.** Clear only the subscription language and repeat. The captured subject is now German. Reading `digest/locale.ts:select` reveals a final default if both lookups fail. That branch has only source evidence. A prior change introducing the subscription preference explains why the preview diverges, but the example supplies no evidence that the divergence was intentional.

**Answer to return**

> Existing subscription S4 kept French after the profile changed. The preview reads the profile directly. Weekly jobs carry S4's ID, and `digest/send.ts:prepare` loads the subscription when the worker handles the job. `digest/locale.ts:select` prefers its saved language, then the current profile, then the site default.
>
> The local worker rendered French with S4's preference and German without it. The final English fallback and external delivery remain unobserved. To test a precedence change, start at `select` with three distinct languages and keep a worker case that edits the profile after enqueue.

## Stop and hand off

**Finish with** the direct answer, the shortest supported path from input to effect, the selection condition and the best place to test a change. Include the target revision and any boundary that could change the answer. Stop extending the map when another file would add no decision-relevant information.

For a newly identified failure, pass the first divergent value and reproduction conditions to `debug`. If the next need is proof on a different build, give `verify` the distinguishing input, observation point and competing predictions. Leave product edits outside a read-only exploration.

## Verification checklist

- [ ] The question has a concrete actor, endpoint and target revision or configuration.
- [ ] The selected executable can reach the named entry point.
- [ ] Relevant callers and conditional alternatives are accounted for within a stated search boundary.
- [ ] Important transformations and effects have file and symbol anchors or explicit external owners.
- [ ] The trace reaches the requested reader or states the last observable handoff.
- [ ] Runtime observations, source inferences and historical explanations are distinguishable.
- [ ] A focused check separates plausible paths or describes precisely how to do so.
- [ ] The answer identifies a useful test location without broadening the requested work.
