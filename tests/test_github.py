import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch



class GitHubTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)

    def run_cli(self, *args, provider="auto", **env):
        result = subprocess.run(
            [sys.executable, "-m", "factory", *args], check=True,
            env={**os.environ, "KARSA_HOME": str(self.home),
                 "KARSA_GITHUB_PROVIDER": provider, "GH_HOST": "example.org", **env},
            capture_output=True, text=True,
        )
        self.assertNotIn("SECRET", result.stdout + result.stderr)
        return json.loads(result.stdout)

    def test_native(self):
        self.assertEqual(self.run_cli("github", "resolve", "native")["status"], "native")
        self.assertFalse((self.home / "factory.db").exists())

    def test_policy(self):
        for provider, capability, status in [
            ("disabled", "native", "disabled"), ("invalid", "missing", "blocked"),
            ("native", "missing", "unavailable"), ("gh", "native", "missing"),
            ("auto", "missing", "missing"), ("gh", "denied", "blocked"),
            ("auto", "uncertain", "blocked"),
        ]:
            with self.subTest(provider=provider, capability=capability):
                report = self.run_cli("github", "resolve", capability, provider=provider, PATH="")
                self.assertEqual(report["status"], status)

    @unittest.skipIf(os.name == "nt", "POSIX executable fixture")
    def test_cli_and_doctor(self):
        executable = self.home / "gh"
        executable.write_text('#!/bin/sh\necho SECRET >&2\necho "$@" >> "$KARSA_HOME/log"\nexit "$CODE"\n')
        executable.chmod(0o755)
        log = self.home / "log"
        env = {"PATH": str(self.home) + os.pathsep + os.environ["PATH"], "CODE": "0"}
        for capability in ("native", "denied", "uncertain"):
            self.run_cli("github", "resolve", capability, **env)
        self.assertFalse(log.exists())
        self.assertEqual(self.run_cli("github", "resolve", "missing", **env)["status"], "gh")
        self.assertEqual(log.read_text().strip(), "auth status --hostname example.org")
        env["CODE"] = "1"
        report = self.run_cli("doctor", **env)
        self.assertEqual(report["sqlite"], "ok")
        self.assertEqual(report["github"]["status"], "auth-failed")
        self.assertIn("gh auth login", report["github"]["guidance"])

    def test_timeout(self):
        from factory import github

        with patch.dict(os.environ, KARSA_GITHUB_PROVIDER="auto"), \
                patch("factory.github.windows_executable", return_value="gh"), \
                patch("shutil.which", return_value="gh"), \
                patch("subprocess.run", side_effect=subprocess.TimeoutExpired("gh", 5)) as run:
            self.assertEqual(github.resolve("missing")["status"], "unknown")
            self.assertEqual(run.call_args.kwargs["timeout"], 5)

    def test_windows_lookup_ignores_implicit_and_relative_directories(self):
        from factory.github import windows_executable

        with patch("os.path.isfile", return_value=True) as exists:
            self.assertIsNone(windows_executable(r";.;tools;C:relative"))
            exists.assert_not_called()
            path = windows_executable(r'.;"C:\Program Files\GitHub CLI";D:\other')
            self.assertEqual(path, r"C:\Program Files\GitHub CLI\gh.exe")
            exists.assert_called_once_with(path)
