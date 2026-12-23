---
name: refactor
description: >-
  Simplify an existing implementation while preserving its externally visible behavior. Use to remove needless indirection, consolidate duplicated rules, untangle branching or improve names once the current contract is understood.
  Record current outputs, errors, evaluation order and side effects through existing callers. Apply one reversible restructuring at a time and compare the same examples before and after, including obscure consumers and failure paths.
  Deliver a focused diff with evidence of equivalence. Route new behavior or a known bug fix separately.
---

# Remove complexity without changing the contract

Restructure a known behavior. Keep feature changes and bug fixes in a separate decision.

**Start with** a specific source of friction, callers and evidence of current behavior.

## Procedure

1. **Identify the maintenance cost.** Name an operation that is hard to change or reason about. Show the duplicated rule, unnecessary dependency or confusing control flow. Define what would become simpler if the refactor succeeds.

2. **Inventory the contract.** Find direct references, public exports, dynamic lookup, configuration and serialized names. List outputs, exceptions, state changes, ordering and resource lifetime that callers rely on.

3. **Capture current behavior.** Run representative normal, empty, boundary and failure inputs. For uncovered paths add characterization cases at stable public interfaces. Record observable outcomes before restructuring.

4. **Plan a reversible move.** Choose one extraction, rename, deletion or simplification. Check if superficially similar paths share the same reason to change. Keep behavior corrections and dependency upgrades outside this move.

5. **Apply and compare.** Change a single responsibility. Run the same examples and compare values, errors and resulting state. If a difference appears, locate the first changed observation before taking another step.

6. **Retire old paths carefully.** Search for runtime registrations and downstream consumers again. Confirm imports and generated references still work. Remove only paths whose absence is supported by evidence.

7. **Review the result.** Run the wider caller suite and inspect the diff for new branching, accidental API changes and unrelated reformatting. Explain the concrete reduction in maintenance cost.

## Decision points

- **Identify the cost.** Name what a maintainer must currently understand or change in several places. Compare that burden after the edit. Fewer lines alone can hide more complicated control flow.
- **Avoid premature sharing.** Two paths that currently produce the same value may represent independent policies. Merge only the rule they must continue to share.
- **Guard less visible behavior.** Compare iteration order, evaluation timing, lazy access, error types and number of writes when relevant. Check identifiers used by reflection, templates and serialization before renaming.

## Red flags

- **The old behavior looks wrong.** Capture it and raise the question separately. Do not silently redefine what callers receive.
- **Two similar functions now need many mode flags.** Recheck which rule is truly shared. Keep independent policies separate.
- **Snapshots were regenerated wholesale.** Inspect each semantic difference against the original before accepting new expectations.

## Worked example

Three importers trim whitespace before validating a code. Characterize empty input, leading zeros, invalid characters and the reported line number. If only two importers allow trimming, extract the shared validation rule while preserving the third importer's strict input boundary. Run the original files through each importer and compare both results and diagnostics.

## Completion

**Finish with** a simpler implementation, what became easier and evidence of equivalence. If examples expose a defect or disagree on intended behavior, preserve it pending a separate decision.

## Verification checklist

- [ ] Current behavior was captured before editing and compared on the same inputs afterward.
- [ ] Success, failure and externally visible side effects match the established contract.
- [ ] Public names, configuration and indirect consumers remain compatible.
- [ ] The final change removes a named burden without shifting it elsewhere.
- [ ] Any unverified consumer or intentional exception is explicitly identified.
