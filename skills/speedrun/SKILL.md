---
name: speedrun
description: >-
  Use when the user requests speedrun or the shortest safe way to finish a concrete change. Identify the smallest complete user-visible outcome and the existing path that can deliver it with minimal disruption.
  Use implement to follow the existing caller and change the narrowest responsible boundary. Apply verify to the requested behavior and its likeliest regression, then report the working result, evidence and optional work left out.
  Return a working change and concise proof. Preserve required compatibility, safety and recovery checks even under time pressure.
---

# Cut the detours

When someone asks for a speedrun, the stopwatch stops when their problem is solved. A disabled button takes one line and looks convincing in a screenshot. If pressing Enter still saves the same bad value, you're still on the clock.

Find the shortest path through the existing system that produces the whole requested result. Save time by cutting optional scope and using the evidence already available. Keep the checks that would expose a shortcut.

## When to use

- The user explicitly requests `speedrun` or asks for the smallest safe complete change under time pressure.
- The result is concrete enough to demonstrate through an existing entry point.
- A narrow defect is understood and the user wants it fixed without a redesign.
- An existing implementation nearly meets the requirement and the user wants the last missing behavior wired through.

## When to skip

“Make it faster” may describe a performance target. Use measurement to establish the bottleneck. An unknown cause needs diagnosis. A live incident may require containment before a quick fix is safe. A request for a plan alone ends with a proposed route and its proof.

If a short request conceals a data migration, a public compatibility break or a rollout, keep the required safeguards of that work. A deadline can justify deferring an optional feature. It cannot make an unknown write safe to repeat.

**Start with** the requested outcome, permitted edits, project instructions, existing local changes and the shortest credible check. Keep a proposed shortcut separate from an explicit requirement. “Maybe just hide the button” may be a suggestion about how to prevent a duplicate save.

## Pick the finish line

A good finish line fits one concrete example plus the thing most likely to break. “Reject a blank project name on creation and keep valid names working” is enough to start. “Fix validation everywhere” needs a little more inspection before you know what counts.

If a missing choice changes user-visible behavior, first see whether current contracts settle it. Ask only for the decision that still blocks a safe implementation. Continue independent work while that choice is open.

## Procedure

### 1. Reproduce the shortfall at the real entry point

Identify the input, expected result and observable failure. Use a cheap existing fixture, test or local interaction if available. Establish that the path runs the code you intend to change. A green helper test might be the first clue that the integration is wrong.

Inspect what the failed operation leaves behind. A validation message alongside a saved invalid record fails the requirement. If reproduction would affect real customers, use a safe local substitute and name the boundary it leaves untested.

### 2. Find the narrowest owner that covers the request

Use [implement](../implement/SKILL.md) to follow the caller into the part that owns the rule. Look for another entry point already doing the right thing. Reusing the existing rule can eliminate a new setting, dependency or duplicate check.

Read the other callers before changing a shared function. A draft may allow blank text while a published item requires a name. If the requested rule applies only to publishing, changing the shared editor may make drafts unusable.

Compare candidate edits by how much behavior they disturb. A two-file change connecting a caller to an existing validator can be safer and easier to prove than a one-line change to a global parser.

### 3. Remove optional work from this run

Set aside speculative abstractions, formatting unrelated files, broad renames and polish beyond the requested outcome. Keep the work that makes the behavior reachable, understandable on failure and compatible with current users.

If the fastest route requires a new dependency, persistent setting or irreversible operation, check whether an existing facility covers the actual need. If no safe shortcut exists, state the constraint and complete what can be done safely within authority.

Do not quietly shrink a request for both web and API clients to just the easier surface. Describe any genuine partial result with its remaining gap.

### 4. Implement through the existing path

Make the smallest coherent edit, including required error handling and a focused regression check. Follow the local error convention so the caller can recognize the failure. Keep unrelated user changes intact.

When the old path accepts a value that the new path rejects, distinguish future writes from existing records. Rejecting new blank names does not automatically authorize rewriting old records. Check whether old records remain readable if the same validator runs on load.

If the fix uncovers an unrelated defect, record it briefly only if it matters to the user. Expand scope when the defect prevents the requested result, then rerun the affected path.

### 5. Prove the finish and report the split

Apply [verify](../verify/SKILL.md) to the requested case and the closest likely regression. Confirm the intended tests actually ran. Inspect the visible result and any durable effect. Follow project-required wider checks when shared behavior or repository instructions call for them.

Review the final diff against the request. If checks fail, separate failures introduced by the edit from existing issues using evidence. If a check cannot run, seek another safe observation and explain what remains unverified.

Give the result first, then the decisive evidence and any material omission. A few lines beat a blow-by-blow account. Avoid claiming a time saving you didn't measure.

## Common rationalizations

| Shortcut | Where to save time instead |
| --- | --- |
| “Only the button matters.” | Follow its action to the existing enforcement point and skip visual polish. |
| “The happy path passed.” | Use one nearby failure case that could still leave the original bug intact. |
| “I'll fix the shared helper for everyone.” | Check who depends on the current behavior before widening the edit. |
| “Tests are slow.” | Run the decisive focused case early and keep the required suite. |

## Red flags

- **The helper passes but the user action still fails.** Trace the actual caller through the changed code.
- **A faster path bypasses validation or recovery.** Restore the control and cut unrelated work.
- **The patch changes a shared default without checking consumers.** Inspect the nearest caller with a different contract.
- **A deadline becomes permission to deploy.** Keep release actions within the user's authorization.
- **A blocked check disappears from the summary.** Name the unresolved behavior and its impact.

## Worked example

“Speedrun this. Creating a project with spaces for a name should fail. Drafts can stay untitled.”

Suppose the button rejects an empty string. Pressing Enter with three spaces still submits the form, and the create endpoint writes a project. A tempting edit disables the button when the trimmed value is empty. That leaves the keyboard and direct API paths open.

Inspection shows an existing `requireName` rule used when publishing a draft. The rule checks for non-whitespace and preserves the input. The create handler and draft autosave share a parser, so tightening that parser would break drafts.

Wire `requireName` into the create handler before the write. Confirm that the form presents its existing name error on rejection. In an isolated fixture exercise both submission methods, a direct create call, a valid multiword name and a blank draft. Inspect stored rows.

**If the checks pass**

> Blank names now fail before project creation. Click, Enter and direct API checks left zero invalid projects. “North Star” saved normally and an untitled draft still autosaved. I left the shared parser alone.

**If the browser runner is unavailable**

> The create endpoint rejects blank names without writing a row. Valid creation and blank drafts passed. I couldn't run the browser checks, so the error display for Click and Enter is still unverified.

If the API accepts whitespace because the rule only checks length, revisit that assumption before reporting either result. Check its other consumers before changing the rule.

## Stop and hand off

**Finish with** the working change, observed proof and any material gaps or optional work deliberately left out. Stop once the real path satisfies the request and required checks are accounted for. If a broader change becomes necessary, carry forward the failing example and the specific boundary that ruled out the quick fix.

## Verification checklist

- [ ] The requested result has an observable finish line.
- [ ] The changed owner covers every requested entry point.
- [ ] Shared callers and the likeliest regression were checked.
- [ ] Necessary controls, error handling and recovery remain intact.
- [ ] The final diff preserves unrelated work.
- [ ] The report states what ran and which outcomes remain uncertain.
