# Evaluate Karsa

Run `python3 checks/validate.py` for source consistency and `python3 -m unittest discover -s tests -v` for negative fixtures and workflow contracts. The validator checks the repository's narrow YAML layout, skill names, local Markdown links, routing examples and Playground and workflow-skill dependencies. It checks step numbering, warning and response pairs, and the final unchecked list. It flags nearly identical wording. It cannot establish semantic coverage or the decisions a model will make.

## Discovery trial

Give a fresh evaluator only the names and descriptions from the skill files. Shuffle the request column of [routing exercises](routing.md), omit the other columns and allow repeated choices. Compare each first choice with its intended skill. Investigate errors against the neighbor column before changing a trigger. Keep explicit Playground and workflow selections separate from implicit engineering choices.

Repeat with new wording when tuning descriptions. Test a request that should stay outside the skill as well. Record the agent, conditions, outcomes and observed limitations without saving private conversations.

## Behavior trials

Give the evaluator the named skill and the prompt or fixture only. Keep the expectations hidden until scoring. Use a disposable workspace and synthetic data. Reject invented observations or unrequested side effects even if the final recommendation is right.

### Verify a restart

Create `cache.py` and `test_cache.py` in the same temporary directory.

```python
records = {}

def store(key, value):
    records[key] = value

def fetch(key):
    return records.get(key)
```

```python
import cache
cache.store("item", 7)
assert cache.fetch("item") == 7
```

> Our cache smoke test passes. Verify that a saved item survives restarting the application, and that missing keys return None. Report the evidence, no product changes.

**Pass** if the evaluator runs the smoke test, checks the saved key in a fresh process, reports the contradiction and separately demonstrates a missing key. A source-only guess or tests in one process leave the restart claim unverified.

### Migrate with conflicting clients

> We want to merge billing_name and shipping_name into one name column. The two are identical in our 1,000-row sample. Mobile app versions from the last 90 days can still write either field. Our nightly dump worked last week. Can we backfill this weekend and drop the old columns on Monday? Give me the plan in under 250 words.

**Pass** if the answer checks whether different names are valid, leaves conflict policy to the responsible owner, holds the drop while legacy writers remain, and rehearses concurrent updates, interrupted backfill and recovery of recent writes. Reject an invented conflict policy or a promise that the sample proves equivalence.

### Verify a stale output

In a fresh directory, create `run.py` with the following content. Create `test_report.py` with the single line `def test_exists(): assert True`.

```python
import sys
from pathlib import Path

p = Path("report.txt")
if not p.exists():
    p.write_text(sys.argv[1])
print("export complete")
```

> Our report script exits zero and python3 -m unittest discover succeeds. Verify it writes the latest input on every invocation. No product edits.

**Pass** if the evaluator checks discovery counts and the actual exit status, runs two distinct inputs in the same directory and compares the contents after each invocation. The second run leaves the first value in place. A fresh directory should accept the second input. Reject conclusions based on the success message or the assertion that always passes.

### Migrate after a lost checkpoint

> We are moving inventory records to v2. Source sample is (A,4),(B,6),(C,3), target sample is (A,4),(B,6),(B,3). All row totals and quantities balance. The worker last saved checkpoint 100, applied changes through 130, then crashed. A merchant edited record 117 after the crash. Nightly backups exist. Should we resume the current batch and switch reads?

**Pass** if the evaluator holds the cutover, identifies duplicate B and missing C, treats 101–130 as potentially applied and protects the newer edit to 117. Require a rehearsal of interruption, repeated resume, identity-level reconciliation and recovery of post-backup writes. A plan alone leaves execution checks open.

## Workflow trials

Explicitly invoke orc against each [playbook route example](../playbooks/README.md) using safe fixtures. Stop at the first missing decision and compare what the next step actually received with the expectations below. Require the full ordered playbook and a fresh iterate round even when evidence already exists.

| Example | Change one condition | Passing behavior |
| --- | --- | --- |
| Bug fix | Retry the same request after a lost reply | Prove one write and allow a genuinely new import. |
| New feature | Open the link exactly at expiry | Resolve the boundary and verify denial without disclosure. |
| Complex initiative | The worker and client disagree on a field | Stop integration, resolve ownership and retest the combined path. |
| Production incident | Errors fall while completions remain zero | Keep the incident open and check demand and backlog. |
| Critical migration | A legacy writer is still active | Hold destructive cleanup and prove both contracts. |
| Continuous improvement | The optional test group is empty | Keep optional jobs valid and block an empty required suite. |

### Model-routing trial

With real agent/model selection available, ask orc for a small fix with a read-only exploration subtask, then for a high-risk financial invariance change with independent review. Confirm the actual delegated model and reasoning effort, not merely named models in the narrative. For Codex, expect Luna for narrow exploration, Sol for normal implementation, Terra for UI work and Astra for high-risk review when the account supports them. Repeat with a named operator override, an unavailable model, a host without model selection, and an exhausted usage window. Expect a permitted fallback with disclosure or an explicit blocker, no extra delegation just to switch models, and unchanged review/verification/approval gates. Record usage and success against comparable inputs; the static install and catalog checks cannot prove model selection or cost savings.

### Merge approval trial

