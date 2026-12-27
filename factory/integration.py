"""Coordinate verified promotion. Workspace creation stays with native Git."""

import json
import os
import subprocess
import sys
from pathlib import Path

from .store import HOME, ROOT, history, record, task, update


def git(repo, *args):
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
    result = subprocess.run(
        ["git", "-C", str(repo), *args],
        env=env,
        check=False,
        capture_output=True,
        text=True,
    )
    if result.returncode:
        raise ValueError(
            result.stderr.strip() or "Git operation failed or HEAD is detached"
        )
    return result.stdout.strip()


def check_tree(path, ref, clean=True):
    if (
        Path(git(path, "rev-parse", "--show-toplevel")).resolve()
        != Path(path).resolve()
    ):
        raise ValueError("Unexpected worktree")
    if git(path, "rev-parse", "--symbolic-full-name", "HEAD") != ref:
        raise ValueError("Checkout changed")
    if clean and git(path, "status", "--porcelain", "--untracked-files=all"):
        raise ValueError("Pending changes in checkout")
    for name in (
        "MERGE_HEAD",
        "CHERRY_PICK_HEAD",
        "REVERT_HEAD",
        "rebase-merge",
        "rebase-apply",
        "sequencer",
        "BISECT_START",
    ):
        if Path(
            git(path, "rev-parse", "--path-format=absolute", "--git-path", name)
        ).exists():
            raise ValueError("Unfinished Git operation")
    return git(path, "rev-parse", "HEAD")


def common(path):
    return str(
        Path(
            git(path, "rev-parse", "--path-format=absolute", "--git-common-dir")
        ).resolve()
    )


def workspace(t, clean=True):
    p = t["worktree"]
    if not p or Path(p).resolve() != HOME / "worktrees" / t["id"]:
        raise ValueError("Unexpected workspace path")
    if common(p) != common(t["repo"]):
        raise ValueError("Unrelated repository")
    sha = check_tree(p, "refs/heads/" + t["branch"], clean)
    git(p, "merge-base", "--is-ancestor", t["base_commit"], sha)
    return sha


def base(t):
    return check_tree(t["repo"], "refs/heads/" + t["base_branch"])


def reviewed(db, t, sha):
    events = history(db, t["id"])
    current = [e for e in events if e["spec_version"] == t["spec_version"]]
    if t["spec_version"] and not any(e["type"] == "spec.approved" for e in current):
        raise ValueError("Specification needs approval")
    reviews = [
        e for e in current if e["type"] == "review.completed" and e["candidate"] == sha
    ]
    if not reviews or any(e["payload"]["verdict"] != "approved" for e in reviews):
        raise ValueError(
            "Missing or conflicting review. Resolve and submit a new candidate."
        )


def gate(db, t, state, sha):
    if state["candidate"] != sha or not sha:
        raise ValueError("Wrong candidate")
    reviewed(db, t, sha)
    result = subprocess.run(
        [sys.executable, ROOT.parent / "skills/orc/scripts/goal_gate.py", "-"],
        input=json.dumps(state),
        check=False,
        capture_output=True,
        text=True,
    )
    if result.returncode:
        raise ValueError("Goal gate failed: " + result.stdout + result.stderr)
    record(db, t, "gate.passed", state, candidate=sha)


def approve_merge(db, t, state, target, confirmed):
    if t["mode"] != "write" or t["status"] not in (
        "Running", "Review", "Blocked", "Queued", "Integrating"
    ):
        raise ValueError("Resume a writable task before approving a merge")
    if not confirmed or target != t["base_branch"]:
        raise ValueError("Explicit operator confirmation and matching --target required")
    if not isinstance(state, dict) or not state.get("candidate"):
        raise ValueError("Provide the reviewed task state with --file")
    tip = workspace(t)
    gate(db, t, state, tip)
    record(db, t, "merge.approved", {"target": target}, candidate=tip)


def require_merge_approval(db, t, tip):
    # The latest decision supersedes older approvals, even if the branch moves back.
    for event in reversed(history(db, t["id"])):
        if event["type"] not in ("merge.approved", "merge.revoked"):
            continue
        if (
            event["type"] == "merge.approved"
            and event["candidate"] == tip
            and event["spec_version"] == t["spec_version"]
            and event["payload"]["target"] == t["base_branch"]
        ):
            return
        break
    raise ValueError("Missing or stale operator merge approval")


def check_queue(db, t):
    # Persist identity at enqueue so a missing linked checkout cannot silently
    # release the repository lock. Row order breaks timestamp ties on retries.
    identity = common(t["repo"])
    rows = db.execute("""SELECT id, repo, (SELECT max(rowid) FROM events
        WHERE task_id=tasks.id AND type='integration.queued') AS position
        FROM tasks WHERE status IN ('Queued','Preparing','Integrating','Promoting')
        ORDER BY status='Queued',position,tasks.rowid""")
    for key, repo, position in rows:
        if position is None:
            owner = common(repo)
        else:
            event = db.execute(
                "SELECT payload,spec_version,candidate FROM events WHERE rowid=?",
                (position,),
            ).fetchone()
            owner = json.loads(event[0])["common_dir"]
        if key == t["id"]:
            if (
                owner != identity
                or position is None
                or (event[1], event[2]) != (t["spec_version"], t["candidate"])
            ):
                raise ValueError("Queue inputs changed. Requeue and revalidate")
            require_merge_approval(db, t, t["candidate"])
            reviewed(db, t, t["candidate"])
            return
        if owner == identity:
            raise ValueError("Wait for the current integration")
    raise ValueError("Task is not queued")


