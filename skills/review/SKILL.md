---
name: review
description: >-
  Use to evaluate an existing diff, branch or pull request before merge for introduced regressions, broken caller contracts, unintended side effects, unnecessary complexity or missing coverage.
  Inspect changed paths and relevant consumers against requirements, seek counterexamples and return prioritized location-specific findings with confirmation paths; leave code unchanged.
  Use challenge for a proposal not yet implemented, secure for targeted protection checks or verify for execution evidence of an acceptance claim.
---

# Read the change from the caller's side

A changed line is where to start reading. The reason to report it may be several calls away. A notification sent one line earlier can survive a transaction that later rolls back. A suspicious missing check may be guaranteed by every caller. Test both possibilities before taking a reader's attention.

**Start with** the requested outcome, the intended base and candidate, the relevant project standards and the scope of review. Keep assessment read-only. Use isolated checks that leave the patch, index and user data untouched.

For GitHub operations, follow the [GitHub adapter](../../adapters/github.md) before accessing the remote.

## When to use

- “Review this PR for regressions before merge.” Establish what changed relative to the intended target and give the author reachable cases to address.
- “Check this branch against the acceptance criteria.” Connect each criterion to the implementation, its callers and the evidence that would fail if the promise broke.
- “Look at my uncommitted changes, including the new files.” Inspect the intended working state and identify unrelated edits you excluded.

## When to skip

Use `challenge` to examine a design that has no patch yet. Use `verify` to demonstrate a specific claim through execution when the user wants evidence about the current result irrespective of who introduced it. A focused assessment of permissions and disclosure belongs with `secure`.

A review request leaves implementation, publishing review comments and approving a merge outside scope. If the user also requested corrections, preserve the findings and their evidence before beginning that separate edit. Avoid presenting your assessment of your own work as independent review.

```mermaid
flowchart TD
    A["Identify candidate and expectations"] --> B["Trace effects across boundaries"] --> C["Build and test counterexamples"] --> D["Check maintainability and coverage"] --> E["Rank actionable findings"]
```

## Procedure

### 1. Identify exactly what is under review

Determine the comparison from the request and repository state. For a proposed merge, identify the target branch and the point from which the candidate diverged. For a stacked change, check whether the immediate parent already contains the earlier work. Comparing every layer to the main branch can attribute another author's change to this patch.

For a local review, inspect staged, unstaged and relevant new files. Determine whether the request covers the staged snapshot, the final working tree or both. A new module may work locally and still be absent from the proposed snapshot. Track generated outputs, dependency declarations and lockfiles alongside source changes.

If the intended base is unavailable, continue with checks that can establish current behavior. State where attribution is unresolved. Avoid switching branches, overwriting files or refreshing generated outputs in the user's tree to make comparison convenient.

### 2. Derive expectations independently of the implementation

Read the request, accepted examples, public contract, current callers and local standards before adopting the patch author's explanation. Identify deliberate behavior changes and promises that must survive. Record conflicting expectations and the decision they affect.

```text
Requested      Notify recipients only about committed invitations
Must survive   Failed creation sends nothing, retry creates one active link
Evidence       Transaction owner, delivery adapter, failure-path tests
Open           Whether delivery is immediate or deferred until commit
```

Check whether tests changed their expectations alongside production behavior. Read the old assertion and why the new one differs. A changed test can express a legitimate new requirement or discard the only protection for a supported caller.

When independent review is requested, check whether the evaluator authored the work or relied on the author's conclusions. Use another reviewer only when authorized and useful. Disclose any limits on independence, including evaluating changes from your own earlier turn.

### 3. Follow material changes across boundaries

Group hunks by behavior. Start with those that affect irreversible writes, access decisions, persisted formats, shared defaults and failure handling. Follow each changed value from a real input to its last relevant consumer. Include code outside the diff that interprets the new result.

At each boundary, ask which invariant the old code enforced and where it lives now. If rejection moved earlier, check whether cleanup still runs. If validation moved later, check whether a record or external effect can precede it. For a changed default, trace an old message that omits the field.

Look for less obvious consumers such as command-line tools, background workers, generated clients, imports by public name and old configurations. A change can be compatible with every caller in one package while breaking readers deployed on another schedule.

### 4. Build a counterexample and try to defeat it

For each plausible defect, name an initial state, trigger and sequence that reach the changed decision. State the concrete consequence. If the argument requires an impossible input or an unsupported execution mode, set it aside.

Read surrounding guards and relevant implementation details. Could normalization remove the case? Does a transaction defer the side effect? Is the callback invoked only after success? Determine which adapter the actual configuration loads. An interface name alone rarely settles these questions.

Compare the identical case on the base. Drop a claim of regression when the same effect already occurred and exposure did not change. If a pre-existing weakness becomes newly reachable, identify the new caller and what it exposes. Separate material unrelated observations from the ranked patch findings.

### 5. Test the strongest surviving concerns

Run the smallest safe existing check that can establish the claim. Inspect test selection and actual assertions. When a reproduction requires setup changes, use a permitted disposable copy or in-memory fixture. Keep external actions inert. Inspect test scripts before running them if they might regenerate tracked files or contact a live service.

