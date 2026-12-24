"""Install a self-contained copy without replacing an existing runtime."""

import os
import shlex


def setup(root, project, dry):
    dest = project.resolve() / ".karsa/runtime"
    command = project.resolve() / (".karsa/bin/karsa.cmd" if os.name == "nt" else ".local/bin/karsa")
    files = {}
    for pattern in (
        "factory/*.py",
        "factory/schema.sql",
        "skills/specify/references/spec.md",
        "factory/dashboard/dist/**/*",
        "skills/orc/scripts/goal_gate.py",
        "skills/iterate/scripts/loop_gate.py",
    ):
        for path in root.glob(pattern):
            if path.is_file() and path != root / "factory/install.py":
                files[dest / path.relative_to(root)] = path.read_bytes()
    if dest / "factory/dashboard/dist/index.html" not in files:
        raise ValueError("Build factory/dashboard first with npm ci && npm run build")
    if os.name == "nt":
        files[command] = (
            "@echo off\r\nsetlocal DisableDelayedExpansion\r\n"
            r'"%~dp0..\venv\Scripts\python.exe" -I -c "import runpy,sys; '
            "sys.path.insert(0,sys.argv.pop(1)); runpy.run_module('factory',run_name='__main__')"
            r'" "%~dp0..\runtime" %*' "\r\n"
        ).encode("ascii")
    else:
        files[command] = (
            """#!/bin/sh
runtime=""" + shlex.quote(str(dest)) + """
python=${KARSA_PYTHON:-}
if [ -z "$python" ]; then
    for candidate in "$runtime/../venv/bin/python" python3 python; do
        if "$candidate" -I -c 'import sys; sys.exit(sys.version_info < (3, 10))' 2>/dev/null; then
            python=$candidate
            break
        fi
    done
fi
if [ -z "$python" ]; then
    echo "Karsa requires Python 3.10+. Set KARSA_PYTHON to its executable." >&2
    exit 1
fi
exec "$python" -I -c 'import runpy,sys; sys.path.insert(0,sys.argv.pop(1)); runpy.run_module("factory",run_name="__main__")' "$runtime" "$@"
"""
        ).encode()
    for target, data in files.items():
        for ancestor in target.parents:
            if ancestor == project.resolve():
                break
            if ancestor.is_symlink() or (ancestor.exists() and not ancestor.is_dir()):
                raise ValueError(f"Unsafe Factory directory: {ancestor}")
        if target.is_symlink() or (target.exists() and target.read_bytes() != data):
            raise ValueError(f"Factory conflict: {target}")
    if not dry:
        for target, data in files.items():
            if not target.exists():
                target.parent.mkdir(parents=True, exist_ok=True)
                with target.open("xb") as f:
                    f.write(data)
                if target == command:
                    target.chmod(0o755)
    print("Factory CLI", command)
