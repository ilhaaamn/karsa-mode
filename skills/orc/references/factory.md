# Factory protocol for explicit orc runs

Use only from the operator's explicit orc request. No other skill starts a run. Keep task context private and scoped to the worker. A missing dependency, failed registration or denied workspace is a blocker. Use managed registration. Do not create a registration file, request tokens, or read temporary JSON to recover a managed run. If the installed CLI lacks `--managed`, stop and report that the runtime needs updating.

Start once from the original checkout with a named branch. Keep the returned task ID for recovery. Add `--plan` for read-only work. Substitute the actual agent and a sanitized title.

### Windows PowerShell 5.1 and PowerShell 7

Use the Windows launcher, including in IntelliJ Copilot. Never pass the Unix launcher to PowerShell. For Python helper scripts such as the goal gate, use `& "$HOME\.karsa\venv\Scripts\python.exe"` followed by the script path and arguments. For a custom installation adjust the prefix. In a fresh shell, re-establish the launcher path and the working directory.

```powershell
$cli = Join-Path $HOME '.karsa\bin\karsa.cmd'
if (!(Test-Path -LiteralPath $cli)) { throw 'Windows Factory launcher missing' }
$previousEntry = $env:KARSA_ENTRY
try {
    $env:KARSA_ENTRY = 'orc'
    $response = & $cli run start --managed --agent copilot --title $title
    if ($LASTEXITCODE) { throw 'Factory registration failed' }
    $task = $response | ConvertFrom-Json
    $task.id
} finally {
    $env:KARSA_ENTRY = $previousEntry
}
```

For an authorized write only, first perform the checkout checks below. Stop on any error.

```powershell
git worktree add -b $task.branch $task.worktree $task.base_commit
if ($LASTEXITCODE) { throw 'Worktree creation failed' }
& $cli run workspace-ready $task.id
if ($LASTEXITCODE) { throw 'Workspace registration failed' }
Set-Location -LiteralPath $task.worktree -ErrorAction Stop
```

Use `& $cli` in place of `karsa` for subsequent commands. Continue with **Record actual progress**.

### Unix shells

```sh
registration=$(KARSA_ENTRY=orc karsa run start --managed --agent codex --title "$TITLE") || exit 1
PY=${KARSA_PYTHON:-"$HOME/.karsa/venv/bin/python"}
if [ ! -x "$PY" ]; then PY=$(command -v python3 || command -v python); fi
field() { printf '%s' "$registration" | "$PY" -c 'import json,sys;print(json.load(sys.stdin)[sys.argv[1]])' "$1"; }
field id
```

For an authorized write, first inspect status, staged and unstaged changes, untracked dependencies and active operations as in git-workflow. Stop for missing inputs. Use Git directly from the captured checkout. Stop on any error.

```sh
git worktree add -b "$(field branch)" "$(field worktree)" "$(field base_commit)"
karsa run workspace-ready "$(field id)"
cd "$(field worktree)"
```

Keep all task edits there. For parallel writers allocate distinct native child branches and worktrees off the parent task commit, record each path and SHA as evidence, and integrate into the task branch before parent verification. Serialize overlapping edits. Never change the operator checkout to resolve conflicts.

## Recover in a new process

Run `karsa run current` in the registered checkout or task worktree. Check the returned ID against the intended task before writing. Use `karsa run resume ID` to re-read the registration safely, including the branch and worktree for an allocated task. This does not change task status or select a default. In PowerShell, capture the result with `$task = & $cli run resume $id | ConvertFrom-Json` and check the exit code. In Unix shells, use `registration=$(karsa run resume "$id") || exit 1` and the field helper above.

If multiple runs share the checkout, supply the intended ID after each action, for example `karsa stage start ID --skill clarify`, or enter its registered worktree. Never guess the latest task. If registration may already have succeeded, inspect `karsa task list` before starting another. Do not retry a denied token-based command through managed resolution. Legacy runs retain their original scoped credentials.

