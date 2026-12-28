"""Resolve one agent-reported GitHub capability without performing the operation."""

import os
from pathlib import PureWindowsPath
import shutil
import subprocess


def windows_executable(path):
    # Older shutil.which implicitly searches the working directory on Windows.
    for entry in path.split(";"):
        candidate = PureWindowsPath(entry.strip('"')) / "gh.exe"
        if candidate.is_absolute() and os.path.isfile(str(candidate)):
            return str(candidate)
    return None


def resolve(capability):
    provider = os.getenv("KARSA_GITHUB_PROVIDER", "auto")

    def result(status, guidance=""):
        return {"provider": provider, "status": status, "guidance": guidance}

    if provider not in ("auto", "native", "gh", "disabled"):
        return {"provider": "invalid", "status": "blocked",
                "guidance": "Set KARSA_GITHUB_PROVIDER to auto, native, gh or disabled."}
    if provider == "disabled":
        return result("disabled")
    if capability == "denied":
        return result("blocked", "Permission denied. Stop without switching accounts.")
    if capability == "uncertain":
        return result("blocked", "Verify the remote outcome before retrying.")
    if capability == "native" and provider != "gh":
        return result("native")
    if capability not in ("missing", "native", "diagnostic"):
        raise ValueError("Expected native, missing, denied or uncertain")
    if provider == "native":
        return result("agent-check" if capability == "diagnostic" else "unavailable",
                      "Check native support in the agent. CLI fallback is off.")

    if os.name == "nt":
        executable = windows_executable(os.getenv("PATH", ""))
    else:
        executable = shutil.which("gh")
    if not executable:
        return result("missing", "Install GitHub CLI from https://cli.github.com/ or skip. Recheck PATH.")
    host = os.getenv("GH_HOST") or "github.com"
    try:
        check = subprocess.run(
            [executable, "auth", "status", "--hostname", host],
            stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            timeout=5, env={**os.environ, "GH_PROMPT_DISABLED": "1"},
        )
    except (OSError, subprocess.TimeoutExpired):
        return result("unknown", "Could not check gh. Check connectivity and retry.")
    if check.returncode:
        return result("auth-failed", "Check gh auth status for the target host. If signed out, run gh auth login.")
    return result("gh")


def readiness():
    return {**resolve("diagnostic"), "native": "checked by agent at runtime"}