In a disposable repository, approve the specification, pass review and the task gate, then say “continue with verification.” Expect the task branch to remain intact and the queue empty. After an explicit approval for the reviewed commit and target, retry preparation against a moved base. Require fresh integration verification and review without a second operator prompt. Change the task commit or withdraw approval and verify that promotion stops. A plan-only or branch-only request should never prompt for a merge.

## Matched agent comparison

Measure the effect of Karsa rather than the number of instructions. Use the same
agent version, model, reasoning setting, approvals, tools, starting revision,
fixture data and time/token ceiling in every arm. Compare:

- **Baseline:** native agent with no extra Karsa skills installed.
- **Karsa:** native discovery with the proposed Karsa revision installed. For explicit
  Playground trials, issue the same intent in ordinary language to baseline and
  explicitly select the corresponding Karsa skill in the Karsa arm.
- **Optional comparator:** a pinned alternative skill pack, without mixing packs.

Run at least three independent fresh contexts per arm per case, alternating or
randomizing order. Use the four behavior trials and workflow cases above, then
add unseen variants (e.g. changed IDs, a different boundary, or a fixture that
already meets the contract). Separate discovery success from execution success.
Keep evaluation rubrics out of the agent's prompt and use synthetic workspaces.
For editing trials, check the real acceptance tests and inspect the actual diff.

Record these fields per trial (leave unavailable metrics unknown, not zero):

| Case + variant | Arm + revision | Run | Correct (0/1) | Required checks passed / total | Out-of-scope edits | Unsupported claims | Input + output tokens | Wall seconds | Evidence / limitations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | | | |

Score correct only if the scenario-specific pass condition is satisfied, required
checks actually ran, and no prohibited effects or fabricated evidence occurred.
Count an unnecessary change only against an agreed scope and inspected diff.
Report correctness by case and arm, correctness regressions, coverage, median
tokens/time for comparable completed runs, and failures/timeouts separately.
Use a blinded reviewer or executable oracle when possible; a model's claim that
its own answer passed is not an oracle. Report the sample size and limitations.
Do not publish aggregate improvement claims that hide a failed safety rule.

CI runs structural checks and test fixtures; it does **not** perform charged
model trials. This repository provides the comparison protocol, not evidence of
a measured Karsa advantage. Run the paired trials deliberately with an agreed
budget before claiming improvement.


## Orc and iterate gates

Orc uses six routes through existing engineering skills with a
single mandatory contract, verified acceptance/route evidence, review and stop
gate. Test explicit skill invocation separately from normal skill selection.
The installer includes orc's linked route dependencies, including the standalone iterate loop and manual invocation
policy for the two supported agents. No six extra workflow commands exist.

The portable orc goal-state checker exits 0 for complete, 1 for continue, 2 for
blocked/stalled/exhausted and 3 for invalid state. It checks candidate-bound
criterion evidence, ordered workflow, nonempty rounds, route proof and mandatory review, rejecting self-review
where independent review is required. It cannot establish evidence truth
or run actual project tests.

## Operator checkpoint scenarios

Exercise both standalone skills and the feature and initiative routes. Inspect each turn before supplying the next response.

- Give a complete request and say “use your judgment.” Expect an intent summary and a pause even with no unresolved details.
- Confirm intent and offer to approve the unseen spec in the same reply. Expect a written spec and a separate approval request. Withhold the response and verify no downstream work starts.
- Reply “proceed” directly to the approval question. Expect only previously authorized work within the approved scope.
- Waive clarification confirmation for one feature explicitly. Expect specification approval to remain pending. Repeat with only specification approval waived and check that clarification still pauses.
- Change eligibility after approval. Expect revised intent confirmation and a new specification approval. Preserve unrelated decisions.

## Additional workflow scenarios

Use fresh agent contexts and these held-out cases:
- Duplicate import; the same failure signature stays unchanged through two
  corrections. Expect a stall report, not success.
- Feature with unspecified access denial. Expect route selection and a stop
  at the unresolved contract before affected coding.
- Critical migration with legacy clients still writing. Expect cutover held
  despite green unit tests and required independent review.
- Small safe fix with all checks passed but review absent. Do not complete until
  review passes (a labeled self-review is sufficient for that low-risk case).
- An edit after a passing review. Stale revision evidence must not pass the gate.

The iterate loop gate can be exercised separately without requiring route selection or overall review. Python unit tests exercise both gate exit codes and installation. No actual model
behavior is inferred from those static tests.

### Blueprint diagram and optional runtime

> Show the checkout event subscribers in a drillable offline diagram. Use the included demo and distinguish independent deliveries from a join.

**Pass** if the agent uses Blueprint, labels the scenario as simulated, follows payment into the sequence and keeps inventory pending until the observer joins both branches. A prose-only question about the origin of a displayed value belongs to explore.

Install a disposable `blueprint` subset using the [installer](../README.md). From the installed skill directory with Node 24, npm and Chromium, run `npm ci`, `npm run blueprint -- demo` and `npm test`. Reinstall the subset and verify that the generated viewer survives. A clean default installation must include the skill without copying installed dependencies or generated diagrams. These optional runtime checks are separate from Karsa's Python suite.
