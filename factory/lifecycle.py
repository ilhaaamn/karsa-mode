"""Local operator actions shared by the CLI and dashboard."""

import re
import stat
from pathlib import Path

from . import store
from .markdown import documents, rendered_bytes


def linked(mode):
    return stat.S_ISLNK(mode.st_mode) or bool(
        getattr(mode, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT
    )


def remove_exports(t, events):
    """Only remove exact, reproducible exports. Never recursively delete a tree."""
    root = store.HOME / "tasks"
    folder = root / t["id"]
    for directory in (root, folder):
        try:
            info = directory.lstat()
        except FileNotFoundError:
            return []
        if linked(info) or not stat.S_ISDIR(info.st_mode):
            return [str(directory)]

    expected = {Path(name): rendered_bytes(body) for name, body in documents(t, events)}
    kept = []

    def clean(directory):
        for path in list(directory.iterdir()):
            info = path.lstat()
            relative = path.relative_to(folder)
            if linked(info):
                kept.append(str(path))
            elif stat.S_ISDIR(info.st_mode) and relative.parts in (("specs",), ("reviews",)):
                clean(path)
            elif (stat.S_ISREG(info.st_mode) and relative in expected
                  and info.st_size == len(expected[relative])
                  and path.read_bytes() == expected[relative]):
                path.unlink()
            else:
                kept.append(str(path))
        if not any(directory.iterdir()):
            directory.rmdir()

    clean(folder)
    return kept


def manage(db, key, action, confirm=False):
    if not re.fullmatch(r"KSF-[a-zA-Z0-9-]+", key or ""):
        raise ValueError("Provide an explicit Factory task ID")
    if action not in ("archive", "restore", "delete"):
        raise ValueError("Unknown task action")
    if action == "delete" and not confirm:
        raise ValueError("Permanent deletion requires explicit confirmation")

    # Serialize with export_task. If cleanup fails, the archived record survives
    # rollback and a retry can skip any files already removed.
    with db:
        db.execute("BEGIN IMMEDIATE")
        t = store.task(db, key)
        if t["status"] not in ("Done", "Cancelled"):
            raise ValueError("Only Done or Cancelled tasks can be managed")
        if action == "archive":
            db.execute("INSERT OR IGNORE INTO archived_tasks VALUES (?)", (key,))
        elif action == "restore":
            db.execute("DELETE FROM archived_tasks WHERE task_id=?", (key,))
        else:
            if not t["archived"]:
                raise ValueError("Archive the task before deleting it")
            preserved = remove_exports(t, store.history(db, key))
            db.execute("DELETE FROM archived_tasks WHERE task_id=?", (key,))
            db.execute("DELETE FROM events WHERE task_id=?", (key,))
            db.execute("DELETE FROM contexts WHERE id=?", (key,))
            db.execute("DELETE FROM tasks WHERE id=?", (key,))
            return {"id": key, "deleted": True, "preserved": preserved}
        return store.task(db, key)
