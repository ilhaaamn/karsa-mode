---
name: git-workflow
description: >-
  Use for a requested Git operation: isolate work in a branch or worktree, preserve unrelated staged changes, prepare an atomic commit or publish an authorized pull request.
  Inspect the branch, index, working tree and untracked files; verify the exact snapshot, test results and destination before a remote write.
  Use parallelize for independent task ownership and integration, release for production rollout. A commit alone is not authorization to push.
---

# Keep the requested Git change separate from everything else

A clean patch can still produce the wrong commit. A file might have one edit already staged by another contributor and a second edit visible only in the working tree. A test might pass by reading an untracked configuration file. A branch might contain commits from another effort even though the latest diff looks perfect.

The useful question before a write is “Which exact snapshot am I about to change, and what must still be true afterward?” Answer it separately for the local branch, the index, the working tree and any remote destination.

For GitHub operations, follow the [GitHub adapter](../../adapters/github.md) before accessing the remote.

## When to use

- “Commit the parser fix and leave the rest alone.” Establish ownership down to individual hunks and preserve how other changes were staged.
- “Split this work into reviewable commits.” Identify intermediate states that can be understood and tested independently.
- “Prepare a PR against the release branch.” Compare the full branch with that base and show why the chosen evidence applies to the proposed merge.
- “Start a separate task without touching this checkout.” Determine the correct starting revision and whether the task depends on uncommitted work.

## When to skip

For a read-only explanation of why a line exists, use `time-machine` if installed or trace history directly. A request to modify a file does not by itself require committing it. Use `parallelize` to divide implementation ownership, `review` to evaluate correctness and `release` to manage deployed versions.

**Start with** the requested Git action, intended base, repository conventions and ownership of existing edits.

## Read the three local states

For a normal checkout with a first commit, these views answer different questions.

| View | Read it with | What a difference means |
| --- | --- | --- |
| Current commit to index | `git diff --cached` | Included in an ordinary commit made now |
| Index to working files | `git diff` | Tracked changes a normal staged commit leaves behind |
| Current commit to working files | `git diff HEAD` | Net changes to tracked paths, potentially hiding edits that cancel |
| Paths outside the index | `git status --short --untracked-files=all` | New files to inspect individually |

The first column of short status usually describes the index and the second the working tree. `MM` deserves special attention. The staged and unstaged parts may have different owners. Handle conflict indicators separately. Avoid printing private file contents or credential-bearing remote URLs in an update.

```mermaid
flowchart TD
    A["Identify authorized operation"] --> B["Capture state and choose isolation"] --> C["Define scope and inspect snapshot"] --> D["Test and commit only if requested"] --> E["Check publication authority separately"]
```

## Procedure

### 1. Identify the requested operation

Separate inspecting, branching, staging, committing, pushing and opening a PR. Confirm the intended repository, base and destination for the requested actions. Read contribution instructions, hooks and recent commit subjects.

Check the repository root and current branch first. A terminal opened inside a nested repository can point to the wrong project. A detached checkout can be intentional for inspection. Before creating history there, identify how the result should be retained.

A draft in chat, a local branch, a pushed branch and an open review are separate deliverables. If the request is “write a PR description,” stop with the text. If it is “open the PR,” prepare and validate the branch changes needed for that authorized destination.

### 2. Capture starting state

Inspect `git status --short --branch`, `git worktree list`, `git diff` and `git diff --cached`. Review untracked paths separately. Record which edits belong to this task and which must remain staged or unstaged. Handle a repository without a first commit explicitly.

For a new repository, there is no parent to diff against. Inspect the staged tree as an initial snapshot. With no local commit conventions, choose a short subject describing the effect.

If a merge, rebase or cherry-pick is active, inspect status and the conflict paths. A routine commit can accidentally complete another operation. Continue it only when that is the intended task. Otherwise preserve its state and isolate unrelated work.

### 3. Choose isolation

Stay in place if the intended changes are separable. If work overlaps another task, use an authorized isolated checkout based on the correct revision. Account for local prerequisites absent from that checkout. Pause before changing unresolved merge state.

A worktree starts from a commit. It does not carry over the unsaved patch, local ignored configuration or pre-existing staged changes. Before relying on it, list those dependencies and move only the requested changes by an inspected patch or equivalent controlled method.

If both tasks touch the same lines, reproduce the requested result on a known base and compare it to the combined file. If you cannot determine which behavior belongs to the other task, ask about that specific overlap. Do not stash, discard or reset unrelated edits to simplify selection.

### 4. Define one commit boundary

Group implementation, required tests and related docs by a single working outcome. Select only the intended paths or hunks. If unrelated work is already staged, preserve its index state and use an isolated or otherwise proven selective commit path.

Use explicit paths when the entire path belongs to the task. For mixed work use interactive hunk selection only where the interface and ownership are clear. A path-limited commit can take the working copy of the named file, including changes you previously left unstaged. Check the proposed result with the matching dry-run form before using it.

If splitting an implementation from its tests would leave a deliberately broken intermediate state, keep them together unless the repository deliberately uses a different convention. Avoid commits whose usefulness depends on a later fixup.

### 5. Inspect the actual snapshot

Compare the proposed patch to the intended parent. Inspect additions, deletions, renames, file modes and generated assets. For a normal staged commit run `git diff --cached --check` and read the staged patch. Exclude private histories, secrets and unintended artifacts.

Check content as well as the file list. A submodule update can change a revision without showing the underlying code. A mode-only change can make a script executable. An ignored local file might be required by a test but absent from a fresh checkout.

