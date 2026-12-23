---
name: refactor
description: >-
  Simplify an existing implementation while preserving its externally visible behavior. Use to remove needless indirection, consolidate duplicated rules, untangle branching or improve names once the current contract is understood.
  Characterize outputs, errors and side effects before editing, change one responsibility at a time and compare callers before and after.
  Deliver a focused diff with evidence of equivalence. Route new behavior or a known bug fix separately.
---

# Remove complexity without changing the contract

Restructure a known behavior. Keep feature changes and bug fixes in a separate decision.

**Start with** a specific source of friction, callers and evidence of current behavior.

## Procedure

1. Inventory externally visible results, errors, ordering, side effects and timing guarantees. Add characterization examples for gaps, especially around unusual inputs.
2. Name the cost to remove. Follow two similar paths before merging them to check whether they change for the same reason. Prefer deleting indirection over creating a new extension point.
3. Make one reversible change at a time. Compare the same examples before and after and check all references, including configuration and dynamic consumers.
4. Inspect the diff for incidental semantic changes and remove obsolete paths only after confirming they have no remaining consumers.

## Decision points

- **Identify the cost.** Name what a maintainer must currently understand or change in several places. Compare that burden after the edit. Fewer lines alone can hide more complicated control flow.
- **Avoid premature sharing.** Two paths that currently produce the same value may represent independent policies. Merge only the rule they must continue to share.
- **Guard less visible behavior.** Compare iteration order, evaluation timing, lazy access, error types and number of writes when relevant. Check identifiers used by reflection, templates and serialization before renaming.

## Worked example

Three importers trim whitespace before validating a code. Characterize empty input, leading zeros, invalid characters and the reported line number. If only two importers allow trimming, extract the shared validation rule while preserving the third importer's strict input boundary. Run the original files through each importer and compare both results and diagnostics.

## Completion

**Finish with** a simpler implementation, what became easier and evidence of equivalence. If examples expose a defect or disagree on intended behavior, preserve it pending a separate decision.
