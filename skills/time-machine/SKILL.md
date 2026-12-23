---
name: time-machine
description: >-
  Use when the user asks for time-machine or wants to know when a behavior appeared, what problem a strange branch solved or why an old design survived.
  Use explore to anchor today's behavior, then recall to connect renames, parent diffs, tests and decision records. Identify the first supported behavioral change and distinguish its documented rationale from guesses based on commit metadata.
  Return a concise timeline distinguishing demonstrated changes from inferred intent. Keep the checkout unchanged and identify missing history or inaccessible discussions.
---

# Rewind a decision

The latest edit to a compatibility branch may be a rename. The first appearance of its current name may be a rewrite. The behavior itself may be years older. Follow the example that makes the branch matter, even when the code stops looking familiar.

Separate two historical questions. When could a person first observe the behavior? What evidence survives about why someone wanted it? The first often has a precise answer while the second remains open.

## When to use

- The user invokes `time-machine` or asks when a surprising behavior, default or exception entered the system.
- They want to understand what problem a strange branch solved before deciding whether to remove it.
- A recent edit appears responsible and the user wants to trace the behavior through moves, formatting or merges.
- They need to distinguish a feature's introduction from its later activation, modification or survival.

## When to skip

Use `explore` for what the code does today, `recall` for recent work and decisions across a project, and `debug` for a current failure without a historical question. A request to restore an old version is a separate operation. Research here leaves the checkout untouched.

**Start with** the behavior or symbol, the historical question and the relevant line of development. Use available project history and authorized records. If only a snapshot exists, describe today's behavior and the specific earlier evidence needed to date it.

## Choose the clock

“Since when?” can mean first authored, first merged into a release branch, first enabled by default or first experienced by customers. Prefer the event the user cares about. When ambiguous, state which event the evidence establishes.

A commit date alone cannot prove a deployment. A change behind a disabled flag can reach a branch long before anyone sees it. Look for release records or configuration changes only if they affect the question.

## Procedure

### 1. Anchor the present

Use [explore](../explore/SKILL.md) to locate the active caller and a distinguishing input. For a timeout, identify which operation waits, what unit it uses and whether a caller overrides the default. Pick an input that behaves differently across the suspected boundary.

Record the current revision, relevant local differences and available history depth. A current behavior visible only in an uncommitted edit has no introducing commit yet. Keep that distinction when reporting the latest committed state.

Read-only Git queries can establish the starting point.

```sh
git rev-parse HEAD
git rev-parse --is-shallow-repository
git status --short
```

### 2. Follow the behavior through changes of name

Start with the narrowest relevant path or symbol. Use line history to locate a candidate, then search for the old spelling, a distinctive constant, a related test or an error message. Follow a rename through its old path. Check separately for copies or split files.

For a hypothetical timeout in `src/export.py`, choose queries that match the evidence.

```sh
git log --follow --oneline -- src/export.py
git log -S 'EXPORT_TIMEOUT' -p -- src
git log -G 'timeout|deadline' --oneline -- src
```

A search for a changed occurrence count can miss a line rewritten with the same token count. A search for changed lines can find formatting noise. Both are ways to find candidates. Inspect their diffs before drawing conclusions.

### 3. Test the candidate against its parents

Read the relevant source, caller and test on each side using revision-qualified file views or diffs. For a move, compare the old path in the parent with the new path in the child. Keep the user's branch, files and index in place.

Apply the same example to both sides. If the constant doubles while the caller halves the unit conversion, the user's wait may be unchanged. If a test appears later than the behavior, record the test as evidence of later expectations.

For a merge, compare each relevant parent. A feature may first reach the main branch at the merge while originating earlier on a side branch. If neither parent contains the final combination, inspect the resolution itself.

### 4. Check the extent of the claim

Look for earlier implementations of the same rule, reversions and later reintroductions. A value may have changed from 10 to 30, back to 10, then to 30 again. Distinguish the first appearance from the start of the current uninterrupted behavior.

If the oldest accessible version already has the behavior, say it existed by that revision. A shallow boundary, imported history or missing branch can hide the origin. Avoid inventing a date for the missing interval or fetching additional history without appropriate access.

### 5. Recover the reason the evidence supports

Use [recall](../recall/SKILL.md) to connect the candidate to an issue, decision record, review discussion or contemporary test. Quote or paraphrase only the relevant public or authorized detail. Attribute rationale to a specific record when possible.

A new failing example can establish what changed for that case. It may suggest a motivation. It cannot establish that a customer complained or that a team chose one approach for financial reasons. Label inferences and distinguish later explanations from contemporary ones.

If someone asks why a rule survived, look for a later decision to retain it. Years without an edit establish persistence. They tell you little about whether anyone reconsidered the rule.

## Common rationalizations

| Shortcut | What it misses |
| --- | --- |
| “Blame points to the author.” | The line may have moved or been reformatted. Track its behavior across the edit. |
| “The issue title matches.” | Check whether the issue discusses this specific input and revision. |
| “It's the oldest result.” | Search older paths and inspect whether the available history ends there. |
| “The workaround was temporary.” | Determine whether its consumers still exist before suggesting removal. |

## Red flags

- **The origin turns out to be a formatter.** Follow the earlier expression and compare both callers.
- **A merge has been treated as a single ordinary edit.** Inspect the relevant parents and integration point.
- **A commit timestamp becomes a launch date.** Seek deployment evidence or narrow the claim.
- **The timeline assigns motives to a person.** Cite an explicit decision or label the rationale unknown.
- **The investigation requires replacing local files.** Read historical objects directly and preserve the working tree.

## Worked example

“Time-machine this odd thirty-second wait. Did the recent export rewrite add it?”

Consider this illustrative history. Revision `f61b320` moves the export client into `src/export.py`. Looking at the old path shows the same 30-second value. A search finds `c42d091` adding `EXPORT_TIMEOUT = 30`. Its parent already passed `30000` milliseconds to a different client.

A 20-second export succeeds on both sides. The new constant marks a unit conversion. Keep going. In `a17ef02` the old deadline increases from 10,000 to 30,000 milliseconds and a fixture adds a 20-second response. A linked decision explicitly mentions slow archive preparation.

**Short timeline**

> The wait predates the rewrite. `a17ef02` raised the limit from 10 to 30 seconds for slow archive preparation. Its test covers a 20-second response. `c42d091` converted units and `f61b320` moved the code. Neither changed that deadline.

If the history ends at `c42d091` and its parent is inaccessible, revise the answer.

> The 30-second wait already exists in `c42d091`, the oldest revision I can inspect. The rewrite preserves it. I can't date the original change or establish its purpose from this history.

If the user asks whether ten seconds would work today, the historical fixture provides a case to test. It cannot settle the present workload.

## Stop and hand off

**Finish with** a concise timeline, revision anchors, the demonstrated behavior change and the basis or limits of the explanation. Pass any proposed removal to a current compatibility check with the historical example attached. Keep historical discovery distinct from permission to remove the branch.

## Verification checklist

- [ ] Today's behavior is tied to a caller, revision and any relevant local difference.
- [ ] The timeline identifies which historical event each anchor establishes.
- [ ] Parent comparisons account for moves, units and relevant merges.
- [ ] Claims about earliest appearance respect the available history.
- [ ] Documented rationale, inference and inaccessible evidence are distinct.
- [ ] The investigation left the checkout unchanged.
