---
name: prototype
description: >-
  Use when an uncertain integration, interaction, library or design cannot be settled by inspection or documentation, such as whether offline edits survive reconnection.
  Build a bounded disposable experiment with a control and a decision threshold; report viable, not viable or inconclusive with observations and cleanup.
  Use implement for an agreed production feature; use benchmark when comparable resource or latency measurements are the actual decision.
---

# Build only what can change the decision

The useful product of a prototype is an observation that someone can act on. If the team would build the same thing after a failure, ask what the trial is meant to decide. A polished demonstration can hide exactly the problem that justified the experiment.

## When to use

- “Can this reader handle a file larger than the process memory limit?” Keep the real reader and measure completion as well as memory.
- “Would people recover an unsaved draft with this interaction?” Give participants a realistic task with a recoverable interruption and observe what they do.
- “Can the existing client resume a transfer after a restart?” Keep the actual restart and persistence mechanisms in the trial.

## When to skip

Look up published guarantees with `research` before spending time rediscovering them. For a precise performance comparison of mature alternatives, use `benchmark`. If the decision is already made and the goal is a durable product change, carry the contract into `implement`. A request for a visual mockup alone does not require an experiment.

**Start with** one open choice, a realistic example, available resources, a time or cost limit and a result that would change the choice. Use an existing user constraint where one exists. Label your own provisional limits and explain how they bound the trial.

```mermaid
flowchart TD
    A["Pin the decision and real boundary"] --> B["Choose inputs and control"] --> C["Isolate the trial and test the instrument"] --> D["Run candidate and retain contrary evidence"] --> E["Decide what survives"]
```

## Procedure

### 1. Write the decision before the first line of code

Frame the alternatives as actions. “See if it works” leaves room to call any output a success. “Choose between local indexing and server search for an offline catalog” makes it possible to identify what could rule a candidate out.

Write competing predictions and a stopping rule. Include a way for the experiment itself to fail. A useful record might read as follows.

```text
Choice        Keep current decoder or investigate the incremental decoder
Pass          Exact records and error offsets, peak process memory under 128 MiB
Abandon       Silent record loss or inability to stay under the memory limit
Inconclusive  Control cannot decode fixture or memory measure omits child process
Budget        30 minutes on the disposable runner, no external services
```

Distinguish a screening threshold from a product commitment. If a cutoff is unknown, choose a comparison that remains informative without it or report the observed range and leave the product decision open.

### 2. Identify the part that must be real

Draw the shortest path from input to observation. Circle the mechanism whose behavior could defeat the idea. Keep that implementation, version and operating condition real. Substitute only work whose behavior cannot decide the question.

For reconnect, an in-memory queue may be fine if the question concerns rendering pending messages. It defeats a question about surviving process death. For interaction design, a static picture can reveal where someone looks first. It cannot establish whether they recover after choosing the wrong command.

List substitutions and their limits. If the necessary service cannot run in an authorized environment, look for a local equivalent with the same relevant behavior. Otherwise narrow the claim or return inconclusive. A mock that always acknowledges a write provides no evidence about ambiguous completion.

### 3. Choose a control, a revealing input and an independent check

Use a known implementation, simple reference calculation or existing interaction as the control. Choose a normal input and the smallest difficult case that could reverse the decision. Include the awkward part of the actual workload, such as one oversized record among many short ones.

Define correctness independently of both candidates. When testing compression, decode and compare the content. When checking a merge, compare the exact edits retained, including order where it matters. A matching count can hide replacement of one record by another.

Keep input, initial state, limits and observation points fixed. Preselect repetitions for noisy measurements and vary run order to expose warm caches. For interaction trials, give equivalent tasks without teaching the intended path. Record prior exposure and distinguish observed mistakes from a participant's stated preference.

### 4. Set up an isolated, disposable trial

Use a temporary workspace and synthetic fixtures. Identify any endpoints, credentials, processes and generated files the trial would touch. Disable unrelated external effects or route them to a local capture. Avoid installing dependencies into the product or using live customer records to make the example feel realistic.

Prepare a reset that returns each run to the same initial state. A fresh process clears memory but may leave files, cookies, caches or queued jobs behind. If persistence is precisely what you are testing, preserve it across the restart inside a run and reset it between runs.

Set the time or resource boundary where you can observe it. Reserve enough of the budget to inspect an unexpected result and account for the artifacts. If setup consumes the allocation, record that cost and stop.

### 5. Prove the instrument can detect a failure

Run the control first. Confirm that it starts from the intended state, exercises the disputed boundary and produces the expected result. A known limitation of the baseline can be useful if you can reproduce it deliberately.

Introduce a small known error into a disposable output or vary a known input. Check that the observation catches it. For a restart test, remove the saved state from a separate control run and confirm that recovery now fails. If the recovered item still appears, another source is repopulating it.

Repair a broken setup within the budget. If you cannot, report exactly which distinction the instrument failed to make. A candidate's apparently better number means little while the control measures a different path.

