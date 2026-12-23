---
name: document
description: >-
  Use to create or update durable references for developers, operators or API consumers: API examples, runbooks, glossaries, architecture decisions or procedures changed by a release.
  Match the audience, source and version; verify examples where possible, note prerequisites, recovery steps and unrehearsed portions.
  Use model-domain to settle disputed terminology first, handoff for unfinished session state or recall to recover past decisions.
---

# Write a reference someone else can use without you

Read a draft from the point of view of a person who cannot see your terminal. A command that worked for you might rely on a private fixture, an active profile or an earlier manual step. A design note might describe the chosen option perfectly and omit the only fact that would let a successor know when to reconsider it.

Choose the reader's decision first. Let that determine the evidence you need, the examples that belong on the page and how to check whether the result works.

## When to use

- “Update the pagination docs for the new cursor.” Identify the applicable version, show what the next request must preserve and demonstrate what actually ends iteration.
- “Give support a runbook for delayed imports.” Show how to distinguish a slow operation from a failed one before offering a recovery action.
- “Capture why we kept the existing scheduler.” Preserve the alternatives, decisive constraints and the fact that would reopen the decision.
- “Unify the language around account and organization.” Locate the accepted definitions and identify cases where the words intentionally differ.

## When to skip

Use `model-domain` first if nobody agrees on the underlying rule. Use `architect` to make a design decision that has yet to be made. Use `handoff` for a short-lived record of partially finished work. If the reader only needs an explanation now, answer directly unless maintaining a durable page is part of the request.

**Start with** the reader, task or decision, authoritative implementation and existing documentation location.

## Decide which source can answer which question

| Question | Primary evidence | Failure to watch for |
| --- | --- | --- |
| What does this release accept? | Public interface, shipped schema and behavior on that version | Source on the default branch may be ahead |
| What may an operator do? | Approved policy and runbook owner | A powerful command may exist without being authorized |
| Why was this design chosen? | Decision record or contemporary discussion | Current code alone rarely proves original intent |
| Which term should readers use? | Agreed glossary and domain examples | The database name may have survived a change in meaning |

When policy and behavior disagree, preserve both facts. Explain the user impact and identify the owner of the discrepancy. Avoid quietly changing a public promise to match a bug.

```mermaid
flowchart TD
    A["Identify the reader task"] --> B["Find the canonical page"] --> C["Choose structure and write the path"] --> D["Rehearse as the reader"] --> E["Integrate and date"]
```

## Procedure

### 1. Define the reader's task

Write the question the reader should answer or operation they should be able to perform. Identify the starting directory, access level, supported versions and assumed knowledge.

Make the task specific enough to observe. “Understand exports” has no clear end. “Fetch every page of invoices for the selected account without returning duplicates” suggests both an example and a verification method.

If readers arrive through different routes, give each a recognizable starting point. A first-time integrator needs to obtain a test identity. A responder in the middle of an incident needs the safe status query immediately. Use separate entry points when combining them would bury the urgent action.

### 2. Locate the canonical page

Search existing guides, references, examples and links. Determine whether the source is generated. Find the current implementation, tests, approved policy or decision record supporting each material claim.

Search for a distinctive option or error message in the documentation, source, tests and examples. Check which page is linked from the current product or package. A guide linked from an archived release may intentionally document old behavior.

Where a schema generates the published page, inspect the generation source and its build step. Preserve manual annotations in the supported place. Avoid editing a generated example that the next release will overwrite.

### 3. Choose a structure

For an API, cover inputs, defaults, examples and errors. For a runbook, give preconditions, steps, observations, stop signals and recovery. For a glossary, pair each definition with a counterexample. For a decision, preserve alternatives and consequences.

Use the reader's likely point of failure to determine the order.

- **API reference.** Describe authentication requirements, accepted values, omitted versus empty fields, units, returned data, terminal conditions and recoverable errors. Include the next request when the contract spans calls.
- **Runbook.** Start with the symptom, impact and safe diagnostic. Give each action an expected observation and an alternative if it fails. Place any irreversible boundary and escalation condition before the affected action.
- **Decision record.** State date and status, the decision, constraints at the time, discarded options, consequences and trigger for reconsideration. Preserve an older accepted decision by linking its successor.
- **Glossary.** Name the context, ordinary definition, positive case and nearest counterexample. Explain where a translation is necessary and link to the rule that resolves ambiguity.

### 4. Write a complete path

Use synthetic values consistently. Show what the reader should observe after each consequential step. Explain any destructive effect before the command. Place exceptions beside the rule they qualify.

For each example, maintain one tiny coherent dataset. If page one returns a continuation token, use that exact token in the second request. If a command writes a file, show how to inspect the file. Give a failure example that helps the reader recover from a plausible mistake.

