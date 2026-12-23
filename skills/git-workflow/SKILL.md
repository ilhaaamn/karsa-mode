---
name: git-workflow
description: Prepare isolated Git work, atomic commits or an evidence-backed pull request when source-control operations are requested.
---

# Protect the change boundary

Manage source history and review artifacts. Shipping a deployment is a separate operation.

**Start with** the requested Git action, intended base, repository conventions and ownership of existing edits.

1. Inspect branch, worktrees, status including untracked paths, staged and unstaged diffs, recent subjects and contribution rules. Confirm the base before branching. Use an isolated worktree if existing edits make separation unsafe.
2. Group changes by independently working outcome. Stage explicit paths or selected hunks only when authorized. Preserve others' staged work. Inspect the complete proposed commit for unrelated files, credentials and generated archives.
3. Run applicable checks on what will be committed. Check whitespace and the staged patch. Commit when requested and confirm its contents and remaining status.
4. For a PR, compare the full branch with the intended base. Explain behavior, risks, evidence and rollback. Verify destination and authorization before pushing or opening it.

**Finish with** the exact local or remote result, identifiers, checks and remaining edits. Pause on unclear ownership, history rewrites, destructive cleanup or an ambiguous remote. Never treat a draft as a published PR.
