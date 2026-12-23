---
name: speedrun
description: >-
  Use when the user requests speedrun or the shortest safe way to finish a concrete change. Identify the smallest complete user-visible outcome and the existing path that can deliver it with minimal disruption.
  Combine implement and verify to remove optional work, run the decisive check and cover the most likely regression.
  Return a working change and concise proof. Preserve required compatibility, safety and recovery checks even under time pressure.
---

# Cut the detours

**Start with** the requested outcome, non-negotiable constraints and a decisive test. Keep unrelated polish out.

## How to respond

Use [implement](../implement/SKILL.md) for the thinnest complete change through existing paths. Apply [verify](../verify/SKILL.md) to the outcome and the likeliest regression. If the change crosses a high-risk boundary, spend the time on that boundary and say why.

## Keep the scope clear

- Drop optional polish or speculative configuration first. Keep validation, cleanup and checks required by the actual failure cost.
- If the critical path depends on unavailable access, finish independent work and name exactly which result remains unproved.

## Worked example

To reject a blank project name, use the existing shared validator. Exercise empty, whitespace-only and valid names through a real caller. Skip a broader form rewrite and report whether all entry points use that validator.

## Completion

**Finish with** the working result, checks actually run and optional work skipped. If proof is blocked, name the missing check and avoid claiming a finish.