Compare results under equivalent conditions on base and candidate when feasible. Retain the specific failing value and its consequence. A failure caused by a missing dependency is evidence of a test limitation unless the patch itself introduced that missing dependency.

If execution is unavailable, trace the source precisely enough for another engineer to repeat the reasoning. Label the conclusion as a prediction and provide the shortest confirming check. A clearly reachable defect can deserve attention even when the environment cannot run the test.

### 6. Assess maintainability and missing coverage

For an added abstraction, describe the concrete maintenance burden. Does one new rule now require changes in several switches? Do multiple configuration defaults resolve in conflicting orders? Propose a smaller alternative that satisfies the same requirements. Omit taste-based rewrites and naming preferences with no practical consequence.

For a missing test, state the behavior that could regress undetected and the nearby test that fails to cover it. Distinguish a coverage gap from an observed implementation defect. A precise check for rollback after a sent notification is more useful than a request for a higher coverage percentage.

### 7. Rank and write actionable findings

Use the project's severity conventions if present. Weigh consequence, reachability, affected population, reversibility and available recovery. Lead with the highest-impact supported defect. Group repeated symptoms of one decision under a single finding when the same correction addresses them.

Anchor each finding to the smallest changed location responsible for the behavior. Include the triggering condition, mechanism, impact, evidence and a bounded confirmation or correction. Use a secondary reference for a distant caller if needed. Avoid pasting a large replacement implementation into a review.

Keep genuine policy questions separate. If no defect survives investigation, say so plainly and identify what you examined, what you executed and which risks remain untested.

## Common rationalizations

| First impression | Follow-up |
| --- | --- |
| “The branch deleted a validation check.” | Find the new owner and confirm every supported path passes through it. |
| “The author says the queue is transactional.” | Inspect the selected adapter and when an external reader can observe the message. |
| “A passing test covers this method.” | Find the assertion that would distinguish the proposed failure from success. |
| “This is worth mentioning just in case.” | Specify a reachable trigger or narrow the point to an explicit unresolved question. |

## Red flags

- **The comparison includes an unrelated parent branch.** Reconstruct the intended base and reassess attribution.
- **The proposed input cannot reach the changed line.** Confirm the guard and discard the claim when it holds.
- **A finding describes a risk without a consequence.** Trace the resulting state or consumer-visible failure.
- **The review labels an existing defect as new.** Compare the same path on the base and identify any new exposure.
- **The reviewer starts editing the candidate.** Preserve the evidence and leave remediation for an authorized implementation step.

## Worked example

> Review the invitation PR. It moves notification dispatch into the creation transaction so every accepted invitation gets a message.

The changed controller calls `dispatch` after inserting the invitation and before commit. An initial concern is that a failed commit could leave a recipient with a dead link. The controller test records calls immediately, so the test appears to confirm it.

Inspect the configured web adapter. It registers a callback that runs only after commit. A local rollback test produces zero deliveries. Drop the controller finding. Then inspect a changed bulk-import caller that constructs the same creation service with a different adapter.

| Case | Base | Candidate |
| --- | --- | --- |
| Web creation rolls back | No message | No message |
| Bulk creation commits | One message | One message |
| Bulk creation rolls back | No message | One message, no invitation |

In this synthetic example the bulk adapter writes immediately to a recorder outside the transaction. The previous bulk caller invoked dispatch only after successful commit. The issue belongs at the new bulk wiring, where a real supported path loses its guarantee.

An example review response follows.

> **High · `bulk/invitations.py:84` · Bulk recipients can receive invalid links.** When a batch fails at commit, the immediate delivery adapter has already sent messages for rolled-back rows. The isolated rollback case recorded one delivery and zero invitations on the candidate, versus zero deliveries on the base. Use the existing deferred adapter for this path and retain a forced rollback case.
>
> Compared the bulk and web callers against their immediate parent. The web adapter deferred delivery correctly. Tests used an in-memory recorder. Provider delivery was outside scope. This was a self-review.

## Stop and hand off

**Finish with** ranked findings, then open questions, coverage, independence and limits. When a missing base prevents attribution, specify exactly which comparison would settle it. Give `debug` a reproducible failure if the user subsequently requests investigation.

Leave the patch intact. A clean review means no substantiated issue emerged within the examined scope. Avoid implying that unexecuted environments, other revisions or deployment decisions were approved.

Use the [PR summary](../../templates/pr.md) to check whether the author’s evidence covers the stated change and recovery plan.

## Verification checklist

- [ ] The intended base, candidate, relevant new files and limits of independence are clear.
- [ ] Changed contracts were compared with requirements and traced through actual callers.
- [ ] Each defect has a location, reachable trigger, consequence and evidence that survived contrary checks.
- [ ] Pre-existing behavior, new exposure, coverage gaps and optional suggestions are distinguished.
- [ ] Results identify actual execution, source-based predictions and untested areas.
- [ ] The assessment preserved the patch and user data.
