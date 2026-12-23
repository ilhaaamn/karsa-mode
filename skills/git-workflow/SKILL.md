---
name: git-workflow
description: >-
  Manage a requested Git operation without disturbing unrelated work. Use to isolate a change on a branch or worktree, separate mixed edits into atomic commits, prepare a reviewable diff or publish an authorized pull request.
  Inspect local conventions, staged changes, branch history and destination before writing. Check the exact patch and attach verification evidence.
  Report commit identifiers, publication status and remaining local changes. Creating a commit does not imply permission to push or rewrite history.
---

# Protect the change boundary

Manage source history and review artifacts. Shipping a deployment is a separate operation.

**Start with** the requested Git action, intended base, repository conventions and ownership of existing edits.

## Procedure

1. Inspect branch, worktrees, status including untracked paths, staged and unstaged diffs, recent subjects and contribution rules. Confirm the base before branching. Use an isolated worktree if existing edits make separation unsafe.
2. Group changes by independently working outcome. Stage explicit paths or selected hunks only when authorized. Preserve others' staged work. Inspect the complete proposed commit for unrelated files, credentials and generated archives.
3. Run applicable checks on what will be committed. Check whitespace and the staged patch. Commit when requested and confirm its contents and remaining status.
4. For a PR, compare the full branch with the intended base. Explain behavior, risks, evidence and rollback. Verify destination and authorization before pushing or opening it.

## Decision points

- **Mixed index.** Inspect staged and unstaged hunks separately. If unrelated staged work cannot be excluded safely, use a separate checkout or ask how to partition it. Avoid destructive resets and blanket staging.
- **Match evidence to the snapshot.** A passing test may depend on an untracked fixture or a later local edit. Test the intended snapshot in isolation when this could change the result.
- **Check publication.** Confirm the remote owner, target branch and accumulated commits. A successful local commit is independent of whether a push, PR creation or CI run succeeded.

## Worked example

A user asks for a parser fix commit while a documentation edit is already staged. Inspect the index first. Keep the staged documentation intact and commit only the isolated parser change and its regression test. Inspect the resulting commit's paths and confirm the original documentation diff is still staged. Report the commit and the untouched work.

## Completion

**Finish with** the exact local or remote result, identifiers, checks and remaining edits. Pause on unclear ownership, history rewrites, destructive cleanup or an ambiguous remote. Never treat a draft as a published PR.
