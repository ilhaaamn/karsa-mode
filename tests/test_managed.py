"""Each cli call runs a new interpreter, with no persistent shell context."""
import sqlite3
import unittest
from contextlib import closing
from pathlib import Path

if __package__:
    from . import test_factory
else:
    import test_factory


class Managed(unittest.TestCase):
    setUp = test_factory.Factory.setUp
    init_repo = test_factory.Factory.init_repo
    git = test_factory.Factory.git
    cli = test_factory.Factory.cli

    def register(self, *args):
        self.env["KARSA_ENTRY"] = "orc"
        try:
            task = self.cli("run", "start", "--managed", "--title", "Demo", *args)
        finally:
            self.env.pop("KARSA_ENTRY")
        self.assertNotIn("context", task)
        return task

    def test_plan_fresh_process(self):
        task = self.register("--plan")
        key = task["id"]
        self.assertEqual(self.cli("run", "current")["id"], key)
        self.cli("stage", "start", "--skill", "clarify")
        self.cli("run", "interrupt")
        before = self.cli("task", "show", key)
        self.assertEqual(self.cli("run", "resume", key)["status"], "Interrupted")
        self.assertEqual(self.cli("task", "show", key), before)
        self.cli("task", "resume")
        self.cli("stage", "complete", "--skill", "clarify")
        self.assertIn("stage.completed", [e["type"] for e in self.cli("task", "history")["events"]])

    file = test_factory.Factory.file
    approve = test_factory.Factory.approve
    authorize_merge = test_factory.Factory.authorize_merge

    def checkout(self, task):
        self.git("worktree", "add", "-b", task["branch"], task["worktree"], task["base_commit"])
        self.cli("run", "workspace-ready", task["id"])
        return Path(task["worktree"])

    def test_two_workers_and_original(self):
        first = self.register()
        self.assertEqual(self.cli("run", "current")["status"], "Allocated")
        second = self.register()
        a, b = self.checkout(first), self.checkout(second)
        self.cli("run", "current", fail=True)
        self.cli("run", "resume", first["id"])
        self.cli("stage", "start", "--skill", "debug", fail=True)
        self.cli("stage", "start", second["id"], "--skill", "verify")
        self.repo = a / "nested"
        self.repo.mkdir()
        self.cli("run", "resume", second["id"], fail=True)
        self.cli("task", "cancel", second["id"], fail=True)
        self.cli("stage", "start", "--skill", "implement")
        self.assertEqual(self.cli("run", "current")["stage"], "implement")
        self.repo = b
        self.assertEqual(self.cli("run", "current")["stage"], "verify")
        self.git("switch", "-c", "unexpected")
        self.cli("run", "heartbeat", fail=True)

    def test_invalid_credentials_and_wrong_checkout(self):
        task = self.register("--plan")
        key = task["id"]
        before = self.cli("task", "show", key)
        for supplied in ({"KARSA_CONTEXT": "wrong"}, {"KARSA_TASK": key},
                         {"KARSA_TASK": key, "KARSA_CONTEXT": "wrong"}):
            self.env.update(supplied)
            self.cli("run", "heartbeat", key, fail=True)
            self.cli("run", "resume", key, fail=True)
            for name in supplied:
                del self.env[name]
        self.git("switch", "-c", "other")
        self.cli("run", "resume", key, fail=True)
        self.repo = self.root / "elsewhere"
        self.repo.mkdir()
        self.init_repo("develop")
        self.cli("stage", "start", key, "--skill", "debug", fail=True)
        self.assertEqual(self.cli("task", "show", key), before)

    def test_closed_and_deleted(self):
        key = self.register("--plan")["id"]
        self.cli("task", "cancel")
        self.cli("run", "resume", key, fail=True)
        self.cli("task", "archive", key)
        self.cli("run", "current", key, fail=True)
        self.cli("task", "delete", key, "--confirm")
        with closing(sqlite3.connect(self.root / "home/factory.db")) as db:
            for table in ("managed_runs", "contexts"):
                self.assertEqual(db.execute(f"SELECT count(*) FROM {table}").fetchone()[0], 0)

    def test_legacy_and_managed(self):
        self.env["KARSA_ENTRY"] = "orc"
        legacy = self.cli("run", "start", "--title", "Legacy", "--plan")
        managed = self.register("--plan")
        self.cli("run", "resume", legacy["id"], fail=True)
        self.assertEqual(self.cli("run", "current")["id"], managed["id"])
        self.env.update(KARSA_TASK=legacy["id"], KARSA_CONTEXT=legacy["context"])
        self.cli("task", "cancel", managed["id"], fail=True)
        self.cli("run", "heartbeat")
        self.assertEqual(self.cli("task", "history")["events"][-1]["type"], "heartbeat")

    def test_managed_merge(self):
        original = self.repo
        t = self.register()
        self.repo = self.checkout(t)
        self.git("commit", "--allow-empty", "-m", "managed change")
        tip = self.git("rev-parse", "HEAD")
        self.cli("merge", "enqueue", "--file", self.authorize_merge(tip))
        ready = self.cli("merge", "prepare")
        self.repo = Path(ready["integration_path"])
        state = self.approve(ready["integration"])
        self.repo = original
        self.cli("merge", "promote", "--file", state)
        self.cli("run", "resume", t["id"], fail=True)
        self.cli("merge", "cleanup", t["id"])
        self.assertFalse(Path(t["worktree"]).exists())

    def test_replaced_repository_at_same_path(self):
        key = self.register("--plan")["id"]
        saved = self.root / "previous"
        self.repo.rename(saved)
        self.git("clone", str(saved), str(self.repo), path=self.root)
        self.cli("run", "resume", key, fail=True)

    def test_only_current_branch_is_eligible(self):
        original = self.register("--plan")
        self.git("switch", "-c", "feature")
        other = self.register("--plan")
        self.assertEqual(self.cli("run", "current")["id"], other["id"])
        self.cli("run", "resume", original["id"], fail=True)
        self.git("switch", "develop")
        self.assertEqual(self.cli("run", "current")["id"], original["id"])
