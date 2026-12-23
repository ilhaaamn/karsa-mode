---
name: debug
description: >-
  Use when a specific behavior is wrong, such as a regression after an upgrade, flaky test, unexpected response, missing state or intermittent duplicate write.
  Reproduce a failing and healthy path, test competing hypotheses and isolate the first incorrect state; report the supported cause or next experiment, and replay a regression after an authorized fix.
  Use explore for orientation without a known defect, triage for active incidents, or verify to establish whether an expected outcome holds.
---

# Find the first wrong state

A saved item disappeared. The trace ends with a failed lookup. The reader could be working perfectly. Did the writer accept the item, commit it under the expected key and leave it there until the read?

**Start with** the reported action, expected and actual outcomes, affected revision and environment, and a failing input or trace. Separate clues like “started after the upgrade” from observations like “the third request returned an empty list.”

## When to use

- “The export says complete but still contains yesterday’s values.” Follow two distinct inputs across successive invocations and inspect the file a consumer actually opens.
- “Since the upgrade this test fails every third run. Fix it.” Preserve the sequence, including earlier passing attempts. Repetition itself may change state.
- “Explain why this request timed out. Leave the code alone.” Use existing evidence and safe, isolated experiments. Stop with the diagnosis, even if the patch looks obvious.

## When to skip

Use `explore` for a question about where a value comes from with no reported mismatch. Use `verify` when asked to establish whether a claim holds. If a check disproves the claim and the user only asked for evidence, report the failing case and leave repair out of scope.

For rising failures, ongoing data loss or suspected exposure, preserve useful sanitized evidence and prioritize `triage`. The incident owner decides containment and recovery. A live operation with an unknown outcome is unsafe to replay just to see what happens.

```mermaid
flowchart TD
    A["Capture a failing assertion"] --> B["Reproduce and minimize"] --> C["Find the first divergence"] --> D["Distinguish competing causes"] --> E["Protect the failure and fix its cause"] --> F["Replay failure and control"]
```

## Procedure

### 1. Write the assertion that fails

Find the promise in the caller, public contract, acceptance example or last known good behavior. State when it must hold and who can observe it. “Saved” could mean visible to this process, visible after restart or delivered to another system. A check against the wrong lifetime can pass forever.

Keep a short reproduction note.

```text
Build      r18, disposable working directory, same output path
Actions    export A, read report, export B, read report
Expected   A then B under the documented overwrite option
Observed   A then A, both commands exited 0
Control    B alone in an empty directory produced B
```

If callers disagree about overwriting, establish what each path does. Check whether old tests match the current contract. Resolve any remaining conflict with the responsible owner before changing behavior.

### 2. Reproduce before changing the conditions

Start at the reported entry point on the affected revision. Use a disposable copy with synthetic identifiers and inert substitutes for external effects. Keep the properties that could matter, including repeated keys, permissions and event order. Record the command, first relevant error, actual output and durable effects. Check that the selected tests ran.

If the local run succeeds, compare artifacts, effective flags, dependency versions, input shape and state left by prior work. A dependency pinned in source may differ from the copy a running worker loaded.

For intermittent failures, record failures per attempt, seed, worker count and reset policy. Keep one healthy run under the same setup. If every third attempt fails, compare nine requests in one process with nine fresh processes to test for state surviving between requests.

### 3. Reduce the case without changing the failure

Remove one field, dependency or preceding action. Repeat the same assertion and compare the failure location and resulting state. Restore the last removal if the symptom disappears or changes. A shorter command that now fails during authentication tells you nothing about the missing export.

Keep the closest passing case. For an order-dependent test, run the failing test alone, then after the smallest sequence that triggers it. Preserve the original order while narrowing the preceding tests. If two tests together leave a bad fixture, dropping either can make the other look innocent.

For retries after timeouts, simulate a lost reply after a local commit. A substitute that fails before writing cannot exercise the duplicate a retry might create.

### 4. Locate the first broken promise

Line up the two runs by operation and stage. Compare what arrived, which decision was taken and what left each boundary. Start midway along a long path if an authoritative observation is cheap. A correct stored record shifts attention toward retrieval. A wrong record sends you back through commits, transformations and input.

Distinguish an expected difference in setup from the first invalid decision. An existing file is a legitimate input. Skipping a requested overwrite because the file exists is where the behavior breaks. Trace that decision forward until it explains the stale bytes.

Where evidence is missing, observe the smallest useful fact, such as a version, branch name or affected row count. Use temporary instrumentation only within scope. Keep credentials, payloads and private histories out of traces. If logging changes the outcome, control the event order in a fixture and repeat without the logging.

### 5. Make the explanations disagree

For each credible explanation, predict what the same probe will show and what would rule it out. Choose the cheapest safe probe whose outcomes point in different directions. Two theories that both predict a timeout need a better question.

Suppose a retry creates a second import. Compare operation keys at submission and at the write boundary. Two distinct keys at submission implicate retry construction. One key arriving twice intact shifts attention to whether the writer recognizes prior work. If the second key changes in transit, investigate the transformation before editing either endpoint.

Change one factor, then restore it where feasible. For a race, use a barrier or a controlled scheduler to force the suspected order and compare it with sequential execution. If a prediction fails, drop or revise the explanation. If every prediction fails, revisit the earliest observation both runs genuinely share.