## Record actual progress

Run `karsa stage start --skill NAME` and `karsa stage complete --skill NAME` around every stage. Use `karsa run progress --text SUMMARY`, `run heartbeat`, `run wait`, `run interrupt` or `run block` as appropriate. Report only sanitized content. Save every version and every review, including failed rounds, before moving on.

- Use the complete [Specify template](../../specify/references/spec.md) for Factory specifications. Fill every section. Give each case a starting state, action, observable result, unchanged state and concrete check. Cover normal, boundary and interrupted or rejected behavior. Keep constraints, unresolved decisions and recommendations separate. Include all details presented to the operator. Submit the exact document with `karsa spec submit --file SPEC.md`. Never substitute a summary. The command returns a version. Only after actual confirmation record `karsa spec approve --version N --text CONFIRMATION`. A new version needs its own approval.
- `karsa decision record --file ADR.md` includes decision ID, rationale, rejected alternatives and any superseded ID.
- `karsa review submit --version N --candidate SHA --file REVIEW.json` takes reviewer, report, verdict (approved or changes_requested), findings with IDs, base, coverage, independence and limitations. Use version 0 when there is no specification. Record finding history with `karsa finding update --file FINDING.json` including finding ID, disposition and evidence. Do not suppress disagreements.
- `karsa evidence attach --file REPORT.md` stores the observed checks. Never store credentials or private transcripts.

## Finish or recover

Commit only authorized task paths before final verification. Bind all final records to the full commit SHA. For plans use the reproducible snapshot ID with `karsa run complete --file STATE.json` after review and the goal gate. For writes, follow the [orc](../SKILL.md) merge approval checkpoint after successful review and the task goal gate. For branch-only delivery preserve the branch and stop. Otherwise follow these steps in order, stopping at each failure.

### Operator checkpoint before enqueue

- Present the task ID, reviewed SHA, specification version, target branch, evidence and risks. Ask for explicit merge approval. Run `karsa run wait --text "Awaiting operator merge approval"` and end the turn without enqueueing if the decision is pending.
- Only after the operator approves this merge, resume a waiting task with `karsa task resume`. Check the task ID, specification version and target against `karsa task show` and the approved SHA against the candidate in `STATE.json`. Record the decision with `karsa merge approve --file STATE.json --target BRANCH --confirm`. Use the actual branch name. Never infer confirmation from a review, specification, gate result or progress note.
- Reuse the recorded approval on retries with unchanged inputs. On withdrawal run `karsa merge revoke` and stop. This releases queued work and preserves the worktrees. For a changed task, specification version, reviewed commit or target, repeat the applicable checks and obtain fresh approval. An integration SHA alone does not change the approved task commit.

### Integrate an approved task

1. Run `karsa merge enqueue --file STATE.json` only with a matching operator merge approval. Run `karsa merge prepare` to build a detached integration candidate. The response identifies the integration SHA and directory in detail.
2. Verify the combined result there. Revalidate the mandatory workflow, iterate, repeat review on the exact integration SHA, submit the review, and run the gate on the updated state. Preserve the original budget. Verify the same approval still applies and the original checkout is exclusively available before promotion. Use `karsa merge promote --file INTEGRATED.json` then `karsa merge cleanup ID` from the original checkout. Never push.
3. For a moved base requeue and repeat integration. Preserve conflicted trees. Resolve on the task branch within authority and repeat checks. Do not bypass blocking reviews. Use `karsa task cancel` to stop before promotion. Never discard work.
4. After interruption verify the managed run with `karsa run resume ID` and inspect `karsa task show` and `git worktree list --porcelain`. For an allocated task reconcile the original path, branch and base before workspace-ready. Use `karsa task resume` for a paused run and `karsa merge recover` for uncertain promotion. Pause on ambiguous Git state. Confirm the resulting base SHA before reporting success.