Where the index is the precise intended commit, inspect the staged tree in a temporary checkout or use the project's equivalent clean-snapshot check. If a selective commit excludes unrelated staged paths, testing the full index answers a different question. Build the proposed tree separately or state that limitation.

### 6. Test and commit when requested

Run checks on the proposed snapshot, accounting for unstaged edits and untracked dependencies. Follow local message conventions. After the commit inspect its actual diff and identifier and compare remaining status with the starting inventory.

If a hook changes a file, review the changed patch before accepting another attempt. Confirm the resulting paths with `git show --stat HEAD`, inspect the actual commit and compare current staged and unstaged hunks with the original inventory. A changed branch tip can coexist with a correctly preserved dirty tree.

If a commit was already created and its contents are wrong, report the exact discrepancy. Avoid silently rewriting a shared branch. Determine whether a follow-up change or an explicitly authorized history correction is appropriate.

### 7. Prepare publication separately

Review all commits and the aggregate diff against the intended base. Write a PR summary covering observable change, checks, risks and recovery. For an authorized remote action confirm owner, branch and existing PR state. Verify the resulting remote identity or URL.

Compare the tip with the actual intended base using the merge base for the accumulated branch patch. Inspect the commit range separately for unexpected ancestry. If the local base is stale, obtain current information through an authorized read or qualify the comparison.

A remote timeout may follow a successful write. Look up the destination branch and existing PR before issuing another request. Report the branch and confirmed remote result separately from any outstanding CI status.

## Shortcuts that change the result

| Temptation | Safer decision |
| --- | --- |
| “All the changes are mine.” | The task boundary still matters. A second feature can be yours and remain outside this commit. |
| “I staged only the file I touched.” | Inspect the whole index. Work staged before this task remains there. |
| “The latest commit looks right.” | Inspect the whole comparison with the target branch before opening a PR. |
| “The check passed on my machine.” | Identify any file outside the intended tree that affected the run. |

## Red flags

- **The index already contains someone else's work.** Avoid a blanket commit or reset. Preserve both staged and unstaged content, and isolate your change when attribution is unclear.
- **Tests need an untracked local file.** Reproduce against the intended snapshot before claiming the commit is usable elsewhere.
- **A hook edits files or rejects the commit.** Inspect the new diff, address the cause and rerun affected checks. Do not bypass safeguards silently.
- **A push is rejected or its result is unknown.** Read remote state and compare history before retrying. Stop before force updates, rewriting shared history or duplicate PR creation.
- **A different branch owns the intended base.** Confirm the correct worktree and ancestry before writing.
- **The branch comparison includes unrelated commits.** Stop publication and establish a clean base or a deliberate dependency on the earlier branch.

## Worked example

A maintainer asks for a local commit fixing quoted delimiters in the importer. The initial inventory looks like this.

```text
M  docs/guide.md
 M src/reader.py
 M tests/test_reader.py
?? samples/private.csv
```

The staged guide edit belongs to a teammate. The proposed test currently reads the untracked sample. Running the suite locally passes, but a consumer of the commit would have neither the fixture nor permission to receive it.

**First correction.** Replace the test dependency with a synthetic row that preserves the meaningful properties of the input. Keep the original private file untouched. Review the two changed paths. A second look at the reader reveals an earlier unrelated logging change in the same file.

**Change the selection strategy.** A path-only commit of the reader would include that earlier line. Prepare the fix against the known parent in an isolated checkout on a dedicated branch if the branch destination allows it. Apply only the parser change and the synthetic regression. Confirm the original failure on the parent and the passing test on the proposed tree. Compare the resulting diff with the selected hunks.

If the user requires the commit on the current branch, a separate branch alone does not meet the request. Use a safe index-aware workflow that preserves the colleague's staged blob and the unstaged logging change, or identify the overlap preventing it. Never claim a different branch was the intended destination.

**Example result for a request permitting a separate branch**

> Created local commit `<commit-id>` on `fix/quoted-delimiters`. It contains the parser change and its synthetic regression. The quoted delimiter case failed on the parent and passed on the committed tree. Existing importer cases passed.
>
> The original checkout still has its staged guide edit, local reader edits and untracked sample. Its copy of the parser patch remains there too. No push or PR was requested.

Report that last detail. Removing a patch from the first checkout after committing it elsewhere could destroy overlapping work.

## Stop and hand off

**Finish with** the exact local or remote result, identifiers, checks and remaining edits. Pause on unclear ownership, history rewrites, destructive cleanup or an ambiguous remote. Never treat a draft as a published PR.

For a review request, hand `review` the base and candidate identifiers, change intent and tests actually run. If a clean snapshot fails, take the exact failing command and missing dependency to `debug`. When publication succeeds, stop at the requested remote artifact. Deployment requires a separate decision.

Use the [PR summary](../../templates/pr.md) when the repository has no pull request template.

## Verification checklist

- [ ] The repository, base and requested local or remote actions were confirmed.
- [ ] The exact proposed diff contains only the intended outcome and required supporting files.
- [ ] Checks apply to the committed snapshot or any working-tree dependency is disclosed.
- [ ] The resulting commit was inspected and unrelated staging and local edits were preserved.
- [ ] Remote operations, if authorized, have verified outcomes distinct from local success.
- [ ] The final report names identifiers, pending actions and remaining worktree changes.
- [ ] The chosen branch actually contains the result the user asked for.
- [ ] A second reader could reproduce the checks without a private or untracked prerequisite, or that limitation is documented.