**For diagnosis alone, stop here.** Report the mechanism and its limits, or the surviving explanations and the next distinguishing observation. Leave the product and permanent tests untouched.

### 6. Pin the failure and repair its cause

For a requested fix, add the smallest durable regression that reaches the responsible boundary. Run it against the unfixed behavior. Inspect the failed assertion. A missing fixture or an unavailable service can make a test fail before the defect is reached.

Correct the decision that first violated the contract. Inspect other callers of that decision. If retry handling changes, check that the same operation takes effect once while a genuinely new operation with identical content still works. A blanket content filter can make duplicate counts look perfect by discarding valid work.

### 7. Replay from known state

Reset between independent cases and preserve state within each triggering sequence. Run the regression, original entry point and healthy neighbor. Compare the effects users depend on, including persisted values and downstream work. Remove temporary probes and repeat the decisive check.

Report intermittent results separately for forced and ordinary schedules. A passing forced schedule establishes coverage of that order. A quiet sample of ordinary traffic leaves rarer orders open. If failures remain, compare their first incorrect states before assuming the fix was incomplete or a second bug exists.

## Common rationalizations

| Temptation | Correction |
| --- | --- |
| “The merge touched this line.” | Replay the same input on either side with equivalent configuration. Identify which changed decision explains the symptom. |
| “Clearing the cache fixed it.” | Check whether clearing also restarted the worker or discarded pending work. Vary those effects separately. |
| “The test is flaky, so rerun it.” | Retain the failing seed and predecessor order before a rerun destroys the useful comparison. |
| “The exception is gone.” | Read back the requested result and count effects. An early return can hide every error by skipping the operation. |

## Red flags

- **The control uses another account and another revision.** Hold one constant before attributing the difference to the other.
- **A sleep makes the test reliable.** Identify the event being awaited and control its completion explicitly.
- **The fixture always returns success.** Exercise the actual failure boundary, including a committed write followed by a lost reply when relevant.
- **The only evidence is the last exception.** Find the earliest invalid input or decision that explains why the exception occurred.
- **No run or trace separates the theories.** Keep the cause open and specify which missing observation would change the diagnosis.

## Worked example

> Adding tea and rice in quick succession sometimes leaves only rice. Both requests say success. Fix it.

Model each add as a read followed by a write. Start each trial with an empty cart at version 7. The contract promises that both accepted additions survive. Try all six orders that keep each read before its write. The two sequential orders pass. The four overlapping orders each lose the first item written.

A tester reports that refreshing once restored tea. Test stale reads first by comparing the display with committed storage after both requests finish.

| Explanation | Prediction on a failing pair | Evidence against it |
| --- | --- | --- |
| Stale display | Storage contains both items | Storage contains only rice |
| Tea never committed | No successful tea write | A committed version contains tea |
| Rice overwrote tea | Rice replaces the cart using an older snapshot | Rice built its replacement from the committed tea version |

The independent read finds only rice. Drop the display explanation for this pair. Inspect the write history using the two synthetic operation IDs.

```text
tea    read v7    []
rice   read v7    []
tea    commit v8  [tea]   acknowledged
rice   commit v9  [rice]  acknowledged
fresh  read v9    [rice]
```

The tea commit rules out the second explanation. Reading version 7 twice is legal. The first wrong decision occurs when storage accepts the rice replacement based on version 7 after version 8 has committed.

Pause rice after its first read, let tea commit, then resume rice. The regression fails with only rice. Move the rice read after the tea commit and both survive. Restore the failing order. Require the stored version to match atomically on replacement. On conflict, reload and reapply just the pending addition within the existing retry limit. Assert that exhausted conflicts return an error.

A repair report for this fixture could read as follows.

> Both adds read version 7. The second write replaced the first without checking the version. The regression lost tea before the fix and retained both items afterward. The writer now rejects stale replacements and reapplies the pending addition to fresh state.
>
> On fresh carts the forced order failed 10/10 before and 0/10 after. Across all six orders, failures fell from 4/6 to 0/6. Sequential pairs passed both times. The conflict limit test returned an error as expected. Those counts describe the model. The actual client path and production failure rate remain unverified.

## Stop and hand off

**Finish with** the reproduction, expected and observed effects, causal chain and strongest contrary evidence. For a repair, include what changed, the before and after results and any environment still untested. Pass the exact sequence and stored-state assertions to `verify` when broader integration evidence is needed.

If isolation stalls, leave a specific next move. “Both requests reached the writer with one key. We lack the first commit outcome. Compare committed operation IDs before replaying anything” gives the next investigator a safe place to start.

## Verification checklist

- [ ] The case identifies the input, environment, revision, expected behavior and observed mismatch.
- [ ] A healthy comparison or controlled experiment separates plausible causes, or the missing observation is named.
- [ ] The explanation connects the trigger to the user-visible effect and identifies uncertain links.
- [ ] For a repair, the regression failed for the original reason and passed after the change.
- [ ] Replay covered the original path, a healthy neighbor and relevant stored or external effects.
- [ ] Intermittent results include attempt counts and the conditions under which they were measured.
- [ ] Temporary diagnostics are gone and untested environments or schedules are explicit.