Use realistic synthetic identifiers without tokens, private hostnames or production records. Name required secret variables without displaying values. Explain how the reader recognizes a correctly configured test environment without dumping configuration.

### 5. Rehearse as the reader

Start in the documented environment without hidden local setup. Run safe commands and validate output, links and examples. Exercise a rejected input or recovery path where relevant. Mark privileged steps awaiting verification.

Try the sequence with only the files and permissions a reader would have. Verify the final effect through the consumer, including any command the guide says can be safely repeated. Note which examples ran unchanged and which needed substitutions.

For material you cannot execute, perform a bounded review. Compare a schema example with the published schema, or have an authorized operator check the target and recovery sequence. Label this as inspection. A dry run cannot prove a production rollback.

### 6. Integrate and date the change

Update incoming links and superseded material. Preserve historical decisions. Check for contradictory duplicates, secrets, misleading defaults and version drift. Report the actual environment used for validation.

Read the changed page without the surrounding conversation. A phrase such as “now supports” is ambiguous when copied into a release archive. Use a version range or a specific effective date where it changes the reader's choice.

Check the rendered navigation, examples and anchors through the project's normal docs build when present. Remove redundant instructions only after checking inbound references. Link to the authoritative procedure from secondary guides.

## Common rationalizations

| Temptation | What a reader needs instead |
| --- | --- |
| “The default is obvious.” | State what happens when the field is omitted and how that differs from an empty value. |
| “The example is illustrative.” | Keep the identifiers and steps consistent enough to reproduce. Label any omitted setup. |
| “The error is self-explanatory.” | Give the next safe action and the condition under which it should work. |
| “The old decision is obsolete.” | Preserve why it made sense then and link the evidence that changed the choice. |

## Red flags

- **The example relies on an undeclared file or environment variable.** Repeat from a clean setup and add the missing prerequisite without exposing its value.
- **Generated documentation changed only in output.** Update the authoritative source and regenerate through the project workflow.
- **A retry could repeat a side effect.** Place a status lookup and safe retry condition before that instruction.
- **An example succeeds only with administrator privileges.** Try the documented role and state where higher authority is actually required.
- **A guide contradicts the released contract.** Scope each statement to the version it describes and report the inconsistency.
- **A link points to the writer's workstation.** Use a repository-relative path or a stable authorized reference the reader can open.

## Worked example

A client guide tells readers to stop fetching invoices when a page contains fewer items than requested. The service recently began filtering items after reading each page. A customer now reports missing invoices.

**Inspect the contract.** The released client returns a continuation token even for an empty visible page. The old example contains only one account and no filtered entries. It never exercises this case.

**Make a discriminating fixture.** In a test tenant request a page size of two. Arrange the underlying order so one visible invoice appears on the first page, the next page contains no visible invoices and the final page contains the second visible invoice. Inspect the actual response shape. Here is the observed sequence for this hypothetical service.

| Request cursor | Visible IDs | Next cursor |
| --- | --- | --- |
| omitted | I4 | c1 |
| c1 | empty | c2 |
| c2 | I9 | null |

**First revision.** “Keep going while the page contains invoices.” Replay the table. The reader still stops after the empty page and misses I9. Change the termination rule, then include the case the original example omitted.

**Example replacement for the guide**

> To fetch all visible invoices, start with the account and date range and omit the cursor. Keep those filters unchanged on later requests. Pass the returned `next_cursor` as the next request's `cursor`. Continue through empty pages while a token is present. Stop when `next_cursor` is null.
>
> In the example above you make three requests and collect I4 and I9 exactly once. If the server repeats an unchanged cursor, stop and record the request identifier for support so the client does not loop indefinitely.

**Check the result.** Reproduce the sequence and verify the collected IDs with an independent list of visible records. Test the ordinary single-page case as well. If the released service omits the terminal field instead of returning null, resolve that contract difference before publishing the wording.

## Stop and hand off

**Finish with** the updated reference, applicability and what was exercised. Resolve or flag conflicts between approved policy and observed behavior rather than silently choosing one.

Deliver the changed page and a brief validation note naming versions and untested steps. If instructions reveal a reproducible product defect, pass the failing example to `debug`. If a repeated documentation mistake can be detected from an executable example, propose that example to `enforce` rather than adding another warning to every page.

## Verification checklist

- [ ] The intended reader, prerequisites and supported versions are clear.
- [ ] Each material statement is supported by current behavior or a named decision.
- [ ] Examples are safe, internally consistent and exercised where possible.
- [ ] Links and canonical references resolve without conflicting instructions.
- [ ] Unverified, privileged or irreversible actions are labeled before the reader reaches them.
- [ ] At least one example discriminates between the intended rule and a plausible incorrect interpretation.
- [ ] Navigation, generated output and previously linked entry points remain usable.
- [ ] History and applicability are preserved when a newer decision supersedes earlier guidance.
