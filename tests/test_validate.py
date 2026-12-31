"""Exercise the shipped catalog and failures in isolated copies."""

from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory
import unittest

from checks.validate import LINK, ROOT, metadata, validate, workflow_paths

GROUPS = {
    "Understand": "explore blueprint clarify research prototype",
    "Shape": "navigate specify model-domain architect decompose challenge",
    "Build": "implement test-drive debug refactor parallelize",
    "Prove": "verify review secure benchmark observe enforce",
    "Ship": "git-workflow pipeline migrate release triage",
    "Evolve": "document handoff recall evolve",
    "Workflows": "orc iterate",
    "Playground": "bro arena roast skeptic detective time-machine speedrun boss-fight rubber-duck receipts ketchup santai",
}

WORKFLOWS = {
    "Bug fix": "orc explore debug implement verify iterate review",
    "New feature": "orc clarify specify test-drive implement verify iterate review",
    "Complex initiative": "orc navigate clarify architect specify decompose parallelize implement verify iterate review",
    "Production incident": "orc triage explore debug observe verify iterate review",
    "Critical migration": "orc architect migrate release verify iterate review",
    "Continuous improvement": "orc evolve enforce verify iterate review",
}

MANUAL = """---
name: sample
description: >-
  Verify a saved record across a restart.
---

# Read back a saved record

## When to use

Check persistence. **Start with** a disposable store.

## When to skip

Skip stores designed to forget on exit.

## Procedure

{steps}

## Red flags

- **Stale key.** Use a new key for every run.

## Worked example

Save 7 and read back 7 after restarting.

## Stop and hand off

**Finish with** the read result.

## Verification checklist

- [ ] A fresh process read the saved value.
"""
VALID_MANUAL = MANUAL.format(steps="### 1. Write\nSave.\n### 2. Read\nCompare.")


class ProcedureTests(unittest.TestCase):
    def test_worked_example_needs_content(self):
        with self.assertRaisesRegex(ValueError, "Worked example"):
            metadata(VALID_MANUAL.replace("Save 7 and read back 7 after restarting.", ""))

    def test_steps_allow_markdown_and_ignore_code(self):
        steps = """Use an isolated store for both steps.

### 1. Write a record

Save a known value.
Check the write succeeded.

#### Example

````markdown
```
### 3. Fake step
## Worked example
**Start with** another input.
````

### 2. Read after restart

| Result | Action |
| --- | --- |
| Absent | Report a failed read. |

- Compare values with the original.
"""
        self.assertEqual(metadata(MANUAL.format(steps=steps))[0], "sample")

    def test_legacy_numbered_list(self):
        steps = "1. **Write.** Save a key.\n\n2. **Read.** Check the value."
        self.assertEqual(metadata(MANUAL.format(steps=steps))[0], "sample")

    def test_invalid_steps(self):
        for steps in (
            "1. Check it.\n3. Skip ahead.",
            "### 2. Write\nSave.\n### 3. Read\nCompare.",
            "### 1. Write\nSave.\n### 3. Read\nCompare.",
            "### 1. Write\nSave.\n### 1. Read\nCompare.",
            "### 1. Write\nSave.\n### 2.\nCompare.",
            "### 1. Write\n\n### 2. Read\nCompare.",
            "### 1. Write\nSave.\n### 2. Read\n#### Empty",
            "### 1. Write\nSave.\n### 2. Read\n```py\nread()\n```",
            "### 1. Write\nSave.\n~~~md\n### 2. Read\nCompare.\n~~~",
            "    1. Save.\n    2. Compare.",
        ):
            with self.subTest(steps=steps), self.assertRaisesRegex(ValueError, "Procedure"):
                metadata(MANUAL.format(steps=steps))

    def test_code_cannot_supply_a_required_section_or_marker(self):
        for label in ("## Worked example", "**Start with**", "**Finish with**"):
            with self.subTest(label=label), self.assertRaisesRegex(ValueError, label.strip("#* ")):
                metadata(VALID_MANUAL.replace(label, f"\n```md\n{label}\n```\n"))

    def test_safeguards(self):
        for heading, invalid in (
            ("Red flags", "- **Tests were skipped.**"),
            ("Verification checklist", "- [x] Everything works."),
            ("Verification checklist", "- [ ] "),
        ):
            with self.subTest(heading=heading, invalid=invalid):
                start, section = VALID_MANUAL.split("## " + heading + "\n", 1)
                _, separator, rest = section.partition("\n## ")
                broken = start + "## " + heading + "\n\n" + invalid + separator + rest
                with self.assertRaisesRegex(ValueError, heading):
                    metadata(broken)

    def test_checklist_must_be_last(self):
        with self.assertRaisesRegex(ValueError, "Verification checklist"):
            metadata(VALID_MANUAL + "\n## Notes\n")


