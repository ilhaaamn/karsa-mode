---
name: verify
description: >-
  Use when an outcome needs direct proof: a completed fix, integration, accepted job, retry, restart, permission check or artifact may appear successful without meeting its real contract.
  Bind each claim to the revision, fixture and expected observation; run a meaningful control and inspect the resulting state through its real consumer.
  Return demonstrated, contradicted or untested verdicts. Use debug to diagnose observed failure, review to inspect a patch or benchmark for a quantitative claim.
---

# Verify the outcome a person relies on

A test can be perfectly correct and still answer the wrong question. A worker accepts an export, a file appears and a spreadsheet opens. None of those observations tells you whether all of yesterday's transactions made it into the file. Decide what a person will rely on, then make that particular fact observable.

Verification earns its cost when a plausible failure can survive the existing checks. A small label change may need one look at a rendered screen. Replacing an importer's storage layer calls for observations after commit, retry and restart. Choose the depth from the consequences of a false success.

For GitHub operations, follow the [GitHub adapter](../../adapters/github.md) before accessing the remote.

## When to use

- “Can we call the import fix done?” Re-run the original failure and inspect the corrected state through its normal reader.
- “CI passed. Does that cover the case in the issue?” Check exactly which inputs, configuration and assertions the run exercised.
- “Show that removing this permission takes effect immediately.” Pick an already-open session and a new one. Verify the relevant action and resulting state in each.
- During implementation, use this when the easiest check stops before the point where the feature promises a result.

## When to skip

When the question is why something already known to fail behaves that way, take the failing example to `debug`. Use `review` to evaluate a design or patch for weaknesses. Use `benchmark` for quantitative comparisons where natural variation could reverse the result. If the request is only to design a test strategy, provide a runnable plan and label the outcomes pending.

**Start with** specific claims, target revision and environment, available fixtures and permitted commands.

## Decide what you can safely observe

Look for project-supported test accounts, temporary stores, local runners and reset instructions. Find out what a command writes before running it. A test suite can still contact a real payment processor or email real people when the environment is misconfigured.

If the decisive environment is unavailable, run the safe portion. State which claim the smaller experiment can settle. Explain precisely what the missing environment would change. Protect uncertainty from being lost between a progress report and the final answer.

```mermaid
flowchart TD
    A["Define claim and candidate"] --> B["Distinguish the run and control"] --> C["Run the focused check"] --> D["Cross the disputed boundary"] --> E["Challenge the result"] --> F["Record a verdict per claim"]
```

## Procedure

### 1. Write the claim before running anything

Turn each acceptance criterion into a row with a starting state, action, expected observable result and a concrete failure. Separate claims that could have different answers, such as upload accepted, file readable and file durable across restart.

Require an observation that could come out differently if the claim were false. For an upload, “no exception” fits both a correctly saved file and a handler that returned before writing. Reading the saved bytes back with another client distinguishes those outcomes.

| Promise | Distinguishing observation | Misleading substitute |
| --- | --- | --- |
| All records exported | Parse and compare identities and fields | File exists |
| Rejected edits have no effects | Re-read state and count emitted events | Error displayed |
| Setting survives restart | Start a new process with the same store and read it | Value visible before shutdown |
| Retry is safe | Compare durable effects and result identities across requests | Each request returned success |

### 2. Identify the thing under test

Record the revision, relevant local edits, build target, configuration and test identity. Confirm the running process or built artifact includes the change. Discover the project's supported commands and required services from its own instructions and CI. Prefer an existing project verification note (for example `.karsa/verification.md`), test scripts, build tasks, CI workflows and documented fixtures over a newly invented test harness. Read only relevant entries. Confirm referenced commands still exist and that their prerequisites and environment are safe; the note is evidence about available checks, not authorization for arbitrary commands.

Choose the cheapest existing check that would settle each claim, then add a focused check only for an uncovered boundary. For example, a Spring Boot project might already have a Testcontainers retry test, a Next.js project might have a Playwright smoke script, and a Flutter app might have an integration test on a supported emulator. Do not assume these tools are installed. Where a repeatable new verification procedure proves useful, propose recording its commands, prerequisites, expected observation, limitations and cleanup in the project's existing docs (or an optional verification note) rather than duplicating the entire skill. A verification-only request does not authorize persistent edits.