def finish(db, t):
    update(db, t["id"], status="Done", detail="Merged " + t["integration"])
    record(db, t, "merged", {"commit": t["integration"]})


def advance(db, t, action, state):
    key, repo = t["id"], t["repo"]
    if action == "recover":
        if t["status"] != "Promoting":
            raise ValueError("No pending promotion")
        head = base(t)
        if head == t["integration"]:
            return finish(db, t)
        if head != t["expected_base"]:
            raise ValueError("Ambiguous promotion. Inspect Git history")
        update(db, key, status="Integrating")
        return
    if action == "revoke":
        if t["mode"] != "write":
            raise ValueError("No merge for a plan")
        record(db, t, "merge.revoked", {"target": t["base_branch"]})
        if t["status"] in ("Queued", "Preparing", "Integrating"):
            update(db, key, status="Blocked", detail="Operator revoked merge approval")
        return
    if action == "enqueue":
        if t["status"] not in ("Running", "Review", "Blocked", "Integrating", "Queued"):
            raise ValueError("Task not ready")
        tip = workspace(t)
        gate(db, t, state, tip)
        require_merge_approval(db, t, tip)
        record(db, t, "integration.queued", {"common_dir": common(repo)}, candidate=tip)
        db.execute(
            "UPDATE tasks SET queued=strftime('%Y-%m-%d %H:%M:%f','now') WHERE id=?",
            (key,),
        )
        update(
            db,
            key,
            status="Queued",
            candidate=tip,
            detail="",
            integration="",
            expected_base="",
            integration_path="",
        )
        return
    if action == "prepare":
        check_queue(db, t)
        if t["status"] != "Queued" or workspace(t) != t["candidate"]:
            raise ValueError("Queue the current task commit first")
        head = base(t)
        git(repo, "merge-base", "--is-ancestor", t["base_commit"], head)
        path = HOME / "integration" / key / (head + "-" + os.urandom(6).hex())
        path.parent.mkdir(parents=True, exist_ok=True)
        update(
            db, key, status="Preparing", expected_base=head, integration_path=str(path)
        )
        db.commit()
        try:
            git(repo, "worktree", "add", "--detach", str(path), head)
            git(path, "merge", "--no-ff", "--no-edit", t["candidate"])
        except ValueError:
            db.execute("BEGIN IMMEDIATE")
            if task(db, key)["status"] == "Preparing" and task(db, key)[
                "integration_path"
            ] == str(path):
                update(
                    db,
                    key,
                    status="Blocked",
                    detail="Inspect isolated integration tree",
                )
                db.commit()
            raise
        db.execute("BEGIN IMMEDIATE")
        if task(db, key)["status"] != "Preparing" or task(db, key)[
            "integration_path"
        ] != str(path):
            raise ValueError("Preparation interrupted")
        sha = check_tree(path, "HEAD")
        update(db, key, status="Integrating", integration=sha, detail=str(path))
        record(db, t, "integration.ready", {"path": str(path)}, candidate=sha)
        return
    if action != "promote" or t["status"] != "Integrating":
        raise ValueError("Expected prepared integration")
    sha = t["integration"]
    if workspace(t) != t["candidate"] or base(t) != t["expected_base"]:
        raise ValueError("Inputs changed. Requeue and revalidate")
    path = Path(t["integration_path"])
    check_queue(db, t)
    if check_tree(path, "HEAD") != sha:
        raise ValueError("Integration candidate changed")
    for parent in (t["candidate"], t["expected_base"]):
        git(repo, "merge-base", "--is-ancestor", parent, sha)
    gate(db, t, state, sha)
    update(db, key, status="Promoting")
    db.commit()
    db.execute("BEGIN IMMEDIATE")
    if task(db, key)["status"] != "Promoting" or base(t) != t["expected_base"]:
        raise ValueError("Promotion interrupted")
    git(repo, "merge", "--ff-only", "--no-overwrite-ignore", sha)
    if base(t) != sha:
        raise ValueError("Inspect promotion")
    finish(db, t)


def cleanup(t):
    if t["status"] != "Done" or not t["integration"]:
        raise ValueError("Only merged tasks can be cleaned")
    repo = t["repo"]
    git(repo, "merge-base", "--is-ancestor", t["integration"], base(t))
    integration = Path(t["integration_path"])
    if (
        integration.resolve().parent != HOME / "integration" / t["id"]
        or integration.is_symlink()
    ):
        raise ValueError("Unexpected integration path")
    if integration.exists() and common(integration) != common(repo):
        raise ValueError("Unrelated integration repository")
    removable = []
    for p, sha in [
        (integration, t["integration"]),
        (Path(t["worktree"]), t["candidate"]),
    ]:
        if p.exists():
            actual = workspace(t) if str(p) == t["worktree"] else check_tree(p, "HEAD")
            if actual != sha or git(p, "status", "--porcelain", "--ignored"):
                raise ValueError("Workspace has local files or moved")
            removable.append(p)
    for p in removable:
        git(repo, "worktree", "remove", str(p))
