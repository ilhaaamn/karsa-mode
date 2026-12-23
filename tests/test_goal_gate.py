"""Exercise real CLI exit statuses and the stop decisions on isolated state."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

from checks.validate import ROOT


class GoalGateTests(unittest.TestCase):
    def setUp(self):
        self.state = json.loads((ROOT / "skills/orc/references/goal-state.example.json").read_text())
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name) / "state.json"
        self.script = ROOT / "skills/orc/scripts/goal_gate.py"

    def check(self, expected, code):
        self.path.write_text(json.dumps(self.state))
        result = subprocess.run([sys.executable, str(self.script), str(self.path)],
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, code, result.stderr)
        self.assertIn(expected, result.stdout + result.stderr)

    def verify_all(self):
        for c in self.state["criteria"]:
            c.update(status="verified", evidence="named test output observed on candidate", revision=self.state["candidate"])

    def verify_route(self):
        self.state["route_gate"].update(status="verified", evidence="route-specific acceptance exercised",
                                        revision=self.state["candidate"])

    def pass_review(self, mode="independent"):
        self.state["review"].update(status="passed", evidence="review findings resolved",
                                    mode=mode, revision=self.state["candidate"])

    def test_continue_until_required_checks_and_review(self):
        self.check("continue", 1)
        self.verify_all()
        self.check("continue", 1)
        self.pass_review()
        self.check("continue", 1)
        self.verify_route()
        self.check("complete", 0)

    def test_blocking_review_restarts_iteration(self):
        self.verify_all()
        self.state["review"].update(status="changes-required", evidence="lost reply duplicates send",
                                    mode="independent", revision=self.state["candidate"])
        self.check("continue", 1)

    def test_unobserved_evidence_rejected(self):
        self.state["criteria"][0]["status"] = "verified"
        self.check("evidence", 3)

    def test_stagnation_is_bounded(self):
        self.state["rounds"] = ["retry duplicated", "retry duplicated", "retry duplicated"]
        self.check("stalled", 2)
        self.state["rounds"] = ["retry duplicated", "different failure", "different failure"]
        self.check("continue", 1)

    def test_exhausted_and_over_budget(self):
        self.state["rounds"] = [str(i) for i in range(5)]
        self.check("exhausted", 2)
        self.state["rounds"].append("extra")
        self.check("budget", 3)

    def test_blocker_wins_even_if_criteria_pass(self):
        self.verify_all()
        self.verify_route()
        self.pass_review()
        self.state["blocker"] = "requires permission"
        self.check("blocked", 2)

    def test_required_review_cannot_be_disabled(self):
        self.state["review"]["status"] = "not-required"
        self.check("invalid review", 3)

    def test_self_review_cannot_replace_independent_review(self):
        self.verify_all()
        self.verify_route()
        self.pass_review("self")
        self.check("independent review", 3)

    def test_low_risk_review_is_still_mandatory(self):
        self.state["review"]["independent_required"] = False
        self.verify_all()
        self.verify_route()
        self.check("continue", 1)
        self.pass_review("self")
        self.check("complete", 0)

    def test_invalid_route_is_reported(self):
        self.state["route"] = []
        self.check("supported route", 3)

    def test_stale_candidate_evidence_rejected(self):
        self.verify_all()
        self.verify_route()
        self.pass_review()
        self.state["candidate"] = "revised"
        self.check("another revision", 3)

    def test_critical_migration_independence_is_required(self):
        self.state["route"] = "critical-migration"
        self.state["review"]["independent_required"] = False
        self.check("requires independent review", 3)

    def test_completion_on_last_round_is_allowed(self):
        self.verify_all()
        self.verify_route()
        self.pass_review()
        self.state["rounds"] = [str(i) for i in range(5)]
        self.check("complete", 0)
