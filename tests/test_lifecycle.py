"""Task management on an isolated journal, including upgrades and interrupted cleanup."""

import json
import os
import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from factory import markdown, store
from factory.lifecycle import manage

try:
    from fastapi.testclient import TestClient
    import httpx
    from factory.server import create_app
except (ImportError, RuntimeError):
    TestClient = None


class Lifecycle(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name).resolve()
        for module in (store, markdown):
            override = patch.object(module, "HOME", self.home)
            override.start()
            self.addCleanup(override.stop)
        self.db = store.connect()
        self.addCleanup(self.db.close)
        with self.db:
            for status in ("Running", "Cancelled", "Done"):
                key = "KSF-" + status
                self.db.execute(
                    "INSERT INTO tasks(id,title,repo,run_id,agent,status,mode) "
                    "VALUES (?, 'Demo', '.', 'run', 'test', ?, 'plan')", (key, status)
                )
                self.db.execute("INSERT INTO contexts VALUES (?, 'private')", (key,))
                store.record(self.db, store.task(self.db, key), "registered", {})
        self.key = "KSF-Cancelled"
        self.folder = Path(markdown.export_task(self.db, self.key)).parent

    def cli(self, *args, fail=False):
        env = dict(os.environ, KARSA_HOME=str(self.home), KARSA_TASK=self.key)
        env.pop("KARSA_CONTEXT", None)
        result = subprocess.run(
            [sys.executable, "-m", "factory", "task", *args],
            env=env, cwd=store.ROOT.parent, text=True, capture_output=True
        )
        self.assertEqual(result.returncode, int(fail), result.stderr)
        return json.loads(result.stderr if fail else result.stdout)

    def test_upgrade_list_and_restore(self):
        self.db.execute("DROP TABLE archived_tasks")
        original = self.cli("list")
        self.assertEqual(len(original), 3)
        self.cli("archive", fail=True)
        self.cli("archive", "KSF-Running", fail=True)
        self.cli("delete", self.key, "--confirm", fail=True)
        for key in (self.key, "KSF-Done"):
            self.cli("archive", key)
            self.assertTrue(self.cli("archive", key)["archived"])
        self.assertEqual([t["id"] for t in self.cli("list")], ["KSF-Running"])
        self.assertEqual(len(self.cli("list", "--archived")), 2)
        self.assertEqual(len(self.cli("list", "--all")), 3)
        self.cli("delete", self.key, fail=True)
        for key in (self.key, "KSF-Done"):
            self.cli("restore", key)
            self.assertFalse(self.cli("restore", key)["archived"])
        self.assertEqual(self.cli("list"), original)

    def test_preserve_edits_and_git_data(self):
        managed = self.folder / "TASK.md"
        managed.write_bytes(managed.read_bytes() + b"operator edit")
        note = self.folder / "notes.txt"
        note.write_text("keep")
        worktree = self.home / "worktrees" / self.key
        worktree.mkdir(parents=True)
        (worktree / "source").write_text("untouched")
        self.cli("archive", self.key)
        result = self.cli("delete", self.key, "--confirm")
        self.assertEqual(set(result["preserved"]), {str(managed), str(note)})
        self.assertTrue(managed.read_bytes().endswith(b"operator edit"))
        self.assertEqual(note.read_text(), "keep")
        self.assertEqual((worktree / "source").read_text(), "untouched")
        self.assertFalse((self.folder / "SPEC.md").exists())
        self.cli("delete", self.key, "--confirm", fail=True)
        self.assertEqual(len(self.cli("list", "--all")), 2)
        for table in ("contexts", "events", "tasks"):
            self.assertEqual(self.db.execute(f"SELECT count(*) FROM {table}").fetchone()[0], 2)

    @unittest.skipIf(os.name == "nt", "Windows symlink creation needs special privileges")
    def test_directory_link_is_never_followed(self):
        elsewhere = self.home / "external"
        self.folder.rename(elsewhere)
        self.folder.symlink_to(elsewhere)
        manage(self.db, self.key, "archive")
        result = manage(self.db, self.key, "delete", True)
        self.assertEqual(result["preserved"], [str(self.folder)])
        self.assertTrue((elsewhere / "TASK.md").exists())

    def test_retry_partial_cleanup(self):
        manage(self.db, self.key, "archive")
        unlink = Path.unlink
        removed = []

        def interrupt(path):
            if removed:
                raise PermissionError("file busy")
            unlink(path)
            removed.append(path)

        with patch.object(Path, "unlink", interrupt), self.assertRaises(PermissionError):
            manage(self.db, self.key, "delete", True)
        self.assertFalse(removed[0].exists())
        self.assertTrue(store.task(self.db, self.key)["archived"])
        self.assertTrue(store.history(self.db, self.key))
        manage(self.db, self.key, "delete", True)
        self.assertFalse(self.folder.exists())

    @unittest.skipIf(TestClient is None, "requires dashboard dependencies and httpx")
    def test_dashboard_permissions_and_cli_agree(self):
        origin = "http://127.0.0.1:8765"
        app = create_app(8765, "test-key", self.home)
        headers = {"Origin": origin, "Authorization": "Bearer test-key"}
        url = "/api/tasks/" + self.key
        with TestClient(app, base_url=origin) as client:
            for denied in ({}, {"Origin": origin}, dict(headers, Origin="http://other"),
                           dict(headers, Authorization="Bearer wrong"), dict(headers, Host="other")):
                self.assertEqual(client.post(url + "/archive", headers=denied, json={}).status_code, 403)
            self.assertFalse(store.task(self.db, self.key)["archived"])
            client.headers.update(headers)
            self.assertEqual(client.post(url + "/archive", json={}).status_code, 200)
            self.assertEqual(client.get("/api/tasks").json(), self.cli("list"))
            self.assertEqual(client.get("/api/tasks?archived=true").json(), self.cli("list", "--archived"))
            self.assertEqual(client.post(url + "/restore", json={}).status_code, 200)
            self.assertEqual(client.post(url + "/delete", json={"confirm": self.key}).status_code, 409)
            self.cli("archive", self.key)
            self.assertEqual(client.post(url + "/delete", json={"confirm": "wrong"}).status_code, 400)
            self.assertTrue(client.post(url + "/delete", json={"confirm": self.key}).json()["deleted"])
            self.assertEqual(self.cli("list", "--archived"), [])
