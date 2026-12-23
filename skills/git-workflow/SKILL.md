---
name: git-workflow
description: >-
  Manage a requested Git operation without disturbing unrelated work. Use to isolate a change on a branch or worktree, separate mixed edits into atomic commits, prepare a reviewable diff or publish an authorized pull request.
  Compare branch, index, working tree and untracked paths before selecting hunks. Test the intended snapshot, verify the resulting commit against that selection and check the destination separately before any remote write.
  Report commit identifiers, publication status and remaining local changes. Creating a commit does not imply permission to push or rewrite history.
---

# Protect the change boundary

Manage source history and review artifacts. Shipping a deployment is a separate operation.

**Start with** the requested Git action, intended base, repository conventions and ownership of existing edits.

## Procedure

1. **Identify the requested operation.** Separate inspecting, branching, staging, committing, pushing and opening a PR. Confirm the intended repository, base and destination for the requested actions. Read contribution instructions, hooks and recent commit subjects.

2. **Capture starting state.** Inspect `git status --short --branch`, `git worktree list`, `git diff` and `git diff --cached`. Review untracked paths separately. Record which edits belong to this task and which must remain staged or unstaged. Handle a repository without a first commit explicitly.

3. **Choose isolation.** Stay in place if the intended changes are separable. If work overlaps another task, use an authorized isolated checkout based on the correct revision. Account for local prerequisites absent from that checkout. Pause before changing unresolved merge state.

4. **Define one commit boundary.** Group implementation, required tests and related docs by a single working outcome. Select only the intended paths or hunks. If unrelated work is already staged, preserve its index state and use an isolated or otherwise proven selective commit path.

5. **Inspect the actual snapshot.** Compare the proposed patch to the intended parent. Inspect additions, deletions, renames, file modes and generated assets. For a normal staged commit run `git diff --cached --check` and read the staged patch. Exclude private histories, secrets and unintended artifacts.

6. **Test and commit when requested.** Run checks on the proposed snapshot, accounting for unstaged edits and untracked dependencies. Follow local message conventions. After the commit inspect its actual diff and identifier and compare remaining status with the starting inventory.

7. **Prepare publication separately.** Review all commits and the aggregate diff against the intended base. Write a PR summary covering observable change, checks, risks and recovery. For an authorized remote action confirm owner, branch and existing PR state. Verify the resulting remote identity or URL.

## Decision points

- **Mixed index.** Inspect staged and unstaged hunks separately. If unrelated staged work cannot be excluded safely, use a separate checkout or ask how to partition it. Avoid destructive resets and blanket staging.
- **Match evidence to the snapshot.** A passing test may depend on an untracked fixture or a later local edit. Test the intended snapshot in isolation when this could change the result.
- **Check publication.** Confirm the remote owner, target branch and accumulated commits. A successful local commit is independent of whether a push, PR creation or CI run succeeded.

## Red flags

- **The index already contains someone else's work.** Avoid a blanket commit or reset. Preserve both staged and unstaged content, and isolate your change when attribution is unclear.
- **Tests need an untracked local file.** Reproduce against the intended snapshot before claiming the commit is usable elsewhere.
- **A hook edits files or rejects the commit.** Inspect the new diff, address the cause and rerun affected checks. Do not bypass safeguards silently.
- **A push is rejected or its result is unknown.** Read remote state and compare history before retrying. Stop before force updates, rewriting shared history or duplicate PR creation.

## Worked example

A user asks for a parser fix commit while a documentation edit is already staged. Inspect the index first. Keep the staged documentation intact and commit only the isolated parser change and its regression test. Inspect the resulting commit's paths and confirm the original documentation diff is still staged. Report the commit and the untouched work.

## Completion

**Finish with** the exact local or remote result, identifiers, checks and remaining edits. Pause on unclear ownership, history rewrites, destructive cleanup or an ambiguous remote. Never treat a draft as a published PR.

## Verification checklist

- [ ] The repository, base and requested local or remote actions were confirmed.
- [ ] The exact proposed diff contains only the intended outcome and required supporting files.
- [ ] Checks apply to the committed snapshot or any working-tree dependency is disclosed.
- [ ] The resulting commit was inspected and unrelated staging and local edits were preserved.
- [ ] Remote operations, if authorized, have verified outcomes distinct from local success.
- [ ] The final report names identifiers, pending actions and remaining worktree changes.