For a running service, check its build identifier, loaded configuration and process start time. For a library, determine which copy the caller actually imports. A successful run against an installed release says little about an edited checkout.

If the build needs regeneration, perform the documented local build and confirm the consumer is using its output. If the project has no build identifier, record the source state, rebuild command and fresh launch instead of inventing precision.

### 3. Make the run distinguishable

Use an isolated fixture with a fresh identifier or unusual known value. Check the initial state before performing the action. Decide how to reset it without deleting unrelated data.

For overwrite behavior, keep the same location across attempts and change the payload. For independent creations, vary both. For duplicate suppression, hold the logical request identity constant across retries and use a new identity for a genuinely separate action. Resetting between steps in a retry sequence would destroy the very condition under test.

Write down the expected number of new records, messages or files. Observe the initial count so pre-existing data cannot supply a false pass.

### 4. Establish a control

Run a known-good case and a case that must be rejected or produce a different result. Verify the harness can actually observe the difference. Where safe, run a regression case on the prior revision to confirm it catches the old defect.

If a denial check passes for every identity, verify a permitted user can perform the same action against the same fixture. If both are denied, the fixture may be missing or the service unreachable. Diagnose that first. If the observer cannot see the controlled difference, repair the observation before interpreting the candidate.

### 5. Run the focused check

Capture the command, exit status, selected test names, counts, skips and relevant assertion. If execution fails during setup, record the setup failure separately from the behavior under test.

Run the smallest named check first, then use the normal project entry point. Verify both discover it. Inspect output from individual jobs when a wrapper combines multiple commands. Record failures even if an automatic retry ultimately turns the overall run green.

When a test fails, distinguish a violated requirement from a bad expectation. Compare the input and contract before editing either the product or the assertion. Verification-only requests end with a report unless a fix was also requested.

### 6. Cross the disputed boundary

Drive the public operation and read its effects through a real consumer. For async work, follow this run's job ID to a terminal state within a bounded wait. For persistence, reopen from a fresh process. For permissions, repeat as a denied actor and inspect state.

If the job times out, distinguish “not observed by the deadline” from “will never complete.” A missed contractual deadline is a failure of timeliness even if eventual completion is still unknown. A missing observer may leave both claims unresolved.

Where a visual result matters, inspect a rendered state at the relevant viewport and input mode. Check the action a user needs to take. A screenshot of a control cannot establish keyboard activation or the effect of pressing it.

### 7. Challenge the result

Choose a boundary, interruption or retry according to likely harm. Compare output and side effects against the prediction. Count writes and check preserved data as well as returned values. If the outcome varies, report the attempts and conditions.

Choose one realistic failure point. For a transfer, disconnect after the receiver has accepted part of the data, resume, then compare total length and content. A disconnect before sending the first byte proves only that a new request can start.

If reports conflict, vary a single factor such as worker version or cache warmth. Keep the earlier result. A passing run after deleting an existing file cannot refute a failure that requires that file to exist.

### 8. Close each row

Compare actual to expected. Mark demonstrated only for the exercised scope, contradicted for an observed mismatch and untested for missing proof. Record the smallest safe next check for gaps. Clean up owned fixtures and rerun affected checks after any further edit.

Make the evidence reusable. Capture the smallest command or sequence needed to repeat the finding, a safe identifier and the decisive observed value. A report of “all checks pass except one” obscures which promise failed. Lead with the unsupported or contradicted promise when it changes the decision.

## Common rationalizations

| Temptation | What to do instead |
| --- | --- |
| “The fixture has 100 rows and so does the result.” | Compare key sets, duplicates and critical values. One missing row and one duplicate cancel out. |
| “We already tested the endpoint before the last edit.” | Check which data paths the last edit changed. Repeat the observations that depend on them. |
| “The user only asked for a quick check.” | Choose the most discriminating safe observation and make its limited scope explicit. |
| “Staging is inaccessible, so there is nothing to verify.” | Exercise the local contract and identify the specific external effect that still needs staging. |

