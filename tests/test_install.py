"""Exercise installation conflicts and native invocation settings."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from checks.install import install, PLAYGROUND
from checks.validate import ROOT


class InstallerTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.project = Path(temp.name)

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

    def test_all_claude_skills_and_manual_flag(self):
        dest, added, _ = install(ROOT, self.project, "claude", [])
        self.assertEqual(len(added), 42)
        for name in added:
            text = (dest / name / "SKILL.md").read_text()
            self.assertEqual("disable-model-invocation: true" in text, name in PLAYGROUND)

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
