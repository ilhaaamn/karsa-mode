"""Local Karsa Factory CLI. All successful results are JSON."""

import argparse
import json
import os
import secrets
import sqlite3
import sys
import uuid
from pathlib import Path

from . import github
from .context import authorize, bind
from .integration import advance, approve_merge, cleanup, gate, git, workspace
from .lifecycle import manage
from .markdown import export_task
from .specification import validate_spec
from .store import HOME, ROOT, connect, history, record, snapshot, task, update


def start(db, a):
    if os.getenv("KARSA_ENTRY") != "orc" or not a.title:
        raise ValueError("Only explicit /orc may register a titled run")
    if a.managed and ("KARSA_TASK" in os.environ or "KARSA_CONTEXT" in os.environ):
        raise ValueError("Start a managed run outside an existing legacy context")
    key = "KSF-" + uuid.uuid4().hex[:12]
    repo = git(".", "rev-parse", "--show-toplevel")
    branch = git(repo, "symbolic-ref", "--short", "HEAD")
    sha = git(repo, "rev-parse", "HEAD")
    path = None if a.plan else str(HOME / "worktrees" / key)
    db.execute(
        """INSERT INTO tasks(id,title,repo,base_branch,base_commit,branch,worktree,
        run_id,agent,status,mode) VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
        (
            key,
            a.title,
            repo,
            branch,
            sha,
            "orc/" + key if path else None,
            path,
            uuid.uuid4().hex,
            a.agent,
            "Running" if a.plan else "Allocated",
            "plan" if a.plan else "write",
        ),
    )
    t = task(db, key)
    record(db, t, "registered", {})
    if a.managed:
        bind(db, t)
        return t
    token = secrets.token_hex(24)
    db.execute("INSERT INTO contexts VALUES (?,?)", (key, token))
    return dict(t, context=token)


def report(db, t, a, data):
    key = t["id"]
    if a.group == "event":
        if (data["schema_version"], data["task_id"], data["run_id"]) != (
            1,
            key,
            t["run_id"],
        ):
            raise ValueError("Wrong event context")
        kind, payload = data["type"], data["payload"]
        eid = data["event_id"]
        seq = data["sequence"]
        if type(seq) != int or seq < 1 or not isinstance(eid, str) or not eid:
            raise ValueError("Invalid event identity")
        candidate = data.get("candidate", "")
        version = data.get("spec_version", t["spec_version"])
        skill = data.get("skill", "")
        old = db.execute("SELECT * FROM events WHERE event_id=?", (eid,)).fetchone()
        if old:
            # A submission carries its base version, but the journal stores
            # the resulting revision. A retry may arrive after more edits.
            if kind == "spec.submitted" and old["type"] == kind:
                if (
                    data.get("spec_version", old["spec_version"] - 1)
                    != old["spec_version"] - 1
                ):
                    raise ValueError("Event ID collision")
                version = old["spec_version"]
            if (
                old["task_id"],
                old["run_id"],
                old["sequence"],
                old["type"],
                json.loads(old["payload"]),
                old["candidate"],
                old["spec_version"],
            ) != (key, t["run_id"], seq, kind, payload, candidate, version):
                raise ValueError("Event ID collision")
            return {"duplicate": eid}
        if (
            seq
            <= db.execute(
                "SELECT max(sequence) FROM events WHERE run_id=?", (t["run_id"],)
            ).fetchone()[0]
            and kind != "review.completed"
        ):
            raise ValueError("Stale event")
    else:
        kind = {
            "spec submit": "spec.submitted",
            "spec approve": "spec.approved",
            "decision record": "decision.recorded",
            "review submit": "review.completed",
            "finding update": "finding.updated",
            "evidence attach": "evidence.attached",
            "stage start": "stage.started",
            "stage complete": "stage.completed",
            "run heartbeat": "heartbeat",
            "run progress": "progress",
            "run block": "blocked",
            "run wait": "waiting",
            "run interrupt": "interrupted",
        }[a.group + " " + a.action]
        payload = data
        eid, seq, skill = a.event_id, None, a.skill
        version = a.version if a.version is not None else t["spec_version"]
        candidate = a.candidate or ""
    if t["status"] in ("Allocated", "Preparing", "Queued", "Integrating"):
        allowed = {
            "review.completed",
            "finding.updated",
            "evidence.attached",
            "heartbeat",
        }
        if t["status"] == "Integrating":
            allowed.update(
                (
                    "progress",
                    "stage.started",
                    "stage.completed",
                    "blocked",
                    "interrupted",
                    "waiting",
                )
            )
        if kind not in allowed:
            raise ValueError("Event incompatible with task state")
    if not isinstance(payload, dict):
        raise TypeError("Expected JSON object")
    if not isinstance(skill or "", str) or not isinstance(
        payload.get("text") or "", str
    ):
        raise TypeError("Invalid display fields")
    if kind == "review.completed":
        if t["spec_version"] and (
            (a.group == "review" and a.version is None)
            or (a.group == "event" and "spec_version" not in data)
        ):
            raise ValueError("Bind review to an explicit spec version")
        if type(version) != int or not 0 <= version <= t["spec_version"]:
            raise ValueError("Unknown specification revision")
        if (
            not all(payload.get(k) for k in ("reviewer", "report", "verdict"))
            or not candidate
        ):
            raise ValueError("Review requires candidate, reviewer, report and verdict")
        # Release the repository queue in the same transaction as the
        # blocking review. Historical reviews cannot interrupt current work.
        if (
            t["status"] in ("Queued", "Preparing", "Integrating")
            and version == t["spec_version"]
            and (
                candidate == t["candidate"]
                or (t["status"] == "Integrating" and candidate == t["integration"])
            )
            and payload["verdict"] != "approved"
        ):
            update(
                db,
                key,
                status="Blocked",
                queued=None,
                detail=f"Review requires changes to {candidate}",
            )
    elif kind == "spec.submitted":
        validate_spec(payload.get("text"))
        if version != t["spec_version"]:
            raise ValueError("Stale specification base")
        version = t["spec_version"] + 1
        update(db, key, spec_version=version)
    elif kind == "spec.approved":
        if (
            (a.group == "event" and "spec_version" not in data)
            or (a.group == "spec" and a.version is None)
            or not version
            or version != t["spec_version"]
            or not payload.get("text")
        ):
            raise ValueError("Specify current version and operator confirmation")
    elif kind in (
        "stage.started",
        "stage.completed",
        "waiting",
        "blocked",
        "interrupted",
        "progress",
    ):
        status = {
            "waiting": "Waiting",
            "blocked": "Blocked",
            "interrupted": "Interrupted",
        }.get(kind, "Review" if skill == "review" else "Running")
        if t["status"] == "Integrating" and kind in (
            "stage.started",
            "stage.completed",
            "progress",
        ):
            update(db, key, stage=skill or t["stage"])
        else:
            update(
                db,
                key,
                status=status,
                stage=skill or t["stage"],
                detail=payload.get("text") or "",
            )
    elif kind not in (
        "heartbeat",
        "decision.recorded",
        "finding.updated",
        "evidence.attached",
    ):
        raise ValueError("Unknown event type")
    return {
        "event_id": record(
            db,
            t,
            kind,
            payload,
            event_id=eid,
            sequence=seq,
            skill=skill,
            candidate=candidate,
            spec_version=version,
        ),
        "spec_version": version,
    }


def run(db, a):
    cmd = a.group + " " + a.action
    if a.group == "doctor":
        import importlib.util

        return {
            "storage": str(HOME),
            "github": github.readiness(),
            "sqlite": db.execute("PRAGMA quick_check").fetchone()[0],
            "git": git(".", "--version"),
            "dashboard": (ROOT / "dashboard/dist/index.html").exists(),
            "api": all(
                importlib.util.find_spec(p) is not None for p in ("fastapi", "uvicorn")
            ),
        }
    if cmd == "run start":
        return start(db, a)
    if cmd == "merge queue" or a.group == "status":
        return [
            t
            for t in snapshot(db)
            if cmd != "merge queue"
            or t["status"] in ("Queued", "Preparing", "Integrating", "Promoting")
        ]
    if a.action in ("show", "history", "list", "status"):
        key = a.key or os.getenv("KARSA_TASK")
        t = task(db, key) if key else authorize(db, key)
        return dict(t, events=history(db, t["id"]))
    if cmd == "run resume" and not a.key:
        raise ValueError("Provide a task ID to resume a run")
    t = authorize(db, a.key, cleanup=cmd == "merge cleanup")
    key = t["id"]
    a.export_key = key
    if cmd in ("run current", "run resume"):
        if t["archived"] or t["status"] in ("Done", "Cancelled"):
            raise ValueError("Task closed")
        return t
    if cmd == "merge cleanup":
        cleanup(t)
        record(db, t, "cleanup", {})
        return t
    if t["status"] in ("Cancelled", "Done") or (
        t["status"] == "Promoting" and cmd != "merge recover"
    ):
        raise ValueError("Task closed or promotion requires reconciliation")
    data = {"text": a.text}
    if a.file:
        text = Path(a.file).read_text()
        data = (
            json.loads(text)
            if a.group in ("event", "review", "merge", "finding")
            or cmd == "run complete"
            else {"text": text}
        )
    if cmd == "task cancel":
        update(db, key, status="Cancelled")
    elif cmd == "run workspace-ready":
        workspace(t, False)
        if t["status"] != "Allocated":
            raise ValueError("Already registered")
        update(db, key, status="Running")
    elif cmd == "task resume":
        if t["status"] not in (
            "Waiting",
            "Interrupted",
            "Blocked",
            "Preparing",
            "Allocated",
        ):
            raise ValueError("Already active. Inspect task or recover promotion")
        if t["worktree"]:
            workspace(t, False)
        update(db, key, status="Running", detail="")
    elif cmd == "run complete" and t["mode"] == "plan":
        gate(db, t, data, data["candidate"])
        update(db, key, status="Done")
    elif cmd == "merge approve":
        approve_merge(db, t, data, a.target, a.confirm)
    elif a.group == "merge":
        advance(db, t, a.action, data)
    else:
        return report(db, t, a, data)
    record(db, task(db, key), cmd, {})
    return task(db, key)


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(
        allow_abbrev=False,
        description=__doc__,
        epilog=(
            "Inspection: github resolve (native|missing|denied|uncertain), doctor, dashboard, status, task list/show/history/export (ID or --all), merge queue. "
            "Local: task list [--archived | --all], task archive ID, task restore ID, task delete ID --confirm. "
            "Managed: run start --managed, run current, run resume ID. Supply an ID after the action to disambiguate. "
            "Scoped: task cancel/resume, run start/workspace-ready/heartbeat/progress/wait/block/interrupt/complete, "
            "stage start/complete, spec submit/approve, decision record, review submit, finding update, "
            "event submit, evidence attach, merge approve/revoke/enqueue/prepare/promote/recover/cleanup."
        ),
    )
    parser.add_argument("group")
    parser.add_argument("action", nargs="?", default="")
    parser.add_argument("key", nargs="?")
    for name in ("title", "skill", "file", "candidate", "text", "event-id"):
        parser.add_argument("--" + name)
    parser.add_argument("--agent", default="operator")
    parser.add_argument("--version", type=int)
    parser.add_argument("--port", type=int, default=8765)
    for flag in ("plan", "json"):
        parser.add_argument("--" + flag, action="store_true")
    parser.add_argument("--all", action="store_true")
    parser.add_argument("--archived", action="store_true")
    parser.add_argument("--managed", action="store_true", help="Bind a new run to this Git checkout")
    parser.add_argument("--confirm", action="store_true")
    parser.add_argument("--target", help="Operator-approved target branch for merge approve")
    a = parser.parse_args()
    cmd = (a.group, a.action)
    if a.managed and cmd != ("run", "start"):
        parser.error("--managed requires run start")
    if a.archived and (cmd != ("task", "list") or a.all):
        parser.error("Use --archived only with task list and without --all")
    if a.target is not None and cmd != ("merge", "approve"):
        parser.error("--target requires merge approve")
    if a.confirm and cmd not in (("task", "delete"), ("merge", "approve")):
        parser.error("--confirm requires task delete or merge approve")
    try:
        if cmd == ("github", "resolve"):
            if a.key not in ("native", "missing", "denied", "uncertain"):
                parser.error("github resolve requires native, missing, denied or uncertain")
            print(json.dumps(github.resolve(a.key)))
            return
        if a.group == "dashboard":
            from .server import serve

            return serve(a.port)
        db = connect()
        if (a.group, a.action) == ("task", "export"):
            if a.all and a.key:
                parser.error("Choose one task ID or --all")
            keys = (
                [r[0] for r in db.execute("SELECT id FROM tasks")]
                if a.all
                else [a.key or os.getenv("KARSA_TASK") or authorize(db, None)["id"]]
            )
            print(json.dumps({"files": [export_task(db, k) for k in keys]}))
            return
        if cmd == ("task", "list"):
            if a.key:
                parser.error("task list does not accept a task ID")
            db.execute("BEGIN")
            print(json.dumps(snapshot(db, None if a.all else a.archived)))
            return
        if a.all:
            parser.error("--all requires task export or task list")
        if a.group == "task" and a.action in ("archive", "restore", "delete"):
            print(json.dumps(manage(db, a.key, a.action, a.confirm)))
            return
        a.export_key = None
        try:
            with db:
                db.execute("BEGIN IMMEDIATE")
                result = run(db, a)
                if (a.group, a.action) == ("run", "start"):
                    a.export_key = result["id"]
        finally:
            # Git preparation can commit a blocked status before raising.
            key = a.export_key
            if db.total_changes and key:
                try:
                    export_task(db, key)
                except (OSError, ValueError, sqlite3.Error) as exc:
                    print(
                        f"Markdown refresh failed ({exc}). Retry karsa task export {key}",
                        file=sys.stderr,
                    )
        print(json.dumps(result))
    except (
        ValueError,
        KeyError,
        OSError,
        sqlite3.Error,
        TypeError,
        ImportError,
    ) as error:
        print(json.dumps({"error": str(error)}), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