## Red flags

- **Green exit, zero relevant tests.** Inspect discovery filters and skipped suites. Run a named case and confirm its assertion or leave the claim untested.
- **Output existed before this run.** Change the input marker and follow it through to a fresh artifact. A recent timestamp alone cannot establish provenance.
- **Mock supplies the very result being claimed.** Narrow the verdict to the surrounding code. Identify the integration run required to establish the external effect.
- **A retry hides a failure.** Keep the initial result and reproduction conditions. Resolve the discrepancy or flag it as intermittent.
- **A success came from an unrelated run.** Bind the current request to its own job, artifact and reader. Keep prior artifacts separate.
- **An assertion is weakened to match today's output.** Return to the agreed acceptance example. Resolve any disagreement before counting the new assertion as proof.

## Worked example

Suppose a user asks, “The export bug is fixed. Can I send these files to Finance now?” The fix is supposed to include transactions posted at the end of the reporting day. Work in a disposable account. No files need to be sent.

**Define the checks.** The contract uses account-local calendar dates. In this example the account uses UTC+02:00 on the test date. Create the following synthetic transactions. Give B a description containing a comma so a naive line split will also be exposed.

| Row | Local timestamp | Expected in the 12 May file |
| --- | --- | --- |
| A | 12 May 00:00:00 | Yes |
| B | 12 May 23:59:59 | Yes |
| C | 13 May 00:00:00 | No |

**First observation.** The named test succeeds. Read the fixture. Its account is configured for UTC and all postings occur at noon. Retain that result as a basic control. It does not address the boundary.

**Follow the real path.** Submit the report through the normal client and capture job E17. The client shows a completed export. Open E17 through the download link and parse the result with a CSV reader that honors quoted fields. It contains B and C. Even the expected row count is correct.

**Try to refute the finding.** Verify the account timezone in the running worker and read the original three records through the service. Confirm E17 refers to the new inputs. Run the neighboring day as E18. If C appears on the wrong day, show both observations. Avoid claiming a timezone conversion defect until the cause has been traced.

**Example response**

> Hold the export for this account. In the local test build, the 12 May report contained B and C. It should contain A and B. Job E17 completed and the CSV was readable, but the date selection was wrong. The existing UTC test passed.
>
> To reproduce, use an account at UTC+02:00 and the three boundary postings above, request 12 May, then compare the downloaded IDs. No production data was accessed. Whether other timezones are affected is still open.

If the download endpoint had been unavailable, the verdict would instead establish job completion and leave the contents untested. An inaccessible file cannot supply the missing observation.

## Stop and hand off

**Finish with** a verdict per claim (demonstrated, contradicted or untested), reproduction commands, observations and remaining risk. If a mock replaces the decisive boundary or execution is blocked, state the narrower result and what would close the gap.

Stop when each material claim has a disposition and another identical run would add no useful evidence. For an intermittent defect, state how often the relevant condition occurred and why the sample limits confidence. Send a reproducible mismatch to `debug`, a repeated false positive to `enforce`, or a candidate's verified scope and remaining risks to `release` when requested.

If the project has no established format, use the [project verification note template](references/verification.md).

See the [project adapters](../../adapters/README.md) for examples of how to confirm local checks.

## Verification checklist

- [ ] Each acceptance criterion has an expected observation, actual result and explicit verdict.
- [ ] The revision, configuration and fixture identify exactly what ran.
- [ ] The intended checks ran and a control distinguished a bad result from a good one.
- [ ] Evidence reaches the claimed boundary, with all substitutes and skipped checks disclosed.
- [ ] Boundary and failure cases include checks for unwanted effects where relevant.
- [ ] Commands and sanitized observations are reproducible, and evidence still applies to the final state.
- [ ] The affected user or downstream consumer could distinguish success from the chosen failure.
- [ ] No reported success depends on a later reset that removed the original triggering condition.
