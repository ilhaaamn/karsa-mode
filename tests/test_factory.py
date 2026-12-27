import json
import os
import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]


def spec(title):
    return f"""# {title} for operators

**Outcome** — **Retry safely**.

**Scope** — Local dashboard only.

| ID | Starting state | Action | Observable outcome and unchanged state | Check |
| --- | --- | --- | --- | --- |
| AC1 | Empty board | Create a task | One card, no change to other projects | Reload |
| AC2 | One task | Retry | Same card and count | Compare IDs |
| AC3 | Interrupted | Resume | One result and no duplicate | Inspect history |

**Constraints** — Local only, as requested.

- Keep the original ID.
- Preserve **all** evidence.

**Open decisions** — None.

**Recommendations** —

None.

**Operator approval** — Pending for this revision.
"""


class Factory(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        self.repo = self.root / "repo"
        self.repo.mkdir()
        self.env = dict(
            os.environ,
            PYTHONPATH=str(ROOT),
            KARSA_HOME=str(self.root / "home"),
            GIT_CONFIG_GLOBAL=os.devnull,
            GIT_CONFIG_NOSYSTEM="1",
        )
        for name in ("KARSA_TASK", "KARSA_CONTEXT", "KARSA_ENTRY"):
            self.env.pop(name, None)
        self.init_repo("develop")

    def init_repo(self, branch):
        self.git("init", "-b", branch)
        # Factory strips GIT_* variables when merging in linked worktrees.
        self.git("config", "--local", "user.name", "test")
        self.git("config", "--local", "user.email", "test@example.org")
        self.git("commit", "--allow-empty", "-m", "start")

    def git(self, *args, path=None):
        return subprocess.check_output(
            ["git", *args],
            cwd=path or self.repo,
            env=self.env,
            text=True,
            stderr=subprocess.PIPE,
        ).strip()

    def cli(self, *args, fail=False):
        p = subprocess.run(
            [sys.executable, "-m", "factory", *args],
            cwd=self.repo,
            env=self.env,
            check=False,
            capture_output=True,
            text=True,
        )
        self.assertEqual(p.returncode, int(fail), p.stderr + p.stdout)
        return json.loads(p.stderr if fail else p.stdout)

    def start(self):
        self.env["KARSA_ENTRY"] = "orc"
        t = self.cli("run", "start", "--title", "Demo")
        self.env.pop("KARSA_ENTRY")
        self.env.update(KARSA_TASK=t["id"], KARSA_CONTEXT=t["context"])
        p = Path(t["worktree"])
        self.git("worktree", "add", "-b", t["branch"], p, t["base_commit"])
        self.cli("run", "workspace-ready")
        (p / t["id"]).write_text("hello")
        self.git("add", t["id"], path=p)
        self.git("commit", "-m", "test", path=p)
        return t, self.git("rev-parse", "HEAD", path=p)

    def file(self, data):
        f = self.root / "payload"
        f.write_text(json.dumps(data))
        return str(f)

    def approve(self, sha):
        self.cli(
            "review",
            "submit",
            "--version",
            str(self.cli("task", "show")["spec_version"]),
            "--candidate",
            sha,
            "--file",
            self.file(
                {"reviewer": "test", "report": "checked fixture", "verdict": "approved"}
            ),
        )
        evidence = {"revision": sha, "evidence": "fixture", "status": "verified"}
        stages = [
            "contract",
            "baseline",
            "explore",
            "debug",
            "implement",
            "verify",
            "iterate",
        ]
        return self.file(
            {
                "objective": "fixture",
                "route": "bug-fix",
                "candidate": sha,
                "workflow": [dict(evidence, stage=s) for s in stages],
                "criteria": [dict(evidence, id="AC")],
                "rounds": ["pass"],
                "max_rounds": 5,
                "stall_limit": 2,
                "route_gate": evidence,
                "blocker": "",
                "review": dict(
                    evidence, independent_required=False, mode="self", status="passed"
                ),
            }
        )

    def authorize_merge(self, sha):
        state = self.approve(sha)
        target = self.cli("task", "show")["base_branch"]
        self.cli("merge", "approve", "--file", state, "--target", target, "--confirm")
        return state

    def test_merge_requires_separate_operator_approval(self):
        t, sha = self.start()
        self.cli("spec", "submit", "--file", self.spec_file("one"))
        self.cli("spec", "approve", "--version", "1", "--text", "yes")
        state = self.approve(sha)
        self.cli("run", "progress", "--text", "approved")
        error = self.cli("merge", "enqueue", "--file", state, fail=True)
        self.assertIn("merge approval", error["error"])
        self.assertEqual(self.cli("merge", "queue"), [])
        self.assertEqual(self.git("rev-parse", "HEAD"), t["base_commit"])

    def test_merge_binding_and_resume(self):
        t, sha = self.start()
        state = self.approve(sha)
        self.cli("merge", "approve", "--file", state, "--target", "develop", fail=True)
        self.cli("merge", "approve", "--file", state, "--target", "main", "--confirm", fail=True)
        self.cli("merge", "enqueue", "--file", state, fail=True)
        self.cli("run", "wait", "--text", "Awaiting merge approval")
        self.cli("task", "resume")
        self.cli("merge", "approve", "--file", state, "--target", "develop", "--confirm")
        self.git("commit", "--allow-empty", "-m", "new work", path=t["worktree"])
        tip = self.git("rev-parse", "HEAD", path=t["worktree"])
        self.cli("merge", "approve", "--file", state, "--target", "develop", "--confirm", fail=True)
        error = self.cli("merge", "enqueue", "--file", self.approve(tip), fail=True)
        self.assertIn("stale operator merge approval", error["error"])

    def test_new_spec_invalidates_approval_even_for_same_commit(self):
        _, sha = self.start()
        self.authorize_merge(sha)
        self.cli("spec", "submit", "--file", self.spec_file("changed scope"))
        self.cli("spec", "approve", "--version", "1", "--text", "yes")
        error = self.cli("merge", "enqueue", "--file", self.approve(sha), fail=True)
        self.assertIn("stale operator merge approval", error["error"])

    def test_upgrade_requires_approval_before_prepare_and_promote(self):
        import sqlite3

        t, sha = self.start()
        state = self.authorize_merge(sha)
        self.cli("merge", "enqueue", "--file", state)
        # Simulate a pre-upgrade queue entry, then a pre-upgrade integration.
        for action in ("prepare", "promote"):
            with sqlite3.connect(self.root / "home/factory.db") as db:
                db.execute("delete from events where type='merge.approved'")
            if action == "prepare":
                error = self.cli("merge", action, fail=True)
            else:
                error = self.cli("merge", action, "--file", self.approve(candidate), fail=True)
            self.assertIn("merge approval", error["error"])
            self.assertEqual(self.git("rev-parse", "HEAD"), t["base_commit"])
            self.authorize_merge(sha)
            if action == "prepare":
                candidate = self.cli("merge", action)["integration"]
        self.cli("merge", "promote", "--file", self.approve(candidate))
        self.assertEqual(self.git("rev-parse", "HEAD"), candidate)

    def test_revocation_stops_promotion(self):
        t, sha = self.start()
        state = self.authorize_merge(sha)
        self.cli("merge", "enqueue", "--file", state)
        candidate = self.cli("merge", "prepare")["integration"]
        integration = self.approve(candidate)
        self.cli("merge", "revoke")
        self.cli("merge", "promote", "--file", integration, fail=True)
        self.assertEqual(self.git("rev-parse", "HEAD"), t["base_commit"])
        self.assertEqual(self.cli("merge", "queue"), [])
        self.cli("merge", "enqueue", "--file", self.approve(sha), fail=True)

    def test_promotion(self):
        t, sha = self.start()
        self.cli("merge", "enqueue", "--file", self.authorize_merge(sha))
        c = self.cli("merge", "prepare")["integration"]
        self.assertEqual(self.git("show", "-s", "--format=%cn <%ce>", c), "test <test@example.org>")
        self.cli("stage", "start", "--skill", "verify")
        self.cli("run", "heartbeat")
        self.cli("stage", "complete", "--skill", "verify")
        self.assertEqual(self.cli("task", "show")["status"], "Integrating")
        state = self.approve(c)
        dirty = self.repo / "mine"
        dirty.write_text("keep")
        self.cli("merge", "promote", "--file", state, fail=True)
        self.assertEqual(dirty.read_text(), "keep")
        dirty.unlink()
        self.cli("merge", "promote", "--file", state)
        self.assertEqual(self.git("rev-parse", "HEAD"), c)
        self.assertTrue((self.repo / t["id"]).exists())
        self.cli("merge", "cleanup")
        self.assertFalse(Path(t["worktree"]).exists())

    def spec_file(self, title):
        path = self.root / "SPEC.md"
        path.write_text(spec(title))
        return str(path)

    def test_scope_and_history(self):
        self.cli("run", "start", "--title", "Manual", fail=True)
        self.assertEqual(self.cli("status"), [])
        t, sha = self.start()
        self.cli("spec", "submit", "--file", self.spec_file("one"))
        self.cli("spec", "approve", "--version", "1", "--text", "yes")
        self.cli("spec", "submit", "--file", self.spec_file("two"))
        self.cli("merge", "enqueue", "--file", self.approve(sha), fail=True)
        self.cli("task", "cancel")
        self.cli("task", "resume", fail=True)
        self.assertTrue(Path(t["worktree"]).exists())
        self.assertEqual(len(self.cli("task", "show")["events"]), 7)

    def test_concurrent(self):
        _a, sha = self.start()
        self.cli("merge", "enqueue", "--file", self.authorize_merge(sha))
        first = self.env.copy()
        _b, second = self.start()
        self.cli("merge", "enqueue", "--file", self.authorize_merge(second))
        self.cli("merge", "prepare", fail=True)
        self.env = first
        c = self.cli("merge", "prepare")["integration"]
        self.git("commit", "--allow-empty", "-m", "another task")
        self.cli("merge", "promote", "--file", self.approve(c), fail=True)
        self.assertNotEqual(self.git("rev-parse", "HEAD"), c)

    def test_reconcile_partial_promotion(self):
        import sqlite3

        _t, sha = self.start()
        self.cli("merge", "enqueue", "--file", self.authorize_merge(sha))
        c = self.cli("merge", "prepare")["integration"]
        self.cli("merge", "promote", "--file", self.approve(c))
        # Reproduce a lost final database transaction after Git advanced.
        with sqlite3.connect(self.root / "home/factory.db") as db:
            db.execute("delete from events where type in ('merged','merge promote')")
            db.execute("update tasks set status='Promoting'")
        self.cli("merge", "recover")
        self.cli("merge", "recover", fail=True)
        self.assertEqual(self.git("rev-parse", "HEAD"), c)
        self.assertEqual(
            [e["type"] for e in self.cli("task", "show")["events"]].count("merged"), 1
        )

    def test_lost_reply(self):
        t, sha = self.start()
        event = {
            "schema_version": 1,
            "task_id": t["id"],
            "run_id": t["run_id"],
            "sequence": 12,
            "type": "review.completed",
            "candidate": sha,
            "event_id": "stable",
            "payload": {
                "reviewer": "QA",
                "report": "finding",
                "verdict": "changes_requested",
            },
        }
        for _ in range(2):
            self.cli("event", "submit", "--file", self.file(event))
        self.cli("merge", "enqueue", "--file", self.approve(sha), fail=True)
        self.assertEqual(
            len(
                [
                    e
                    for e in self.cli("task", "show")["events"]
                    if e["type"] == "review.completed"
                ]
            ),
            2,
        )

    def test_future_review_and_raw_stage(self):
        t, sha = self.start()
        self.cli(
            "review",
            "submit",
            "--version",
            "1",
            "--candidate",
            sha,
            "--file",
            self.file({"reviewer": "QA", "report": "ahead", "verdict": "approved"}),
            fail=True,
        )
        self.cli("merge", "enqueue", "--file", self.authorize_merge(sha))
        e = {
            "schema_version": 1,
            "task_id": t["id"],
            "run_id": t["run_id"],
            "sequence": 30,
            "type": "stage.started",
            "skill": "verify",
            "event_id": "stage",
            "payload": {},
        }
        self.cli("event", "submit", "--file", self.file(e), fail=True)
        self.cli("merge", "prepare")
        self.cli("event", "submit", "--file", self.file(e))
        self.assertEqual(self.cli("task", "show")["status"], "Integrating")

    @unittest.skipUnless(os.name == "posix", "Unix launcher")
    def test_launcher_with_only_python_on_path(self):
        import shutil
        from factory.install import setup

        fixture = self.root / "fixture"
        dist = fixture / "factory/dashboard/dist"
        dist.mkdir(parents=True)
        (dist / "index.html").write_text("built")
        for path in (ROOT / "factory").glob("*.py"):
            shutil.copy(path, fixture / "factory")
        project = self.root / "home with spaces"
        project.mkdir()
        setup(fixture, project, False)
        launcher = project / ".local/bin/karsa"
        env = dict(self.env, PATH=str(launcher.parent))
        env.pop("KARSA_PYTHON", None)
        missing = subprocess.run(
            ["karsa", "--help"], cwd=project, env=env, capture_output=True, text=True
        )
        self.assertEqual(missing.returncode, 1)
        self.assertIn("KARSA_PYTHON", missing.stderr)
        (launcher.parent / "python").symlink_to(sys.executable)
        for executable in (None, sys.executable):
            if executable:
                env["KARSA_PYTHON"] = executable
            help_text = subprocess.check_output(
                ["karsa", "--help"], cwd=project, env=env, text=True
            )
            self.assertIn("dashboard", help_text)

    def test_install_symlink(self):
        from factory.install import setup

        fixture = self.root / "fixture"
        dist = fixture / "factory/dashboard/dist"
        dist.mkdir(parents=True)
        (dist / "index.html").write_text("built")
        (self.repo / ".local").symlink_to(self.root)
        with self.assertRaisesRegex(ValueError, "Unsafe Factory"):
            setup(fixture, self.repo, False)
        self.assertFalse((self.repo / ".karsa").exists())

    def test_conflict_and_isolated_projects(self):
        t, sha = self.start()
        self.cli("merge", "enqueue", "--file", self.authorize_merge(sha))
        original = self.repo
        self.repo = self.root / "other"
        self.repo.mkdir()
        self.init_repo("main")
        _other, tip = self.start()
        self.cli("merge", "enqueue", "--file", self.authorize_merge(tip))
        self.cli("merge", "prepare")
        self.assertEqual(
            {row["repo"] for row in self.cli("task", "list")},
            {str(original), str(self.repo)},
        )
        self.repo = original
        self.env.update(KARSA_TASK=t["id"], KARSA_CONTEXT=t["context"])
        (original / t["id"]).write_text("operator")
        self.git("add", t["id"])
        self.git("commit", "-m", "overlap")
        before = self.git("rev-parse", "HEAD")
        self.cli("merge", "prepare", fail=True)
        self.assertEqual(self.cli("task", "show")["status"], "Blocked")
        self.assertEqual(self.git("rev-parse", "HEAD"), before)
        self.assertEqual((original / t["id"]).read_text(), "operator")
        self.assertEqual(self.git("status", "--porcelain"), "")

    def test_plan_and_history(self):
        self.env["KARSA_ENTRY"] = "orc"
        t = self.cli("run", "start", "--title", "Evaluate", "--plan")
        self.env.update(KARSA_TASK=t["id"])
        self.cli("run", "heartbeat", fail=True)
        self.env.update(KARSA_CONTEXT=t["context"])
        self.assertIsNone(t["worktree"])
        self.cli("decision", "record", "--text", "ADR-1")
        self.cli("decision", "record", "--text", "ADR-2 supersedes ADR-1")
        self.cli(
            "finding", "update", "--file", self.file({"id": "F1", "status": "open"})
        )
        self.cli(
            "finding", "update", "--file", self.file({"id": "F1", "status": "verified"})
        )
        self.cli("run", "interrupt")
        self.cli("task", "resume")
        self.cli("run", "complete", "--file", self.approve("snapshot-1"))
        result = self.cli("task", "history")
        self.assertEqual(result["status"], "Done")
        self.assertEqual(
            [
                e["payload"]["status"]
                for e in result["events"]
                if e["type"] == "finding.updated"
            ],
            ["open", "verified"],
        )
        self.assertEqual(len(self.git("worktree", "list").splitlines()), 1)

    def test_spec_retry_after_revision(self):
        t, _ = self.start()
        event = {
            "schema_version": 1,
            "task_id": t["id"],
            "run_id": t["run_id"],
            "sequence": 10,
            "type": "spec.submitted",
            "spec_version": 0,
            "event_id": "spec-1",
            "payload": {"text": spec("original")},
        }

        def submit(fail=False):
            return self.cli("event", "submit", "--file", self.file(event), fail=fail)

        self.assertEqual(submit()["spec_version"], 1)
        self.assertEqual(submit()["duplicate"], "spec-1")
        self.cli("spec", "submit", "--text", spec("revision"))
        self.assertEqual(submit()["duplicate"], "spec-1")
        event["payload"]["text"] = "collision"
        self.assertIn("collision", submit(fail=True)["error"])
        self.assertEqual(self.cli("task", "show")["spec_version"], 2)

    def test_late_review_releases_queue(self):
        _, sha = self.start()
        self.cli("merge", "enqueue", "--file", self.authorize_merge(sha))
        first = self.env.copy()
        _, second = self.start()
        self.cli("merge", "enqueue", "--file", self.authorize_merge(second))
        other = self.env.copy()
        self.env = first
        for candidate, status in [("old", "Queued"), (sha, "Blocked")]:
            self.cli(
                "review",
                "submit",
                "--candidate",
                candidate,
                "--file",
                self.file(
                    {"reviewer": "QA", "report": "fix", "verdict": "changes_requested"}
                ),
            )
            self.assertEqual(self.cli("task", "show")["status"], status)
        self.cli("merge", "prepare", fail=True)
        self.cli("task", "resume")
        self.cli("merge", "enqueue", "--file", self.approve(sha), fail=True)
        self.env = other
        self.assertEqual(self.cli("merge", "prepare")["status"], "Integrating")

    def test_markdown_history_and_rebuild(self):
        t, sha = self.start()
        folder = self.root / "home/tasks" / t["id"]
        self.assertEqual(
            {p.name for p in folder.glob("*.md")},
            {
                "TASK.md",
                "SPEC.md",
                "REVIEWS.md",
                "DECISIONS.md",
                "EVIDENCE.md",
                "TIMELINE.md",
            },
        )
        self.cli("spec", "submit", "--text", spec("First draft"))
        self.cli("spec", "approve", "--version", "1", "--text", "Confirmed")
        self.cli("spec", "submit", "--text", spec("Second draft"))
        self.cli("decision", "record", "--text", "ADR-1 · Use SQLite")
        self.cli("evidence", "attach", "--text", "Example passed")
        self.approve(sha)
        self.approve(sha)
        self.cli("task", "cancel")
        self.assertIn("Cancelled", (folder / "TASK.md").read_text())
        self.assertIn("Approved", (folder / "specs/v1.md").read_text())
        self.assertIn("First draft", (folder / "specs/v1.md").read_text())
        self.assertIn("Second draft", (folder / "specs/v2.md").read_text())
        self.assertIn("No approval recorded", (folder / "SPEC.md").read_text())
        self.assertIn("ADR-1 · Use SQLite", (folder / "DECISIONS.md").read_text())
        self.assertIn("Example passed", (folder / "EVIDENCE.md").read_text())
        self.assertIn("reviews/R-002.md", (folder / "REVIEWS.md").read_text())
        self.assertIn(sha, (folder / "reviews/R-001.md").read_text())
        self.assertIn("task cancel", (folder / "TIMELINE.md").read_text())
        before = {p: p.read_text() for p in folder.rglob("*.md")}
        self.assertNotIn(t["context"], "".join(before.values()))
        for path in before:
            path.unlink()
        self.cli("task", "export", "--all")
        self.assertEqual(before, {p: p.read_text() for p in folder.rglob("*.md")})

    def test_markdown_write_failure_preserves_sqlite_and_unmanaged_files(self):
        t, _ = self.start()
        folder = self.root / "home/tasks" / t["id"]
        path = folder / "SPEC.md"
        path.write_text("operator note")
        self.cli("spec", "submit", "--text", spec("durable"))
        self.assertEqual(self.cli("task", "show")["spec_version"], 1)
        self.assertEqual(path.read_text(), "operator note")
        self.cli("task", "export", t["id"], fail=True)
        path.unlink()
        self.cli("task", "export", t["id"])
        self.assertIn("durable", path.read_text())
        outside = self.root / "elsewhere"
        outside.mkdir()
        folder.rename(self.root / "saved")
        folder.symlink_to(outside)
        self.cli("task", "export", t["id"], fail=True)
        self.assertEqual(list(outside.iterdir()), [])

    def test_specify_reference_roundtrip(self):
        t, _ = self.start()
        source = spec("Payments")
        template = (ROOT / "skills/specify/references/spec.md").read_text()
        for line in template.splitlines():
            if line.startswith(("**", "| ID ")):
                self.assertIn(line.split(" — ")[0], source)
        self.cli("spec", "submit", "--file", self.spec_file("Payments"))
        folder = self.root / "home/tasks" / t["id"]
        for path in ("SPEC.md", "specs/v1.md"):
            page = (folder / path).read_text()
            self.assertIn(source, page)
            self.assertEqual(page.count("\n# "), 1)
        before = self.cli("task", "show")
        for invalid in (
            "brief summary",
            template,
            source.replace("**Constraints**", ""),
            source.replace("| Reload |", "| |"),
            source.replace("| AC3 ", "| AC2 "),
        ):
            self.cli("spec", "submit", "--text", invalid, fail=True)
        event = {
            "type": "spec.submitted",
            "task_id": t["id"],
            "run_id": t["run_id"],
            "sequence": 100,
            "schema_version": 1,
            "event_id": "incomplete",
            "payload": {"text": "summary"},
        }
        self.cli("event", "submit", "--file", self.file(event), fail=True)
        self.assertEqual(before, self.cli("task", "show"))

    def test_legacy_spec_reconstruction_keeps_original(self):
        from factory.markdown import documents

        event = {
            "type": "spec.submitted",
            "spec_version": 1,
            "created": "fixture",
            "skill": "specify",
            "payload": {"text": "old summary"},
        }
        t, _ = self.start()
        self.assertIn("old summary", dict(documents(t, [event]))["SPEC.md"])
        restored = dict(
            event, type="spec.reconstructed", payload={"text": spec("Historical")}
        )
        pages = dict(documents(t, [event, restored]))
        for name in ("SPEC.md", "specs/v1.md"):
            self.assertIn(spec("Historical"), pages[name])
            self.assertIn("old summary", pages[name])
            self.assertIn("No approval recorded", pages[name])
