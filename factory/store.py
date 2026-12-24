"""Private, per-user Factory journal. One transaction per CLI mutation."""

import json
import os
import sqlite3
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HOME = Path(os.environ.get("KARSA_HOME", "~/.karsa")).expanduser().resolve()


def connect():
    HOME.mkdir(mode=0o700, parents=True, exist_ok=True)
    db = sqlite3.connect(HOME / "factory.db", timeout=10)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys=ON")
    db.executescript((ROOT / "schema.sql").read_text())
    return db


TASKS = """SELECT t.*, a.task_id IS NOT NULL AS archived
           FROM tasks t LEFT JOIN archived_tasks a ON a.task_id=t.id"""


def task(db, key):
    row = db.execute(TASKS + " WHERE t.id=?", (key,)).fetchone()
    if not row:
        raise ValueError("Unknown task")
    return dict(row, archived=bool(row["archived"]))


def history(db, key):
    return [
        dict(dict(r), payload=json.loads(r["payload"]))
        for r in db.execute(
            "SELECT * FROM events WHERE task_id=? ORDER BY rowid", (key,)
        )
    ]


def snapshot(db, archived=False):
    where = "" if archived is None else " WHERE (a.task_id IS NOT NULL)=?"
    args = () if archived is None else (archived,)
    return [
        dict(dict(t), archived=bool(t["archived"]), events=history(db, t["id"]))
        for t in db.execute(TASKS + where + " ORDER BY t.updated DESC, t.rowid DESC", args)
    ]


def update(db, key, **values):
    columns = ", ".join(f"{name}=?" for name in values)
    db.execute(
        f"UPDATE tasks SET {columns}, updated=CURRENT_TIMESTAMP WHERE id=?",
        (*values.values(), key),
    )


def record(
    db,
    t,
    kind,
    payload,
    *,
    event_id=None,
    sequence=None,
    skill=None,
    candidate=None,
    spec_version=None,
):
    if sequence is None:
        sequence = db.execute(
            "SELECT coalesce(max(sequence),0)+1 FROM events WHERE run_id=?",
            (t["run_id"],),
        ).fetchone()[0]
    event_id = event_id or uuid.uuid4().hex
    db.execute(
        """INSERT INTO events
       (event_id,task_id,run_id,sequence,type,skill,candidate,spec_version,payload)
       VALUES(?,?,?,?,?,?,?,?,?)""",
        (
            event_id,
            t["id"],
            t["run_id"],
            sequence,
            kind,
            skill or t["stage"],
            candidate if candidate is not None else t["candidate"],
            t["spec_version"] if spec_version is None else spec_version,
            json.dumps(payload),
        ),
    )
    update(db, t["id"], run_id=t["run_id"])
    return event_id
