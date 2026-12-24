"""Resolve a managed run within the trusted local user's Git checkout."""

import os
import secrets
from pathlib import Path

from .integration import check_tree, common, git, workspace
from .store import HOME, task


def git_dir(path):
    return Path(git(path, "rev-parse", "--absolute-git-dir")).resolve()


def identity(directory):
    # Paths and commit IDs can be identical after replacing a checkout with a clone.
    info = directory.stat()
    return f"{info.st_dev}:{info.st_ino}"


def bind(db, t):
    repo = t["repo"]
    admin = git_dir(repo)
    db.execute(
        """INSERT INTO managed_runs(task_id,run_id,git_common,git_dir,git_identity)
           VALUES (?,?,?,?,?)""",
        (t["id"], t["run_id"], common(repo), str(admin), identity(admin)),
    )


def resolve(db, key=None, *, cleanup=False):
    """Validate each invocation. Never persist a shared 'current task' pointer."""
    root = Path(git(".", "rev-parse", "--show-toplevel")).resolve()
    ref = git(root, "rev-parse", "--symbolic-full-name", "HEAD")
    candidates = []
    rows = db.execute(
        """SELECT t.*, m.git_common, m.git_dir, m.git_identity FROM tasks t
           JOIN managed_runs m ON m.task_id=t.id AND m.run_id=t.run_id
           LEFT JOIN archived_tasks a ON a.task_id=t.id
           WHERE a.task_id IS NULL AND (? IS NULL OR t.id=?)""",
        (key, key),
    )
    for t in rows:
        if t["status"] in ("Done", "Cancelled"):
            if not (cleanup and key and t["status"] == "Done" and t["integration"]):
                continue
        if root == Path(t["repo"]) and ref == "refs/heads/" + t["base_branch"]:
            candidates.append((t, "original"))
        elif t["worktree"] and root == Path(t["worktree"]):
            candidates.append((t, "worker"))
        elif t["integration_path"] and root == Path(t["integration_path"]):
            candidates.append((t, "integration"))
    if not candidates:
        raise ValueError("No eligible managed run in this checkout")
    if len(candidates) != 1:
        raise ValueError("Multiple managed runs in this checkout. Supply a task ID for this command.")
    t, kind = candidates[0]
    repo = Path(t["repo"])
    admin = git_dir(repo)
    if (repo.resolve() != repo or admin != Path(t["git_dir"])
            or identity(admin) != t["git_identity"]
            or Path(common(root)) != Path(t["git_common"])
            or Path(common(repo)) != Path(t["git_common"])):
        raise ValueError("Managed repository identity changed")
    if kind == "original":
        head = check_tree(root, "refs/heads/" + t["base_branch"], clean=False)
        git(root, "merge-base", "--is-ancestor", t["base_commit"], head)
    elif kind == "worker":
        workspace(t, clean=False)
    else:
        if (root.parent != HOME / "integration" / t["id"] or not t["integration"]
                or check_tree(root, "HEAD", clean=False) != t["integration"]):
            raise ValueError("Integration checkout changed")
    return task(db, t["id"])


def authorize(db, key, *, cleanup=False):
    # A partial or wrong legacy credential must never trigger automatic recovery.
    if "KARSA_TASK" in os.environ or "KARSA_CONTEXT" in os.environ:
        selected = os.getenv("KARSA_TASK", key)
        token = os.getenv("KARSA_CONTEXT", "")
        row = db.execute("SELECT token FROM contexts WHERE id=?", (selected,)).fetchone()
        if (not selected or (key is not None and key != selected) or not token
                or not row or not secrets.compare_digest(token.encode(), row[0].encode())):
            raise ValueError("Missing or invalid scoped run context")
        return task(db, selected)
    return resolve(db, key, cleanup=cleanup)
