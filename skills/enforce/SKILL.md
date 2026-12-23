---
name: enforce
description: Turn a recurring defect or agreed architectural rule into a deterministic test, type constraint, linter or CI gate.
---

# Make the rule fail for the right reason

Encode an established invariant. Policy selection and whole-pipeline orchestration are separate concerns.

**Start with** an agreed rule, a real violation, a valid near miss and the project's existing checks.

1. Write the smallest pair of examples that differ only on the forbidden behavior. Define legitimate exceptions and the boundary where the rule becomes observable.
2. Choose the earliest reliable existing mechanism. Prefer a type or dependency boundary for structural rules and a behavioral test for runtime effects. Avoid matching incidental formatting.
3. Implement a deterministic check with an actionable failure. Run both examples and confirm a failing exit for the violation and success for the valid case.
4. Connect the check to the usual local or CI entry point. Run it against current work and inspect false positives. Separate legacy violations from new ones explicitly.

**Finish with** the encoded rule, command, observed pass and fail results and adoption scope. If the rule cannot discriminate the examples or would block unrelated work, defer blocking enforcement and present the ambiguity.
