---
name: refactor
description: >-
  Use when existing behavior must stay the same while simplifying duplicated rules, indirect abstractions, confusing names, branching or module coupling.
  Identify observable contracts, make small reversible structural edits and compare the same callers, values, errors and effects before and after.
  Use implement for intentional behavior changes, architect for a changed boundary or contract, and review when asked only to assess a patch.
---

# Remove complexity without changing the contract

Two functions can look identical today because they implement the same rule or because two different owners happen to want the same result. Sharing the first can prevent drift. Sharing the second makes future edits depend on knowing which callers need exceptions. Find out which situation you have before moving code.

**Start with** a concrete maintenance difficulty, the affected callers and a way to observe their current behavior. Keep an explicit record of what must stay the same while structure changes.

## When to use

- “Remove repeated normalization logic while keeping every importer compatible.” Establish which inputs each importer accepts and how it reports failures.
- “Flatten this nested handler.” Preserve the order of guards, effects and cleanup when multiple conditions apply.
- “Retire an internal wrapper.” Determine who resolves it by name, which arguments it supplies and whether it handles errors or resource ownership.

## When to skip

Use `debug` when the problem is an unexplained discrepancy. Use `implement` for a requested change to outputs, permissions or failure behavior. A deliberate change to a public representation needs its own compatibility plan even if the internal edit is small.

For a review-only request, identify the concrete cost and a smaller alternative without editing. If a redesign would require settling ownership between services, preserve stable local improvements and refer the shared decision to `architect`.

```mermaid
flowchart TD
    A["Define maintenance cost"] --> B["Capture behavior and baseline"] --> C["Make one isolated move"] --> D["Compare observations"] --> E["Check removals and reassess cost"]
```

## Procedure

### 1. Name the cost a maintainer pays

Describe a likely change and walk through what a maintainer has to understand or edit today. Identify the precise duplicated decision, hidden control flow or unnecessary dependency. State a testable goal for the new structure.

```text
Change      Add one allowed code prefix
Today       Three validators repeat the same prefix decision
Desired     Edit one rule and keep format-specific diagnostics local
Preserve    Whitespace handling, error order, original row numbers
```

If the only evidence is a long function, find out which parts actually change together. A sequence of local steps can be easier to follow than a chain of single-use helpers with hidden shared state. If the proposed move adds more coordination than it removes, choose a narrower edit.

### 2. Inventory behavior from the outside in

Find direct references, imports, re-exports and callers in other packages. Search for string identifiers in configuration, templates, registries, serialized jobs and generated code. Check public documentation and supported extensions. Lack of a local reference is weak evidence about external callers.

Trace how callers handle success, absence, invalid input, cancellation and partial work. Look for distinctions such as an omitted field versus an explicit empty value, preserving input order, throwing immediately versus failing on iteration, or returning a reference that callers mutate.

For stateful code, identify who opens, commits, rolls back and closes each resource. A helper extracted outside a transaction may return the same value while changing when other readers can observe the write. Record side effects in order when that order matters.

### 3. Capture a baseline that could detect the proposed mistake

Run existing tests against the current tree before editing. Check which production path they use and what they assert. Select cases that stress the specific move. Flattening guards deserves a case where two rejection conditions apply. Consolidating parsers deserves an input accepted by only one.

Add focused characterization tests for uncovered behavior at a stable interface. Record what happens today even if the output is surprising. If it appears to be a defect, keep the observation separate from any claim that it is desirable. Avoid turning a known mistake into a permanent requirement without a decision.

For a broad transformation, run the old and candidate paths separately on identical disposable inputs. Compare results, error details and resulting state by identity. Freeze or normalize only incidental differences such as a generated trace identifier. Preserve ordering or timestamps when consumers use them. Never send the same externally mutating operation twice for comparison.

### 4. Choose a move that can be evaluated alone

Distinguish shared policy from shared mechanics. Two formats may use the same character validator but different rules for trimming, required values or error reporting. Extract the validator and let each caller retain those choices.

Prefer a change whose effect can be explained in one sentence. Move a computation closer to its owner, replace a redundant branch with a guard or remove a wrapper that adds no observable behavior. Keep a rename separate from a change to evaluation order when combining them would obscure the comparison.

Plan how to undo your own move while preserving work already present. With a mixed worktree, record the exact hunks you touch. Keep dependency upgrades, incidental formatting and behavior repairs outside the structural edit.

### 5. Apply one change and compare the same observations

Make the smallest move that eliminates the named cost. Retain the public entry point while changing internals when callers may resolve it dynamically. During extraction, pass existing values explicitly if reading them again could consume input or observe a later state.

Run the original cases with the original expectations. If a result differs, identify the earliest point where behavior changed. Compare arguments, branch selection, order of evaluation and final effects. Undo or adjust the responsible portion of your edit before continuing.

