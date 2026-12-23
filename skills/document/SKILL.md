---
name: document
description: >-
  Write or update durable technical documentation for developers, operators or API consumers. Use when an interface changes, a procedure needs a runbook, terminology drifts or a design decision needs an accurate record.
  Identify the reader's starting state and source of truth. Choose an API reference, glossary, runbook or decision record, test the examples from the stated prerequisites, and mark version differences, recovery actions and any procedure that could not be rehearsed.
  Deliver a maintainable reference with applicability and verification limits. Use handoff for an in-progress session summary.
---

# Write for the next use

Maintain an enduring reference. Transient progress belongs in a handoff.

**Start with** the reader, task or decision, authoritative implementation and existing documentation location.

## Procedure

1. **Define the reader's task.** Write the question the reader should answer or operation they should be able to perform. Identify the starting directory, access level, supported versions and assumed knowledge.

2. **Locate the canonical page.** Search existing guides, references, examples and links. Determine whether the source is generated. Find the current implementation, tests, approved policy or decision record supporting each material claim.

3. **Choose a structure.** For an API, cover inputs, defaults, examples and errors. For a runbook, give preconditions, steps, observations, stop signals and recovery. For a glossary, pair each definition with a counterexample. For a decision, preserve alternatives and consequences.

4. **Write a complete path.** Use synthetic values consistently. Show what the reader should observe after each consequential step. Explain any destructive effect before the command. Place exceptions beside the rule they qualify.

5. **Rehearse as the reader.** Start in the documented environment without hidden local setup. Run safe commands and validate output, links and examples. Exercise a rejected input or recovery path where relevant. Mark privileged steps awaiting verification.

6. **Integrate and date the change.** Update incoming links and superseded material. Preserve historical decisions. Check for contradictory duplicates, secrets, misleading defaults and version drift. Report the actual environment used for validation.

## Decision points

- **Match the starting point.** Identify what the reader already has, what permissions are required and how success can be recognized. Keep prerequisites beside the first step that needs them.
- **Treat examples as contracts.** Show a normal and a rejected input, name units and defaults, and check the documented response against actual output. Redact identifiers without changing the shape.
- **Respect history.** Mark a replaced decision as superseded and link its successor. Avoid rewriting the original rationale as though the new decision had always applied.

## Red flags

- **The example relies on an undeclared file or environment variable.** Repeat from a clean setup and add the missing prerequisite without exposing its value.
- **Generated documentation changed only in output.** Update the authoritative source and regenerate through the project workflow.
- **A retry could repeat a side effect.** Place a status lookup and safe retry condition before that instruction.

## Worked example

A support runbook says to retry a stalled import. Before publishing, identify how to distinguish a queued task from an already completed one. Give a read-only status lookup, the state in which a retry is safe, expected evidence of progress and an escalation path if duplicate writes are possible.

## Completion

**Finish with** the updated reference, applicability and what was exercised. Resolve or flag conflicts between approved policy and observed behavior rather than silently choosing one.

## Verification checklist

- [ ] The intended reader, prerequisites and supported versions are clear.
- [ ] Each material statement is supported by current behavior or a named decision.
- [ ] Examples are safe, internally consistent and exercised where possible.
- [ ] Links and canonical references resolve without conflicting instructions.
- [ ] Unverified, privileged or irreversible actions are labeled before the reader reaches them.
