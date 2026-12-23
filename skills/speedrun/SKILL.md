---
name: speedrun
description: >-
  Use when the user requests speedrun or the shortest safe way to finish a concrete change. Identify the smallest complete user-visible outcome and the existing path that can deliver it with minimal disruption.
  Use implement to follow the existing caller and change the narrowest responsible boundary. Apply verify to the requested behavior and its likeliest regression, then report the working result, evidence and optional work left out.
  Return a working change and concise proof. Preserve required compatibility, safety and recovery checks even under time pressure.
---

# Cut the detours

**Start with** the requested outcome, non-negotiable constraints and a decisive test. Keep unrelated polish out.

## Procedure

1. **Set the finish line.** State one concrete input, the required result and what must remain true. Identify any irreversible effect, permission change or compatibility need that raises the cost of a mistake.

2. **Choose the shortest complete path.** Use [implement](../implement/SKILL.md) to find the existing owner and caller. Prefer a local correction over a new subsystem. Set aside unrelated cleanup and optional configuration.

3. **Make the change.** Wire the result through the real entry point, including the smallest necessary failure handling and regression test. If a shared boundary is involved, check its other consumers.

4. **Run the decisive proof.** Use [verify](../verify/SKILL.md) on the requested case and the most likely regression. Inspect the final diff. Report the result, observed checks and material gaps in a few lines.

## Red flags

- **The shortcut bypasses a validation or recovery step.** Restore the required control and cut optional scope instead.
- **Only a helper changed while the real entry point still fails.** Finish the integration before claiming completion.

## Worked example

To reject a blank project name, use the existing shared validator. Exercise empty, whitespace-only and valid names through a real caller. Skip a broader form rewrite and report whether all entry points use that validator.

## Completion

**Finish with** the working result, checks actually run and optional work skipped. If proof is blocked, name the missing check and avoid claiming a finish.

## Verification checklist

- [ ] The actual caller exhibits the requested behavior.
- [ ] The most likely regression and any consequential boundary were checked.
- [ ] Required controls remain in place and omissions are disclosed.
