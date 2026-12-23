# Goal contract

Use this only for work that can be checked objectively.

```mermaid
flowchart TD
    A["Objective and baseline"] --> B["Bind route, scope and authority"]
    B --> C["Freeze acceptance IDs and controls"]
    C --> D["Set review mode, budget and stop rules"]
    D --> E["Record stage evidence against the candidate"]
    E --> F["Verify, iterate and review before success"]
    F --> G["Run goal gate and record verdict"]
```

- **Objective:** one observable outcome and baseline or symptom.
- **Route:** why the selected route fits; route-specific mandatory exit evidence.
- **Scope:** affected paths, interfaces and versions; explicit non-goals.
- **Authority:** permitted local edits and commands; external effects and approval boundaries.
- **Acceptance criteria:** stable IDs and observable results, including negative controls,
  side effects and existing contracts that must not regress.
- **Verify:** actual project commands, fixtures, revision, environment and consumer.
- **Review:** mandatory for execution completion; independent where risk warrants,
  otherwise a labeled self-review. Capture actionable findings and recheck after corrections.
- **Bounds:** maximum iteration rounds including the first recheck (default 5), maximum unchanged rounds
  (default 2), time/token limits if applicable, and conditions requiring human input.
- **Stop:** verified criteria and route gate, passed required review and executable
  gate on success; otherwise blocked, stalled, exhausted or invalid.
- **Record:** per round, candidate revision or snapshot fingerprint (including relevant uncommitted changes), observations, failing criteria,
  focused correction, stable signature, evidence and remaining budget.

Use the machine-readable example beside this document for the portable goal-state
checker. Populate it from actual project evidence. This checker validates the
state and exit conditions, not the truth of claims or whether tests actually ran.

## Stage records

Append to `workflow` in order. Use `contract`, `baseline`, each skill name from
the selected playbook, then `verify` and `iterate`. Review has its own required record.
For example, `{"stage":"debug","revision":"candidate-id","evidence":"Retry after a lost reply wrote two rows. A distinct ID wrote one."}`.
Use the candidate being assessed as revision. Preserve the original baseline
in the evidence. Revalidate retained observations before associating them
with a changed candidate. Replace affected records in sequence, keeping
all round signatures. An incomplete workflow is a prefix. Record a blocker
when a required stage cannot proceed. Older states need actual stage evidence
and a fresh iteration before completion.
