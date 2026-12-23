---
name: parallelize
description: >-
  Use when an accepted plan contains independent, ready implementation or investigation tasks that can be delegated in isolated contexts or worktrees with separate ownership.
  Pin a shared baseline, define outcomes and file or resource boundaries, integrate results and verify actual consumers against producers.
  Use decompose to identify tasks and dependencies first; execute sequentially when ownership overlaps or delegation is unavailable or unauthorized.
---

# Separate work before assigning it

A parser and a renderer can live in different directories and still disagree about the shape of one row. Two tests can write to different directories and still reset the same database. Independence requires a stable agreement about what crosses between tasks and a separate accounting of what each task can change.

**Start with** the authorized execution method, ready tasks, a shared baseline and an acceptance check for the combined result. Keep responsibility for the final outcome with the integrator.

## When to use

- “Coordinate these independent parser and renderer changes in separate worktrees and integrate them.” Check the shared schema and fixture before assigning either side.
- “These approved tasks touch disjoint packages. Run them in parallel and bring back one tested change.” Allocate test resources and decide who owns shared artifacts.
- “Integrate the two workers’ returns.” Reconstruct their actual starting states and inspect the changes before combining them. Skip dispatch when the work already exists.

## When to skip

Use `decompose` when the deliverable is a task graph or the shared interface still needs discovery. If the first task determines the second task's inputs, complete that decision first and reassess what can overlap.

A request for faster progress alone supplies no authority to delegate. Check the active instructions and available facilities. If delegation is unavailable, do the work sequentially within scope. If the user asks only for assignment briefs, stop after drafting them. Permission to use workers does not authorize publishing, committing, deleting contexts or accessing shared infrastructure.

```mermaid
flowchart TD
    A{"Independent work and delegation authorized?"} -->|No| B["Execute sequentially"]
    A -->|Yes| C["Pin baseline and assign isolated ownership"]
    C --> D["Resolve drift and inspect each return"]
    D --> E["Integrate in dependency order"]
    E --> F["Account for remaining work and resources"]
```

## Procedure

### 1. Decide whether the split saves work

For each candidate task, identify what it consumes, what it produces and how to check it. Mark inputs that exist now and inputs another task must create. Split along stable interfaces where a worker can finish an observable behavior without guessing what a neighbor will decide.

Compare likely overlap with setup, coordination and integration effort. Two small edits followed by one expensive shared build can be cheaper in sequence. Two substantial changes with a fixed interface and independent tests are better candidates.

Keep serial work visible. A shared schema change might take one person first, followed by simultaneous client and worker updates, followed by one integration check. If a late decision invalidates both updates, the apparent time saving disappears.

### 2. Pin the exact starting state

Record the base revision, relevant local differences, generated inputs, contract version and outcome of a baseline check. Inspect tracked and untracked work. A new worktree at the same revision may lack the uncommitted schema the current caller uses.

Make necessary inputs available through the authorized isolation mechanism. Share the smallest relevant artifact. Keep unrelated changes, private history, credentials and unsafe environment files outside assignments. Never assume copying an entire working directory is necessary.

Have each context confirm an observable fact about its inputs, such as the expected field in a fixture and the result of its existing compatibility test. If a worker sees an older version, resolve the mismatch before it builds against a different contract.

### 3. Assign ownership beyond source files

For each task list writable paths, read-only dependencies, temporary outputs, generated files and runtime resources. Reserve one owner for lockfiles, generated clients, shared fixtures and integration edits. Identify who will run commands that update files outside the invoking package.

| Resource | Reader worker | Preview worker | Integrator |
| --- | --- | --- | --- |
| Source and tests | Reader only | Preview only | Shared connection |
| Contract fixture | Read | Read | Sole writer |
| Test store | Disposable store R | Disposable store P | Fresh store I |
| Generated catalog | Leave unchanged | Leave unchanged | Regenerate once |

Check ports, queue names, caches, service tenants and temporary paths. Confirm the effective configuration, including defaults. If both suites reset one store and isolation is unavailable, serialize those suites. Independent source edits can continue while exclusive checks wait.

### 4. Give each worker a bounded assignment

Describe the outcome, common baseline, allowed writes, exclusions, contract, acceptance command and expected evidence. Name the condition that requires pausing a specific action. Avoid prescribing private implementation details that belong to the worker.

```text
Outcome    Render every imported row, including a rejected row
Base       r42 plus agreed row fixture v3
Write      preview package and its tests
Read       v3 fixture and schema, no changes to either
Resources  Store P, preview output directory only
Check      Project preview suite, including mixed valid and invalid rows
Pause      Missing field, fixture mismatch or required edit outside preview
Return     Changed paths, test command and counts, assumptions, pending work
```

Use only approved contexts and worker capacity. Retain the mapping of task to owner and actual location. Provide workers the minimum relevant context and keep their authority within your own. Avoid further delegation unless separately permitted.

### 5. Resolve drift while unaffected work continues

When a worker needs a shared change, request the smallest concrete example that cannot work under the current agreement. Compare it with the other side's expectations. Determine whether the problem is a local mistake, an outdated input or a genuine contract gap.

