"""Exercise Factory exports with real SQLite connections on Windows and Unix."""

import sqlite3
import subprocess
import sys
import unittest
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from factory import markdown, store


class MarkdownLock(unittest.TestCase):
    def test_cli_import_without_fcntl(self):
        subprocess.run(
            [sys.executable, "-c",
             "import sys; sys.modules['fcntl'] = None; import factory.__main__"],
            check=True,
        )

    def test_export_serializes_publication_and_releases_after_error(self):
        with TemporaryDirectory() as tmp:
            home = Path(tmp)
            with patch.object(store, "HOME", home), patch.object(markdown, "HOME", home):
                with closing(store.connect()) as db, closing(
                    sqlite3.connect(home / "factory.db", timeout=0)
                ) as other:
                    self.check_export(db, other)

    def check_export(self, db, other):
        key = "KSF-test"
        with db:
            db.execute(
                "INSERT INTO tasks(id,title,repo,run_id,agent,status,mode) "
                "VALUES (?, 'First', '.', 'run', 'codex', 'Active', 'local')",
                (key,),
            )
        publish = markdown.publish

        def checked_publish(path, body):
            with self.assertRaisesRegex(sqlite3.OperationalError, "locked"):
                other.execute("BEGIN IMMEDIATE")
            publish(path, body)

        with patch.object(markdown, "publish", checked_publish):
            path = Path(markdown.export_task(db, key))
        self.assertIn("First", path.read_text(encoding="utf-8"))
        path.write_text("operator note", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "unmanaged"):
            markdown.export_task(db, key)
        self.assertEqual(path.read_text(encoding="utf-8"), "operator note")
        with other:
            other.execute("UPDATE tasks SET title='Second' WHERE id=?", (key,))
        path.unlink()
        markdown.export_task(db, key)
        self.assertIn("Second", path.read_text(encoding="utf-8"))
