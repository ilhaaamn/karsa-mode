"""Prove standalone feedback bounds without requiring a workflow route or review."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

from checks.validate import ROOT


class LoopGateTests(unittest.TestCase):
    def setUp(self):
        self.state = json.loads((ROOT / "skills/iterate/references/loop-state.example.json").read_text())
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name) / "state.json"
        self.script = ROOT / "skills/iterate/scripts/loop_gate.py"

    def check(self, expected, code):
        self.path.write_text(json.dumps(self.state))
        result = subprocess.run([sys.executable, str(self.script), str(self.path)],
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, code, result.stderr)
        self.assertIn(expected, result.stdout + result.stderr)

    def test_target_met_without_workflow_review(self):
        self.check("continue", 1)
        self.state["result"].update(status="verified", revision=self.state["candidate"],
                                    evidence="p95 180ms under matched load")
        self.check("target-met", 0)

    def test_same_failure_stalls(self):
        self.state["rounds"] = ["320ms", "320ms", "320ms"]
        self.check("stalled", 2)

    def test_changed_failure_does_not_stall(self):
        self.state["rounds"] = ["320ms", "240ms", "240ms"]
        self.check("continue", 1)

    def test_exhausted_budget(self):
        self.state["rounds"] = [str(i) for i in range(5)]
        self.check("exhausted", 2)

    def test_stale_or_missing_evidence_does_not_pass(self):
        self.state["result"].update(status="verified", evidence="", revision=self.state["candidate"])
        self.check("evidence", 3)
        self.state["result"].update(evidence="p95 180ms", revision="old")
        self.check("stale revision", 3)

    def test_external_blocker_stops_even_when_target_met(self):
        self.state["result"].update(status="verified", revision=self.state["candidate"],
                                    evidence="target met")
        self.state["blocker"] = "requires permission"
        self.check("blocked", 2)