For a local mistake, return the correction to its owner. For an outdated input, align that context and repeat affected checks. For a contract gap, pause dependent edits, identify one owner for the decision and distribute the revised example before resuming. Let unrelated work continue.

If a worker becomes unavailable, locate and preserve its partial work. Confirm that it has stopped writing before assigning the same files elsewhere. A delayed status update is insufficient evidence of exclusive ownership.

### 6. Inspect each return against the assignment

Collect changed and new files, exact commands, observed outcomes and unresolved assumptions. Compare the actual diff with the pinned baseline and allowed paths. Inspect generated differences, temporary changes, missing tests and behavior added outside the request. Distinguish pre-existing edits from worker output.

Read the tests, especially local substitutes. Compare their fixtures with the agreed contract. A worker can report a passing suite that used an obsolete sample or never selected the new case. Reproduce the narrow check when the evidence leaves that uncertain.

Quarantine an overlapping edit from integration until ownership and semantics are resolved. Preserve both versions and compare the intended behavior. A clean textual merge can still leave incompatible assumptions about nulls, field names or ordering.

### 7. Integrate in dependency order

Bring accepted changes into the intended integration context using the authorized workflow. Apply shared contracts before dependent callers. Run the narrow compatibility check after each meaningful addition. If the check first becomes runnable only when both sides arrive, record that dependency.

Feed the actual producer output into the consumer. Include a boundary or failure case the local substitutes could hide. Run the combined project checks and inspect the resulting diff, including changes created by regeneration. Repeat any affected checks after conflict resolution.

If the combined path fails, reduce it to the smallest mismatched value and compare it with the agreement. Hold the affected integration while correcting the responsible side. Two green worker reports cannot settle a disagreement between real components.

### 8. Account for unfinished work and resources

Track every assignment as integrated, deferred, rejected with reasons or still pending. Include the location of uncollected changes. Check for active writers, test processes and temporary resources. Release only resources you own and have authority to remove after verifying the needed artifacts are retained.

Keep the final report specific about where work lives. A reviewed patch in a separate context is still pending until the intended tree contains and exercises it. If work ran sequentially, say which constraint prevented parallel execution.

## Common rationalizations

| Shortcut | What to check |
| --- | --- |
| “They have different folders.” | Check shared generators, test tenants, default ports and write paths outside each package. |
| “Everyone started at the same commit.” | Compare the local schema and untracked fixtures each worker actually read. |
| “The conflict resolver picked the newer file.” | Compare both intended outcomes with the approved contract before keeping either version. |
| “The worker timed out, so reuse its directory.” | Establish whether it can still write and preserve any partial return first. |

## Red flags

- **A worker needs a peer's writable paths.** Pause the overlap and name a single owner before resuming.
- **Two suites reset the same external state.** Allocate isolated stores or serialize the affected executions.
- **A returned change relies on an older fixture.** Align the input and repeat the affected evidence.
- **All checks use private substitutes.** Exercise the real handoff before accepting the combined feature.
- **Cleanup could erase unreturned work.** Retain the context and record its owner, location and pending artifact.

## Worked example

> Use two authorized worktrees for an import reader and its preview. Show all rows and preserve the original line number for errors.

The shared v3 fixture has a valid line 2 and a rejected line 5 after skipped blank lines. The contract defines `source_line` as the physical line in the file. Each worker confirms the same revision and fixture. Both initially point at the same development store. Assign isolated disposable stores before running either suite.

The reader returns two rows with source lines 2 and 5. Its tests pass. The preview tests also pass. The combined preview shows the rejection on line 2. Inspect the rendered list alongside the actual reader output.

```text
Row    source_line    rendered line    expected
A          2                1              2
B          5                2              5
```

The preview suite had used a local sample numbered 1 and 2. The renderer used list position. Renumbering the reader would lose source information required by other consumers. Keep v3 intact, return the mismatch to the preview owner and require the shared mixed fixture in that suite.

An example integration record follows.

> Reader and preview changes are integrated against v3. The first combined run displayed position 2 for the rejected line 5. Preview now reads the provided source line. Both package suites and the real reader-to-preview check passed for lines 2 and 5. The shared fixture is unchanged. Both workers have returned and no test process is running. The worktrees remain available pending authorized cleanup.

## Stop and hand off

**Finish with** an integration record identifying the baseline, owners, accepted changes, unresolved conflicts, combined evidence and retained resources. Give `verify` the actual producer output and consumer expectation when another environment is needed.

If a decision is missing, identify the smallest conflicting example and the affected tasks. Preserve independently completed work. Avoid describing a blocked combination as delivered because its parts passed separately.

## Verification checklist

- [ ] The execution method was authorized and each context confirmed the intended inputs.
- [ ] Ownership covered writable paths, generated artifacts and shared runtime resources.
- [ ] Every return was compared with its assignment and actual baseline.
- [ ] Contract drift and overlapping edits were resolved or isolated explicitly.
- [ ] The combined path was exercised using real component outputs or a precise blocker is recorded.
- [ ] All assignments, active processes and uncollected changes have a known final state.