### 6. Run the smallest candidate and keep contradictory evidence

Implement only the disputed change. Use the same entry point, observation method and correctness checks. Capture the input identifier, configuration, result and any failure before changing anything else. Keep failed attempts visible alongside successful ones.

When a candidate surprises you, distinguish setup error from an actual limitation by changing one condition at a time. If a correction changes the proposed mechanism, name it as another candidate and apply the original threshold again. Do not discard the first result because the revised idea works.

Stop after a decisive failure unless a remaining authorized comparison could change the decision. If measurements straddle the cutoff at the budget limit, report the spread and uncertainty. Avoid selecting only the fastest run or extending the budget until the preferred result appears.

### 7. Decide what survives the experiment

Use **proceed** when the candidate satisfies the stated screen, **abandon** when a decisive requirement fails and **inconclusive** when the setup or evidence cannot distinguish the choices. Name the exact candidate and conditions. An approach that fails on one supported device may still suit a narrower audience if the product owner accepts that scope.

Provide enough information to repeat the trial without retaining a scratch project. Include environment, fixture construction, reset, run sequence, observation method and decisive output. Stop processes you started. Account for temporary files and remove only artifacts you own and can safely discard within scope. Record anything retained and where it lives.

List production concerns that the trial deliberately excluded. A positive result licenses a design recommendation. Product integration, persistent changes and live operation still depend on the user's request and authority.

## Common rationalizations

| Temptation | Correction |
| --- | --- |
| “The demo felt fast.” | Identify the task, observation point and accepted limit. Check that work actually completed. |
| “One more tweak and it should pass.” | Record the current verdict and remaining budget before introducing another candidate. |
| “A teammate knew where to click.” | Account for their prior knowledge and try a task that does not name the control. |
| “We should keep the spike to save time.” | Identify which shortcuts violate production requirements before considering reuse. |

## Red flags

- **The stub performs the disputed behavior.** Restore the real dependency or restrict the conclusion to what the stub leaves observable.
- **Only the candidate gets a warmed cache.** Reset both runs and compare again under matched conditions.
- **A favorable measurement accompanies missing output.** Reject the incomplete run and inspect the first missing result.
- **The success criterion changes after a failure.** Preserve the original judgment and label the new question separately.
- **The trial needs shared credentials or irreversible effects.** Move to an authorized isolated environment or leave that boundary untested.

## Worked example

A photo organizer wants instant thumbnails while importing large albums. The decision is whether a single background worker with a first-in, first-out queue is sufficient. The team allows a twenty-minute local trial. On its reference laptop, the newest selected image must display within 300 ms of selection in all five scripted runs. The thumbnail must belong to the current selection.

**Initial comparison.** Generate twelve synthetic images, each with a distinct visible number. Use the real decoder and view, a local folder and no network. A single click finishes in 82 ms on the existing synchronous path and 96 ms on the worker. The worker keeps the interface responsive. It looks viable.

**Contrary evidence.** Select images 1 through 12 at 20 ms intervals. The first measurement stops on the next paint, 34 ms after the last selection. The painted image says 3. The instrument counted a stale frame as completion. Update both measurements to stop when the painted number matches the selection. Confirm a deliberately mismatched frame fails the check.

The synchronous path paints 12 after 846 ms in a control run measured from the scripted input. The worker's corrected five observations are 801, 829, 817, 844 and 812 ms. The worker drains every obsolete request. Responsiveness alone cannot meet the requirement.

**Example result**

```text
Abandon       One FIFO worker for this selection workload
Evidence      Image 12 missed 300 ms in 5/5 runs. Earlier 34 ms was image 3.
Repeat        Reset view and queue. Use twelve numbered 4000 × 3000 fixtures.
              Select at 20 ms intervals. Time from final input to matching paint.
Next trial    Keep only the newest waiting request and ignore stale completions.
Limits        Local files only. No remote storage or memory-pressure evidence.
Cleanup       Worker stopped. Disposable images and trial code removed.
```

The new proposal remains untested. The trial rules out this queue policy without establishing that background decoding itself is unsuitable.

## Stop and hand off

**Finish with** the verdict, decisive observation, reproduction recipe, exclusions and disposition of temporary resources. When inconclusive, identify the smallest missing observation and what it would settle. End the trial when the agreed evidence or budget is exhausted.

Give `architect` the surviving constraint and failed mechanism if a boundary choice remains. Carry a successful interaction into `specify` with the observed task and its limits. Keep trial measurements separate from requirements the user has accepted.

## Verification checklist

- [ ] The decision, competing predictions, threshold and budget preceded the trial.
- [ ] The real disputed mechanism ran under stated conditions or the conclusion is narrowed.
- [ ] Control and candidate used comparable inputs, reset rules and observation points.
- [ ] The check detects an incorrect result and measures the requested outcome.
- [ ] Difficult cases and contradictory results remain visible in the verdict.
- [ ] Another person can reproduce the trial and identify untested production concerns.
- [ ] Temporary processes, files, data and retained code are accounted for.
