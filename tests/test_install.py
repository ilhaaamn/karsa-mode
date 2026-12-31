"""Exercise installation conflicts and native invocation settings."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from checks.install import install, main, MANUAL
from checks.validate import LINK, ROOT, without_code


class InstallerTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.project = Path(temp.name)

    def test_prompt_covers_skill_shared_and_factory_conflicts(self):
        dest, _, _ = install(ROOT, self.project, "codex", ["verify"])
        skill = dest / "verify/SKILL.md"
        shared = dest.parent / "adapters/README.md"
        extra = dest / "verify/local.md"
        runtime = self.project.resolve() / ".karsa/runtime/example.py"
        runtime.parent.mkdir(parents=True)
        for path in (skill, shared, extra, runtime):
            path.write_text("local")
        args = ["install.py", "--project", str(self.project), "--factory", "receipts"]
        command = self.project / "launcher"
        with patch("sys.argv", args), patch("sys.stdin.isatty", return_value=True), \
                patch("factory.install.plan_runtime", return_value=({runtime: b"new"}, command)), \
                patch("builtins.input", side_effect=["", "m", "o"]) as prompt:
            for _ in range(2):
                self.assertEqual(main(), 1)
                self.assertFalse((dest / "receipts").exists())
                for path in (skill, shared, runtime):
                    self.assertEqual(path.read_text(), "local")
            self.assertEqual(main(), 0)
            self.assertEqual(main(), 0)
            self.assertEqual(prompt.call_count, 3)
        self.assertEqual(skill.read_bytes(), (ROOT / "skills/verify/SKILL.md").read_bytes())
        self.assertEqual(shared.read_bytes(), (ROOT / "adapters/README.md").read_bytes())
        self.assertEqual(runtime.read_bytes(), b"new")
        self.assertEqual(extra.read_text(), "local")

    def test_no_prompt_on_dry_run_or_redirected_input(self):
        dest, _, _ = install(ROOT, self.project, "claude", ["verify"])
        path = dest / "verify/SKILL.md"
        path.write_text("local")
        args = ["install.py", "--project", str(self.project), "--agent", "claude", "verify"]
        for tty, flags in [(True, ["--dry-run"]), (False, [])]:
            with patch("sys.argv", args + flags), patch("sys.stdin.isatty", return_value=tty), \
                    patch("builtins.input") as prompt:
                self.assertEqual(main(), 1)
                prompt.assert_not_called()
                self.assertEqual(path.read_text(), "local")

    def test_edit_during_prompt_aborts_before_copy(self):
        dest, _, _ = install(ROOT, self.project, "codex", ["verify"])
        path = dest / "verify/SKILL.md"
        path.write_text("local")

        def approve(paths):
            self.assertEqual(paths, [path])
            path.write_text("newer")
            return True

        with self.assertRaisesRegex(ValueError, "changed during confirmation"):
            install(ROOT, self.project, "codex", ["receipts"], confirm=approve)
        self.assertFalse((dest / "receipts").exists())
        self.assertEqual(path.read_text(), "newer")

    def test_operator_checkpoints_travel_with_each_skill(self):
        for skill, decision in (("clarify", "intent confirmation"), ("specify", "specification approval")):
            with self.subTest(skill=skill):
                dest, _, _ = install(ROOT, self.project, "codex", [skill])
                source = (dest / skill / "SKILL.md").read_text()
                gate = source.partition("## Mandatory operator checkpoint")[2].split("\n## ", 1)[0]
                self.assertIn(decision, gate)
                self.assertIn("separate operator replies", gate)
                self.assertIn("explicit waiver", gate)
                self.assertIn("Material changes", gate)

    def test_installed_links_resolve_without_checkout(self):
        for agent, requested in (("codex", ["orc"]), ("claude", [])):
            dest, _, _ = install(ROOT, self.project, agent, requested)
            base = dest.parent.resolve()
            for page in base.rglob("*.md"):
                for _, link in LINK.findall(without_code(page.read_text())):
                    if link.startswith(("https://", "http://")):
                        continue
                    target = (page.parent / link).resolve()
                    self.assertTrue(target.is_relative_to(base) and target.is_file(),
                                    f"{page} links to {link}")

    def test_subset_shared_files_and_repair(self):
        dest, _, _ = install(ROOT, self.project, "codex", ["receipts"])
        self.assertTrue((dest / "verify/references/verification.md").is_file())
        self.assertFalse((dest.parent / "playbooks").exists())
        self.assertFalse((dest.parent / "templates").exists())
        adapter = dest.parent / "adapters/README.md"
        adapter.unlink()
        _, added, _ = install(ROOT, self.project, "codex", ["receipts"])
        self.assertEqual(added, [])
        self.assertEqual(adapter.read_bytes(), (ROOT / "adapters/README.md").read_bytes())

    def test_shared_conflicts_block_all_writes(self):
        base = self.project / ".claude"
        summary = base / "templates/pr.md"
        summary.parent.mkdir(parents=True)
        summary.write_text("Local summary")
        with self.assertRaisesRegex(ValueError, "templates/pr.md"):
            install(ROOT, self.project, "claude", ["orc"])
        self.assertEqual(summary.read_text(), "Local summary")
        self.assertEqual(list(base.iterdir()), [summary.parent])
        (base / "adapters").symlink_to(self.project)
        with self.assertRaisesRegex(ValueError, "adapters/README.md"):
            install(ROOT, self.project, "claude", ["verify"])
        self.assertFalse((self.project / "README.md").exists())
        self.assertFalse((base / "skills").exists())

    def test_conflict_prevents_any_installation(self):
        dest = self.project / ".agents/skills"
        other = dest / "verify"
        other.mkdir(parents=True)
        (other / "SKILL.md").write_text("Local project verifier")
        with self.assertRaisesRegex(ValueError, "verify"):
            install(ROOT, self.project, "codex", ["receipts"])
        self.assertEqual(list(dest.iterdir()), [other])
        self.assertEqual((other / "SKILL.md").read_text(), "Local project verifier")

    def test_dependencies_and_idempotence(self):
        dest, added, unchanged = install(ROOT, self.project, "codex", ["arena"])
        self.assertEqual(added, ["arena", "challenge", "prototype"])
        self.assertEqual(unchanged, [])
        self.assertIn("allow_implicit_invocation: false",
                      (dest / "arena/agents/openai.yaml").read_text())
        self.assertFalse((dest / "challenge/agents").exists())
        self.assertTrue((dest / "arena/LICENSE").is_file())
        _, added, unchanged = install(ROOT, self.project, "codex", ["arena"])
        self.assertEqual(added, [])
        self.assertEqual(unchanged, ["arena", "challenge", "prototype"])

    def test_dry_run_and_invalid_name(self):
        _, added, _ = install(ROOT, self.project, "codex", ["receipts"], dry_run=True)
        self.assertEqual(added, ["receipts", "verify"])
        self.assertFalse((self.project / ".agents").exists())
        with self.assertRaisesRegex(ValueError, "Unknown skill"):
            install(ROOT, self.project, "codex", ["verify", "../other"])
        self.assertFalse((self.project / ".agents").exists())

    def test_blueprint_subset_omits_local_runtime_and_preserves_installed_build(self):
        root = self.project / "checkout"
        source = root / "skills/blueprint"
        source.mkdir(parents=True)
        (root / "LICENSE").write_text("MIT")
        keep = ["SKILL.md", "package-lock.json", "src/cli.ts", "schemas/view.v1.json",
                "example/views/overview.json", "example/flows/checkout.json"]
        skip = ["node_modules/tool/README.md", "example/dist/diagram.html",
                "dist/diagram.json", ".npm/cache", ".cache/temp", ".env",
                "example/.blueprint-tmp/diagram.json", "coverage/index.html"]
        for name in keep + skip:
            path = source / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(name)
        dest, added, _ = install(root, self.project, "codex", ["blueprint"])
        self.assertEqual(added, ["blueprint"])
        target = dest / "blueprint"
        self.assertEqual({p.relative_to(target).as_posix() for p in target.rglob("*")
                          if p.is_file()}, {*keep, "LICENSE"})
        built = target / "example/dist/diagram.html"
        built.parent.mkdir()
        built.write_text("my diagram")
        _, added, unchanged = install(root, self.project, "codex", ["blueprint"])
        self.assertEqual((added, unchanged), ([], ["blueprint"]))
        self.assertEqual(built.read_text(), "my diagram")

    def test_all_claude_skills_and_manual_flag(self):
        dest, added, _ = install(ROOT, self.project, "claude", [])
        self.assertEqual(len(added), 45)
        for name in added:
            text = (dest / name / "SKILL.md").read_text()
            self.assertEqual("disable-model-invocation: true" in text, name in MANUAL)

    def test_orc_installs_route_dependencies_and_gates(self):
        dest, added, _ = install(ROOT, self.project, "codex", ["orc"])
        expected = {"orc", "iterate", "explore", "debug", "implement", "clarify", "specify",
                    "test-drive", "navigate", "architect", "decompose", "parallelize",
                    "triage", "observe", "migrate", "release", "evolve", "enforce",
                    "secure", "benchmark", "verify", "review", "handoff"}
        self.assertEqual(set(added), expected)
        self.assertIn("allow_implicit_invocation: false",
                      (dest / "iterate/agents/openai.yaml").read_text())
        self.assertFalse((dest / "review/agents").exists())
        self.assertIn("allow_implicit_invocation: false",
                      (dest / "orc/agents/openai.yaml").read_text())
        self.assertTrue((dest / "orc/scripts/goal_gate.py").is_file())
        self.assertTrue((dest / "orc/references/goal.md").is_file())
        adapter = dest.parent / "adapters/codex-model-routing.md"
        self.assertEqual(adapter.read_bytes(), (ROOT / "adapters/codex-model-routing.md").read_bytes())
        self.assertEqual(len(list((dest.parent / "playbooks").glob("*.md"))), 7)
        self.assertTrue((dest / "iterate/scripts/loop_gate.py").is_file())

    def test_orc_transitive_dependency_collision_blocks_install(self):
        dest = self.project / ".agents/skills"
        other = dest / "review"
        other.mkdir(parents=True)
        (other / "SKILL.md").write_text("Custom review")
        with self.assertRaisesRegex(ValueError, "review"):
            install(ROOT, self.project, "codex", ["orc"])
        self.assertEqual(list(dest.iterdir()), [other])

    def test_iterate_independent_install_is_narrow(self):
        dest, added, _ = install(ROOT, self.project, "codex", ["iterate"])
        self.assertEqual(set(added), {"benchmark", "debug", "implement", "iterate", "verify"})
        self.assertTrue((dest / "iterate/scripts/loop_gate.py").is_file())
        self.assertFalse((dest / "orc").exists())

    def test_symlink_conflict(self):
        dest = self.project / ".agents/skills"
        dest.mkdir(parents=True)
        (dest / "verify").symlink_to(self.project / "missing")
        with self.assertRaisesRegex(ValueError, "verify"):
            install(ROOT, self.project, "codex", ["receipts"])
        self.assertFalse((dest / "receipts").exists())

    def test_existing_modified_dependency_not_overwritten(self):
        dest, _, _ = install(ROOT, self.project, "codex", ["receipts"])
        path = dest / "verify/SKILL.md"
        path.write_text("edited")
        with self.assertRaisesRegex(ValueError, "verify"):
            install(ROOT, self.project, "codex", ["receipts", "bro"])
        self.assertEqual(path.read_text(), "edited")
        self.assertFalse((dest / "bro").exists())

    def test_symlinked_destination_fails(self):
        outside = self.project / "outside"
        outside.mkdir()
        (self.project / ".agents").symlink_to(outside)
        with self.assertRaisesRegex(ValueError, "Unsafe skill directory"):
            install(ROOT, self.project, "codex", ["verify"])
        self.assertEqual(list(outside.iterdir()), [])
