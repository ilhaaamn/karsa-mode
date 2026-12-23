"""Exercise the shipped catalog and failures in isolated copies."""

from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
import unittest

from checks.validate import LINK, ROOT, metadata, validate, workflow_paths

GROUPS = {
    "Understand": "explore clarify research prototype",
    "Shape": "navigate specify model-domain architect decompose challenge",
    "Build": "implement test-drive debug refactor parallelize",
    "Prove": "verify review secure benchmark observe enforce",
    "Ship": "git-workflow pipeline migrate release triage",
    "Evolve": "document handoff recall evolve",
    "Playground": "bro arena roast skeptic detective time-machine speedrun boss-fight rubber-duck receipts ketchup santai",
}

WORKFLOWS = {
    "Bug fix": "explore debug verify review",
    "New feature": "clarify specify implement verify review",
    "Complex initiative": "navigate clarify architect specify decompose parallelize verify review",
    "Production incident": "triage explore debug observe verify",
    "Critical migration": "architect migrate verify review release",
    "Continuous improvement": "evolve enforce verify",
}


class CatalogTests(unittest.TestCase):
    def test_catalog(self):
        self.assertEqual(validate(ROOT), [])
        rows = (ROOT / "README.md").read_text(encoding="utf-8").splitlines()
        groups = {
            line.split("|")[1].strip(): " ".join(name for name, _ in LINK.findall(line))
            for line in rows if line.startswith("| ") and "](skills/" in line
        }
        self.assertEqual(groups, GROUPS)

    def test_example_sequences(self):
        source = (ROOT / "playbooks/README.md").read_text(encoding="utf-8")
        actual = workflow_paths(source)
        self.assertEqual(actual, {k: v.split() for k, v in WORKFLOWS.items()})

    def test_bad_metadata(self):
        source = (ROOT / "skills/debug/SKILL.md").read_text(encoding="utf-8")
        for invalid in ("", "Debug", "two--parts", "x" * 65, "debug\nname: other"):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                metadata(source.replace("name: debug", "name: " + invalid))
        for description in ("", "  ", "  " + "x" * 1025, "  <invalid>"):
            with self.subTest(length=len(description)), self.assertRaises(ValueError):
                body = source.split("---", 2)[2]
                metadata(f"---\nname: debug\ndescription: >-\n{description}\n---{body}")

    def test_procedure_requires_ordered_steps_and_actionable_safeguards(self):
        source = (ROOT / "skills/verify/SKILL.md").read_text(encoding="utf-8")
        self.assertEqual(metadata(source)[0], "verify")
        for heading, invalid in (
            ("Procedure", "1. Check it.\n3. Skip ahead."),
            ("Red flags", "- **Tests were skipped.**"),
            ("Verification checklist", "- [x] Everything works."),
            ("Verification checklist", "- [ ] "),
        ):
            with self.subTest(heading=heading, invalid=invalid):
                start, section = source.split("## " + heading + "\n", 1)
                _, separator, rest = section.partition("\n## ")
                broken = start + "## " + heading + "\n\n" + invalid + separator + rest
                with self.assertRaisesRegex(ValueError, heading):
                    metadata(broken)


class BrokenCopyTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        for path in ROOT.rglob("*"):
            relative = path.relative_to(ROOT)
            if path.suffix in (".md", ".py") and relative.parts[0] in (
                "skills", "tests", "templates", "playbooks", "checks",
                "adapters", "AGENTS.md", "README.md"
            ):
                target = self.root / relative
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, target)
        shutil.copyfile(ROOT / "LICENSE", self.root / "LICENSE")

    def change(self, filename, original, replacement):
        path = self.root / filename
        source = path.read_text(encoding="utf-8")
        self.assertIn(original, source)
        path.write_text(source.replace(original, replacement, 1), encoding="utf-8")

    def assert_problem(self, message):
        self.assertIn(message, "\n".join(validate(self.root)))

    def test_name_disagrees_with_directory(self):
        self.change("skills/recall/SKILL.md", "name: recall", "name: resume")
        self.assert_problem("mismatched or duplicate name")

    def test_missing_checklist_reports_only_the_affected_skill(self):
        self.change("skills/verify/SKILL.md", "## Verification checklist", "## Notes")
        errors = validate(self.root)
        self.assertEqual(len(errors), 1, errors)
        self.assertIn("verify — Verification checklist", errors[0])

    def test_broken_template_reference(self):
        self.change("playbooks/README.md", "../templates/spec.md", "../templates/gone.md")
        self.assert_problem("broken local link")

    def test_skill_links_allow_prose_but_reject_another_skill_name(self):
        self.change("README.md", "[clarify source]", "[workflow example]")
        self.assertEqual(validate(self.root), [])
        self.change("README.md", "[workflow example]", "[verify]")
        self.assert_problem("mislabels skills/clarify/SKILL.md as verify")

    def test_playground_cannot_delegate_to_itself(self):
        self.change("skills/bro/SKILL.md", "[document](../document/", "[bro](../bro/")
        self.assert_problem("must compose engineering skills")

    def test_cloned_responsibility(self):
        first = self.root / "skills/clarify/SKILL.md"
        second = self.root / "skills/specify/SKILL.md"
        clone = first.read_text(encoding="utf-8").replace("name: clarify", "name: specify")
        second.write_text(clone.replace("ambiguous", "unclear"), encoding="utf-8")
        self.assert_problem("nearly identical text")

    def test_routing_requires_a_distinct_neighbor(self):
        self.change("tests/routing.md", "| debug |", "| explore |")
        self.assert_problem("invalid routing case or neighbor for explore")

    def test_unknown_workflow_step(self):
        self.change("playbooks/README.md", "[explore](../skills/explore/",
                    "[unknown](../skills/unknown/")
        self.assert_problem("references an unknown skill")
