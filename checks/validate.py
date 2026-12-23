"""Check Karsa's source conventions using only the Python standard library."""

from itertools import combinations
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
LINK = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")
# A deliberately small YAML subset. All descriptions use a folded block.
HEADER = re.compile(
    r"---\nname: ([a-z0-9]+(?:-[a-z0-9]+)*)\n"
    r"description: >-\n((?:  \S[^\n]*\n)+)---\n\n(.+)", re.DOTALL
)


def check_instructions(body):
    sections = {}
    for section in body.split("\n## ")[1:]:
        title, _, content = section.partition("\n")
        if title in sections:
            raise ValueError(f"duplicate section {title}")
        sections[title] = [line.strip() for line in content.splitlines() if line.strip()]

    steps = sections.get("Procedure", [])
    if len(steps) < 2 or any(
        not re.fullmatch(rf"{number}\. \S.*", step)
        for number, step in enumerate(steps, 1)
    ):
        raise ValueError("Procedure needs consecutive numbered steps starting at 1")
    flags = sections.get("Red flags", [])
    if not flags or any(not re.fullmatch(r"- \*\*[^*]+\*\* \S.*", line) for line in flags):
        raise ValueError("Red flags need a bold warning followed by a corrective action")
    items = sections.get("Verification checklist", [])
    if not items or any(not re.fullmatch(r"- \[ \] \S.*", line) for line in items):
        raise ValueError("Verification checklist needs unchecked items with text")
    if list(sections)[-1] != "Verification checklist":
        raise ValueError("Verification checklist must follow the instructions")


def metadata(source):
    match = HEADER.fullmatch(source)
    if not match:
        raise ValueError("expected a kebab-case name and a folded description")
    name, lines, body = match.groups()
    description = " ".join(line.strip() for line in lines.splitlines())
    if len(name) > 64 or len(description) > 1024 or re.search(r"[<>]", description):
        raise ValueError("invalid name or description length or angle brackets")
    if not all(body.count(label) == 1 for label in (
        "**Start with**", "## Worked example", "**Finish with**"
    )):
        raise ValueError("expected inputs, a worked example and completion criteria")
    check_instructions(body)
    return name, description, body


def workflow_paths(source):
    flows = {}
    for section in source.split("\n## ")[1:]:
        title, _, body = section.partition("\n")
        line = body.strip().split("\n")[0]
        names = [name for name, _ in LINK.findall(line)]
        expected = " → ".join(f"[{n}](../skills/{n}/SKILL.md)" for n in names)
        if title in flows or not names or line != expected:
            raise ValueError(f"invalid or duplicate playbook {title!r}")
        flows[title] = names
    return flows


def overlaps(entries):
    # Lexical similarity catches copied responsibilities even after a rename.
    words = {key: set(re.findall(r"\w+", text.lower())) for key, text in entries.items()}
    for a, b in combinations(words, 2):
        common = len(words[a] & words[b])
        if common >= 0.8 * len(words[a] | words[b]):
            yield f"{a} and {b} have nearly identical text"


def validate(root):
    errors = []
    readme = (root / "README.md").read_text(encoding="utf-8")
    catalog = {}
    for line in readme.splitlines():
        if not line.startswith("| ") or "](skills/" not in line:
            continue
        group = line.split("|")[1].strip()
        for name, link in LINK.findall(line):
            if name in catalog or link != f"skills/{name}/SKILL.md":
                errors.append(f"duplicate or mislinked catalog entry {name}")
            catalog[name] = group

    descriptions, bodies = {}, {}
    installed = set()
    for folder in sorted((root / "skills").iterdir()):
        path = folder / "SKILL.md"
        if folder.is_symlink() or path.is_symlink() or not path.is_file():
            errors.append(f"{folder.name} needs an ordinary SKILL.md file")
            continue
        installed.add(folder.name)
        try:
            name, description, body = metadata(path.read_text(encoding="utf-8"))
        except ValueError as error:
            errors.append(f"{folder.name} — {error}")
            continue
        if folder.name != name or name in descriptions:
            errors.append(f"{folder.name} has mismatched or duplicate name {name}")
        descriptions[name], bodies[name] = description, body
        if catalog.get(name) == "Playground":
            targets = [label for label, link in LINK.findall(body)
                       if link == f"../{label}/SKILL.md"]
            if not targets or any(catalog.get(t) in (None, "Playground") for t in targets):
                errors.append(f"{name} must compose engineering skills directly")

    for name in sorted(set(catalog) ^ installed):
        errors.append(f"catalog and skill directories disagree on {name}")
    for entries in (descriptions, bodies):
        errors.extend(overlaps(entries))

    cases = {}
    for row in (root / "tests/routing.md").read_text(encoding="utf-8").splitlines():
        if not row.startswith("| ") or row.startswith(("| Skill |", "| ---")):
            continue
        fields = [cell.strip() for cell in row.strip("|").split("|")]
        if len(fields) != 4 or not all(fields):
            errors.append(f"incomplete routing case {row}")
            continue
        name, prompt, neighbor, _ = fields
        if name in cases or neighbor == name or neighbor not in catalog:
            errors.append(f"invalid routing case or neighbor for {name}")
        cases[name] = prompt
    errors.extend(overlaps(cases))
    for name in sorted(set(cases) ^ set(catalog)):
        errors.append(f"routing coverage mismatch for {name}")

    try:
        flows = workflow_paths((root / "playbooks/README.md").read_text(encoding="utf-8"))
        if not flows:
            errors.append("no playbooks found")
        for title, names in flows.items():
            if set(names) - installed:
                errors.append(f"{title} references an unknown skill")
    except ValueError as error:
        errors.append(str(error))

    for page in root.rglob("*.md"):
        if any(part.startswith(".") for part in page.relative_to(root).parts):
            continue
        for label, href in LINK.findall(page.read_text(encoding="utf-8")):
            if href.startswith(("https://", "http://")):
                continue
            target = (page.parent / href).resolve()
            if not target.is_relative_to(root) or not target.is_file():
                errors.append(f"{page.relative_to(root)} has broken local link {href}")
            elif target.name == "SKILL.md" and label in catalog and target.parent.name != label:
                errors.append(f"{page.relative_to(root)} mislabels {href} as {label}")
    return errors


if __name__ == "__main__":
    problems = validate(ROOT)
    if problems:
        print("\n".join(problems), file=sys.stderr)
        sys.exit(1)
    print("Catalog, skill metadata, routing cases, references and playbooks agree.")