class CatalogTests(unittest.TestCase):
    def test_catalog(self):
        self.assertEqual(validate(ROOT), [])
        rows = (ROOT / "README.md").read_text(encoding="utf-8").splitlines()
        groups = {
            line.split("|")[1].strip(): " ".join(name for name, _ in LINK.findall(line))
            for line in rows if line.startswith("| ") and "](skills/" in line
        }
        self.assertEqual(groups, GROUPS)

    def test_orc_route_index(self):
        skill = (ROOT / "skills/orc/SKILL.md").read_text()
        index = skill.partition("## Route index\n")[2].split("\n## ", 1)[0]
        for title in WORKFLOWS:
            filename = title.lower().replace(" ", "-") + ".md"
            self.assertIn((title, "../../playbooks/" + filename), LINK.findall(index))

    def test_example_sequences(self):
        actual = workflow_paths(ROOT)
        self.assertEqual(actual, {k: v.split() for k, v in WORKFLOWS.items()})

    def test_workflow_diagrams(self):
        for skill in (ROOT / "skills").glob("*/SKILL.md"):
            with self.subTest(skill=skill.parent.name):
                self.assertRegex(skill.read_text(), r"```mermaid\nflowchart TD\n[^`]+-->[^`]+\n```")
        for title in WORKFLOWS:
            filename = title.lower().replace(" ", "-") + ".md"
            body = (ROOT / "playbooks" / filename).read_text()
            with self.subTest(route=title):
                chart = body.split("```mermaid\n", 1)[1].split("```", 1)[0]
                labels = re.findall(r'\["([^"]+)"\]', chart)
                steps = WORKFLOWS[title].split()
                expected = ["orc", "contract", "baseline", *steps[1:]]
                self.assertEqual(labels[:len(expected)], expected)
                self.assertIn('{"goal gate"}', chart)

    def test_bad_metadata(self):
        source = (ROOT / "skills/debug/SKILL.md").read_text(encoding="utf-8")
        for invalid in ("", "Debug", "two--parts", "x" * 65, "debug\nname: other"):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                metadata(source.replace("name: debug", "name: " + invalid))
        for description in ("", "  ", "  " + "x" * 1025, "  <invalid>"):
            with self.subTest(length=len(description)), self.assertRaises(ValueError):
                body = source.split("---", 2)[2]
                metadata(f"---\nname: debug\ndescription: >-\n{description}\n---{body}")


class BrokenCopyTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        for path in ROOT.rglob("*"):
            relative = path.relative_to(ROOT)
            if path.suffix in (".md", ".py", ".json") and relative.parts[0] in (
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
        self.change("playbooks/new-feature.md", "../skills/specify/references/spec.md", "../templates/gone.md")
        self.assert_problem("broken local link")

    def test_skill_links_allow_prose_but_reject_another_skill_name(self):
        with (self.root / "README.md").open("a", encoding="utf-8") as readme:
            readme.write("\n[workflow example](skills/clarify/SKILL.md)\n")
            readme.write("\n```md\n[example](missing.md)\n```\n")
        self.assertEqual(validate(self.root), [])
        self.change("README.md", "[workflow example]", "[verify]")
        self.assert_problem("mislabels skills/clarify/SKILL.md as verify")

    def test_playground_cannot_delegate_to_itself(self):
        self.change("skills/bro/SKILL.md", "**Start with**",
                    "[bro](../bro/SKILL.md)\n\n**Start with**")
        self.assert_problem("must compose engineering skills")

    def test_cloned_responsibility(self):
        first = self.root / "skills/clarify/SKILL.md"
        second = self.root / "skills/specify/SKILL.md"
        clone = first.read_text(encoding="utf-8").replace("name: clarify", "name: specify")
        second.write_text(clone.replace("description: >-\n  ", "description: >-\n  Also "),
                          encoding="utf-8")
        self.assert_problem("nearly identical text")

    def test_routing_requires_a_distinct_neighbor(self):
        self.change("tests/routing.md", "| debug |", "| explore |")
        self.assert_problem("invalid routing case or neighbor for explore")

    def test_orc_requires_review(self):
        self.change("skills/orc/SKILL.md", "[review](../review/SKILL.md)", "review")
        self.assert_problem("orc must compose its mandatory gates")

    def test_orc_requires_iterate(self):
        self.change("skills/orc/SKILL.md", "[iterate](../iterate/SKILL.md)", "iterate")
        self.assert_problem("orc must compose its mandatory gates")

    def test_iterate_cannot_route_back_to_orc(self):
        self.change("skills/iterate/SKILL.md", "**Start with**",
                    "[orc](../orc/SKILL.md)\n\n**Start with**")
        self.assert_problem("iterate must compose its mandatory gates")

    def test_missing_playbook(self):
        (self.root / "playbooks/new-feature.md").unlink()
        self.assert_problem("Unsafe or missing playbook")

    def test_route_requires_review_and_verify(self):
        self.change("playbooks/bug-fix.md", " → [review](../skills/review/SKILL.md)", "")
        self.assert_problem("must enter orc and include mandatory verify and review gates")

    def test_unknown_workflow_step(self):
        self.change("playbooks/bug-fix.md", "[explore](../skills/explore/",
                    "[unknown](../skills/unknown/")
        self.assert_problem("references an unknown skill")