A common trap is moving an expensive or fallible expression into the arguments of a helper. A value computed only after an access check may now be evaluated on denied requests. Exercise a denied case with a recorded dependency call count when avoiding that call is part of the contract.

### 6. Check what can actually be retired

After callers are updated, search again for old identifiers and indirect lookups. Rebuild generated references through their existing source and generator when required. Test representative imports and runtime registrations in a fresh process so a previously loaded module cannot hide a missing entry.

Remove an obsolete path when its consumers are accounted for. If an external consumer remains plausible and the name is supported, retain a small compatible entry point or leave the rename out. Explain which dependency prevents removal. Avoid inventing a permanent compatibility layer for a private symbol with no consumers.

### 7. Reassess the original maintenance task

Run broader caller tests on the final tree. Review the combined diff for accidental changes to error types, defaults, iteration, resource lifetime and evaluation order. Confirm characterization checks still observe the same promises after any cleanup in the tests themselves.

Replay the maintenance thought experiment. How many places would a future prefix change touch? Can an importer owner still change its diagnostics independently? If the shared helper now needs a growing list of mode flags, separate the independent rules again. Keep the simpler portion that survived comparison.

## Common rationalizations

| Temptation | Correction |
| --- | --- |
| “Both branches return the same value.” | Compare whether they read, allocate, write or raise before returning it. |
| “No one imports the old name.” | Check registration strings, public exports and stored identifiers before deleting it. |
| “The snapshots changed because the code moved.” | Inspect the specific differences. A changed field order can affect a serialized contract. |
| “It is obviously a bug, so I fixed it too.” | Preserve the observed behavior in this comparison and describe the proposed correction separately. |

## Red flags

- **A shared helper branches on every caller.** Identify the common invariant and return caller-specific policy to its owner.
- **A new guard skips cleanup.** Exercise early return, cancellation and failure with an observable resource lifetime.
- **Both implementations receive the same mutable object.** Recreate the input for each run and compare post-call state.
- **A baseline expectation was rewritten during extraction.** Recover the original observation and explain the difference before accepting the move.
- **Only the line count improved.** Show which future change now requires fewer decisions or fewer independent edits.

## Worked example

> Consolidate code validation in three importers. Preserve accepted rows and diagnostics exactly.

At first the importers appear to share trimming and a four-digit code check. All three pass the published sample. Run individual fixtures through the import commands, placing each test value on physical line 4 after a header and two valid records.

| Raw field | Spreadsheet importer | Manual upload | Fixed-width feed |
| --- | --- | --- | --- |
| `0042` | Keep `0042` | Keep `0042` | Keep `0042` |
| `" 0042 "` | Keep `0042` | Keep `0042` | Width error, line 4 |
| `00X2` | Invalid code, line 4 | Bad identifier, line 4 | Character error, line 4 |
| Four spaces | Required, line 4 | Required, line 4 | Character error, line 4 |

The initial proposal to trim inside a common validator would turn a rejected feed into a valid one. Reading the feed parser reveals that it checks raw width before testing characters. All three require exactly four ASCII digits once their own preprocessing is complete.

Extract a predicate for exactly four ASCII digits. Keep width checks, trimming, handling of missing fields and construction of diagnostics at their original sites. Avoid converting a code to an integer, which would erase leading zeroes. Add a non-ASCII digit case to guard against widening the accepted alphabet.

Replay the same files. Then run a file containing two bad records with a blank physical line between them. Compare the order and line numbers of diagnostics and whether earlier rows were committed. A test of the predicate alone cannot reveal those differences.

An example handoff might read as follows.

> The four-digit rule now has one implementation. Each importer still owns whitespace, required fields and diagnostic text. The original matrix, a non-ASCII digit and a two-error file produced the same accepted values, diagnostics and committed rows before and after. The fixed-width importer still rejects padded codes. External feed producers were represented by local files.

## Stop and hand off

**Finish with** the maintenance task that became easier, the structural change, evidence from the same inputs on both sides and any consumer that remains unverified. Include surprising behavior preserved intentionally so a later reader understands why similar paths still differ.

If a defect blocks equivalence, isolate the disagreement with a minimal example and pass that case to `debug`. If the proposed simplification requires choosing new semantics, stop at the last compatible version and identify the decision needed for further change.

## Verification checklist

- [ ] A named maintenance problem is simpler after the edit.
- [ ] Baseline behavior was captured before restructuring and compared on identical inputs.
- [ ] Values, errors, order and relevant effects match through the affected callers.
- [ ] Public names and dynamic or generated references still resolve where required.
- [ ] The combined diff preserves unrelated work and avoids incidental behavior changes.
- [ ] Opaque consumers, surprising behavior and unverified assumptions are visible in the handoff.
