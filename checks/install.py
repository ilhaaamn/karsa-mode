"""Install selected Karsa skills without silently accepting conflicting files."""
import argparse
from pathlib import Path
import re
import sys

if __package__:
    from .validate import LINK, ROOT, ROUTES, WORKFLOWS, playbook_path, without_code, workflow_paths
else:
    from validate import LINK, ROOT, ROUTES, WORKFLOWS, playbook_path, without_code, workflow_paths

AGENT_DIR = {"codex": ".agents", "claude": ".claude"}
PLAYGROUND = frozenset(
    "bro arena roast skeptic detective time-machine speedrun boss-fight "
    "rubber-duck receipts ketchup santai".split()
)


MANUAL = PLAYGROUND | WORKFLOWS


def files_for(folder):
    """Return relative file paths and bytes; never follow skill symlinks."""
    if folder.is_symlink() or not folder.is_dir():
        raise ValueError(f"Not an ordinary directory: {folder}")
    files = {}
    for path in sorted(folder.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"Symlink not supported: {path}")
        if path.is_file():
            files[path.relative_to(folder)] = path.read_bytes()
        elif not path.is_dir():
            raise ValueError(f"Not an ordinary file: {path}")
    return files


def selection(root, requested):
    names = {p.name for p in (root / "skills").iterdir()
             if p.is_dir() and not p.is_symlink() and (p / "SKILL.md").is_file()}
    todo = sorted(names) if not requested else list(requested)
    chosen = set()
    while todo:
        name = todo.pop()
        if name not in names:
            raise ValueError(f"Unknown skill: {name}")
        if name in chosen:
            continue
        chosen.add(name)
        files = files_for(root / "skills" / name)
        source = files[Path("SKILL.md")].decode("utf-8")
        if name == "orc":
            for steps in workflow_paths(root).values():
                todo.extend(steps[1:])
        if name in MANUAL:
            for _, link in LINK.findall(without_code(source)):
                if match := re.fullmatch(r"\.\./([a-z0-9-]+)/SKILL\.md", link):
                    todo.append(match[1])
    return sorted(chosen)


def payload(root, name, agent):
    files = files_for(root / "skills" / name)
    # Keep portable source unchanged. Generate native manual-invocation controls.
    if name in MANUAL:
        if agent == "claude":
            path = Path("SKILL.md")
            source = files[path].decode("utf-8")
            if not source.startswith("---\n"):
                raise ValueError(f"Invalid skill header: {name}")
            files[path] = source.replace("---\n", "---\ndisable-model-invocation: true\n", 1).encode()
        elif agent == "codex":
            label = name.replace("-", " ").title()
            path = Path("agents/openai.yaml")
            if path in files:
                raise ValueError(f"Unexpected native metadata in portable skill: {name}")
            short = (f"Karsa Workflow: {label} (manual)" if name in WORKFLOWS
                     else f"Karsa Playground: {label} (manual invocation)")
            files[path] = (
                f'interface:\n  display_name: "{label}"\n'
                f'  short_description: "{short}"\n'
                'policy:\n  allow_implicit_invocation: false\n'
            ).encode()
    # The license travels with every redistributed skill, including subsets.
    files[Path("LICENSE")] = (root / "LICENSE").read_bytes()
    return files


SHARED = {
    Path("adapters/README.md"): {"verify", "pipeline"},
    Path("templates/pr.md"): {"review", "git-workflow"},
    Path("playbooks/README.md"): {"orc"},
    **{playbook_path(title): {"orc"} for title in ROUTES},
}


def plan(root, project, agent, requested):
    project = project.resolve(strict=True)
    if not project.is_dir():
        raise ValueError(f"Project is not a directory: {project}")
    parent = project / AGENT_DIR[agent]
    dest = parent / "skills"
    for path in (parent, dest):
        if path.is_symlink() or (path.exists() and not path.is_dir()):
            raise ValueError(f"Unsafe skill directory: {path}")
    planned, unchanged, conflicts = {}, [], []
    for name in selection(root, requested):
        files = payload(root, name, agent)
        target = dest / name
        if target.exists() or target.is_symlink():
            try:
                same = files_for(target) == files
            except (ValueError, OSError):
                same = False
            if same:
                unchanged.append(name)
            else:
                conflicts.append(name)
        else:
            planned[name] = files
    shared = {}
    selected = set(planned) | set(unchanged)
    for relative, users in SHARED.items():
        if not users & selected:
            continue
        source = root / relative
        if source.parent.is_symlink() or source.is_symlink() or not source.is_file():
            raise ValueError(f"Unsafe or missing shared file: {source}")
        data = source.read_bytes()
        target = parent / relative
        folder = target.parent
        if folder.is_symlink() or (folder.exists() and not folder.is_dir()) or target.is_symlink():
            conflicts.append(str(relative))
        elif target.exists():
            if not target.is_file() or target.read_bytes() != data:
                conflicts.append(str(relative))
        else:
            shared[target] = data
    if conflicts:
        raise ValueError("Conflicting installed skills or shared files (nothing copied): "
                         + ", ".join(conflicts)
                         + ". Inspect and resolve them manually before retrying.")
    return dest, planned, unchanged, shared


def install(root, project, agent, requested, dry_run=False):
    dest, planned, unchanged, shared = plan(root, project, agent, requested)
    if not dry_run:
        for target, data in shared.items():
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as stream:
                stream.write(data)
    if not dry_run and planned:
        dest.mkdir(parents=True, exist_ok=True)
        for name, files in planned.items():
            # Exclusive creation: a late collision cannot overwrite another skill.
            target = dest / name
            target.mkdir()
            # Leave partial files visible on failure rather than deleting
            # anything possibly changed by a concurrent process.
            for relative, data in files.items():
                output = target / relative
                output.parent.mkdir(parents=True, exist_ok=True)
                with output.open("xb") as stream:
                    stream.write(data)
    return dest, sorted(planned), unchanged


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True, type=Path)
    parser.add_argument("--agent", choices=AGENT_DIR, default="codex")
    parser.add_argument("--factory", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("skills", nargs="*", help="skill names; default: all")
    args = parser.parse_args()
    try:
        if args.factory:
            sys.path.insert(0, str(ROOT))
            from factory.install import setup
            plan(ROOT, args.project, args.agent, args.skills)
            setup(ROOT, args.project, args.dry_run)
        dest, added, unchanged = install(ROOT, args.project, args.agent, args.skills, args.dry_run)
    except (OSError, ValueError) as exc:
        print(f"Install stopped: {exc}", file=sys.stderr)
        return 1
    print(f"{'Would install' if args.dry_run else 'Installed'}: {', '.join(added) or '(none)'}")
    print(f"Already identical: {', '.join(unchanged) or '(none)'}")
    print(f"Destination: {dest}")
    for relative, users in SHARED.items():
        if users.intersection(added + unchanged):
            print(f"Shared file: {dest.parent / relative}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
