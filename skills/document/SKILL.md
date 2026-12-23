---
name: document
description: >-
  Write or update durable technical documentation for developers, operators or API consumers. Use when an interface changes, a procedure needs a runbook, terminology drifts or a design decision needs an accurate record.
  Identify the authoritative source and intended reader, reconcile stale examples and verify links, commands and expected results against the relevant version.
  Deliver a maintainable reference with applicability and verification limits. Use handoff for an in-progress session summary.
---

# Write for the next use

Maintain an enduring reference. Transient progress belongs in a handoff.

**Start with** the reader, task or decision, authoritative implementation and existing documentation location.

## Procedure

1. Find where readers already look. Check the current behavior against the code, tests and decision history. Mark version-specific differences.
2. Choose the shape by use. Pair terms with counterexamples in a glossary, show requests and failures in an API reference, give checks and recovery in a runbook, or record alternatives and consequences in a decision record.
3. Update the canonical page and incoming links. Replace duplicated detail with pointers and keep examples free of real credentials or personal information.
4. Follow the steps from the stated starting point. Exercise safe examples and check links and expected outputs. Clearly mark procedures that require a privileged environment.

## Decision points

- **Match the starting point.** Identify what the reader already has, what permissions are required and how success can be recognized. Keep prerequisites beside the first step that needs them.
- **Treat examples as contracts.** Show a normal and a rejected input, name units and defaults, and check the documented response against actual output. Redact identifiers without changing the shape.
- **Respect history.** Mark a replaced decision as superseded and link its successor. Avoid rewriting the original rationale as though the new decision had always applied.

## Worked example

A support runbook says to retry a stalled import. Before publishing, identify how to distinguish a queued task from an already completed one. Give a read-only status lookup, the state in which a retry is safe, expected evidence of progress and an escalation path if duplicate writes are possible.

## Completion

**Finish with** the updated reference, applicability and what was exercised. Resolve or flag conflicts between approved policy and observed behavior rather than silently choosing one.
