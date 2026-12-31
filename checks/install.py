"""Install selected Karsa skills without silently accepting conflicting files."""
import argparse
from tempfile import NamedTemporaryFile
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


def blueprint_paths(folder):
    """Visit only the shipped source layout, even after local npm and demo runs."""
    directories = {"src", "test", "scripts", "schemas", "example",
                   "example/views", "example/flows"}
    for path in sorted(folder.iterdir()):
        yield from blueprint_entry(folder, path, directories)


def blueprint_entry(folder, path, directories):
    relative = path.relative_to(folder).as_posix()
    if relative in directories:
        if path.is_symlink() or not path.is_dir():
            raise ValueError(f"Unsafe Blueprint directory: {path}")
        for child in sorted(path.iterdir()):
            yield from blueprint_entry(folder, child, directories)
    elif relative in {"LICENSE", ".gitignore", "SKILL.md", "README.md", "CONTRACT.md",
                      "ACCEPTANCE.md", "package.json", "package-lock.json", "tsconfig.json",
                      "example/manifest.json", "example/model.json", "example/README.md",
                      "example/checkout.mjs"} or re.fullmatch(
            r"(?:(?:src|test|scripts)/[\w-]+\.ts|(?:schemas|example/(?:views|flows))/[\w.-]+\.json)",
            relative):
        yield path


def files_for(folder):
    """Return relative file paths and bytes; never follow skill symlinks."""
    if folder.is_symlink() or not folder.is_dir():
        raise ValueError(f"Not an ordinary directory: {folder}")
    files = {}
    paths = blueprint_paths(folder) if folder.name == "blueprint" else sorted(folder.rglob("*"))
    for path in paths:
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
    Path("adapters/github.md"): {"orc", "git-workflow", "review", "pipeline", "verify"},
    Path("adapters/codex-model-routing.md"): {"orc"},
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
    planned, unchanged, outputs = [], [], {}
    selected = selection(root, requested)
    for name in selected:
        files = payload(root, name, agent)
        target = dest / name
        if target.exists() or target.is_symlink():
            existing = files_for(target)
            if all(existing.get(path) == data for path, data in files.items()):
                unchanged.append(name)
                continue
            if Path("SKILL.md") not in existing:
                raise ValueError(f"Resolve unrelated directory manually: {target}")
        planned.append(name)
        outputs.update({target / path: data for path, data in files.items()})
    for relative, users in SHARED.items():
        if not users.intersection(selected):
            continue
        source = root / relative
        if source.parent.is_symlink() or source.is_symlink() or not source.is_file():
            raise ValueError(f"Unsafe or missing shared file: {source}")
        outputs[parent / relative] = source.read_bytes()
    return dest, planned, unchanged, outputs


def confirm_overwrite(paths):
    print("Conflicting files:", file=sys.stderr)
    for path in paths:
        print(f"  {path}", file=sys.stderr)
    try:
        answer = input("Overwrite all listed files [o] or resolve manually [M]? ")
    except (EOFError, KeyboardInterrupt):
        return False
    return answer.strip().lower() in {"o", "overwrite"}


def check_target(base, path):
    for folder in path.relative_to(base).parents[::-1]:
        parent = base / folder
        if parent.is_symlink() or (parent.exists() and not parent.is_dir()):
            raise ValueError(f"Unsafe directory for {path}")
    if path.is_symlink() or (path.exists() and not path.is_file()):
        raise ValueError(f"Unsafe file: {path}")


def write_files(base, files, dry_run, confirm=None, executable=None):
    pending, conflicts = {}, {}
    for path, data in files.items():
        check_target(base, path)
        if path.exists():
            current = path.read_bytes()
            if current == data:
                continue
            conflicts[path] = current
        pending[path] = data
    if conflicts and (dry_run or confirm is None or not confirm(list(conflicts))):
        raise ValueError("Nothing copied. Resolve manually and retry: "
                         + ", ".join(map(str, conflicts)))
    if dry_run:
        return

    # Recheck all approved paths after the user has had time to edit them.
    for path, original in conflicts.items():
        check_target(base, path)
        if path.read_bytes() != original:
            raise ValueError(f"File changed during confirmation: {path}")
    for path, data in pending.items():
        check_target(base, path)
        path.parent.mkdir(parents=True, exist_ok=True)
        if path in conflicts:
            # Replace the directory entry without truncating hard-linked copies.
            stream = NamedTemporaryFile(dir=path.parent, delete=False)
            temp = Path(stream.name)
            try:
                with stream:
                    stream.write(data)
                temp.chmod(0o755 if path == executable else path.stat().st_mode & 0o777)
                temp.replace(path)
            finally:
                temp.unlink(missing_ok=True)
        else:
            with path.open("xb") as stream:
                stream.write(data)
            if path == executable:
                path.chmod(0o755)


def install(root, project, agent, requested, dry_run=False, *, confirm=None, factory=False):
    dest, planned, unchanged, files = plan(root, project, agent, requested)
    command = None
    if factory:
        from factory.install import plan_runtime
        runtime, command = plan_runtime(root, project)
        files.update(runtime)
    write_files(dest.parent.parent, files, dry_run, confirm, command)
    if command:
        print("Factory CLI", command)
    return dest, planned, unchanged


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
        dest, added, unchanged = install(
            ROOT, args.project, args.agent, args.skills, args.dry_run,
            confirm=confirm_overwrite if sys.stdin.isatty() else None, factory=args.factory,
        )
    except (OSError, ValueError) as exc:
        print(f"Install stopped: {exc}", file=sys.stderr)
        return 1
    print(f"{'Would install' if args.dry_run else 'Installed'}: {', '.join(added) or '(none)'}")
    print(f"Already identical: {', '.join(unchanged) or '(none)'}")
    print(f"Destination: {dest}")
    if args.factory and not args.dry_run:
        from factory.github import readiness

        report = readiness()
        print("Optional GitHub CLI check:", report["provider"], report["status"], report["guidance"])
    for relative, users in SHARED.items():
        if users.intersection(added + unchanged):
            print(f"Shared file: {dest.parent / relative}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
