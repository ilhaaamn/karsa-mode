# Goal contract

Use this only for work that can be checked objectively.

- **Objective:** one observable outcome and baseline or symptom.
- **Route:** why the selected route fits; route-specific mandatory exit evidence.
- **Scope:** affected paths, interfaces and versions; explicit non-goals.
- **Authority:** permitted local edits and commands; external effects and approval boundaries.
- **Acceptance criteria:** stable IDs and observable results, including negative controls,
  side effects and existing contracts that must not regress.
- **Verify:** actual project commands, fixtures, revision, environment and consumer.
- **Review:** mandatory for execution completion; independent where risk warrants,
  otherwise a labeled self-review. Capture actionable findings and recheck after corrections.
- **Bounds:** maximum correction rounds (default 5), maximum unchanged rounds
  (default 2), time/token limits if applicable, and conditions requiring human input.
- **Stop:** verified criteria and route gate, passed required review and executable
  gate on success; otherwise blocked, stalled, exhausted or invalid.
- **Record:** per round, candidate revision or snapshot fingerprint (including relevant uncommitted changes), observations, failing criteria,
  focused correction, stable signature, evidence and remaining budget.

Use the machine-readable example beside this document for the portable goal-state
checker. Populate it from actual project evidence. This checker validates the
state and exit conditions, not the truth of claims or whether tests actually ran.
