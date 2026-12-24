# Factory protocol for explicit orc runs

Use only from the operator's explicit orc request. No other skill starts a run. Keep task context private and scoped to the worker. A missing dependency, failed registration or denied workspace is a blocker. Never print the context token in progress or copy it into evidence. Use a private temporary file for the registration response. Retain it for recovery.

From the original checkout, use a fresh private path for RUN. Add `--plan` for read-only work. Substitute the actual agent and a sanitized title.

### Windows PowerShell 5.1 and PowerShell 7

Use the Windows launcher, including in IntelliJ Copilot. Never pass the Unix launcher to PowerShell. For Python helper scripts such as the goal gate, use `& "$HOME\.karsa\venv\Scripts\python.exe"` followed by the script path and arguments. For a custom installation adjust the prefix. Keep the same shell context for subsequent commands.

```powershell
$cli = Join-Path $HOME '.karsa\bin\karsa.cmd'
if (!(Test-Path -LiteralPath $cli)) { throw 'Windows Factory launcher missing' }
$runFile = [IO.Path]::GetTempFileName()
$previousEntry = $env:KARSA_ENTRY
try {
    $env:KARSA_ENTRY = 'orc'
    $response = & $cli run start --agent copilot --title $title
    if ($LASTEXITCODE) { throw 'Factory registration failed' }
    [IO.File]::WriteAllText($runFile, ($response -join "`n"))
    $task = $response | ConvertFrom-Json
    $env:KARSA_TASK = $task.id
    $env:KARSA_CONTEXT = $task.context
} finally {
    $env:KARSA_ENTRY = $previousEntry
}
```

For an authorized write only, first perform the checkout checks below. Stop on any error.

```powershell
git worktree add -b $task.branch $task.worktree $task.base_commit
if ($LASTEXITCODE) { throw 'Worktree creation failed' }
& $cli run workspace-ready
if ($LASTEXITCODE) { throw 'Workspace registration failed' }
Set-Location -LiteralPath $task.worktree -ErrorAction Stop
```

Use `& $cli` in place of `karsa` for subsequent commands. Continue with **Record actual progress**.

### Unix shells

```sh
umask 077
RUN=$(mktemp)
KARSA_ENTRY=orc karsa run start --agent codex --title "$TITLE" > "$RUN"
PY=${KARSA_PYTHON:-"$HOME/.karsa/venv/bin/python"}
if [ ! -x "$PY" ]; then PY=$(command -v python3 || command -v python); fi
field() { "$PY" -c 'import json,sys;print(json.load(open(sys.argv[1]))[sys.argv[2]])' "$RUN" "$1"; }
export KARSA_TASK=$(field id)
export KARSA_CONTEXT=$(field context)
```

For an authorized write, first inspect status, staged and unstaged changes, untracked dependencies and active operations as in git-workflow. Stop for missing inputs. Use Git directly from the captured checkout. Stop on any error.

```sh
git worktree add -b "$(field branch)" "$(field worktree)" "$(field base_commit)"
karsa run workspace-ready
cd "$(field worktree)"
```

Keep all task edits there. For parallel writers allocate distinct native child branches and worktrees off the parent task commit, record each path and SHA as evidence, and integrate into the task branch before parent verification. Serialize overlapping edits. Never change the operator checkout to resolve conflicts.

## Record actual progress

Run `karsa stage start --skill NAME` and `karsa stage complete --skill NAME` around every stage. Use `karsa run progress --text SUMMARY`, `run heartbeat`, `run wait`, `run interrupt` or `run block` as appropriate. Report only sanitized content. Save every version and every review, including failed rounds, before moving on.

- Use the complete [Specify template](../../specify/references/spec.md) for Factory specifications. Fill every section. Give each case a starting state, action, observable result, unchanged state and concrete check. Cover normal, boundary and interrupted or rejected behavior. Keep constraints, unresolved decisions and recommendations separate. Include all details presented to the operator. Submit the exact document with `karsa spec submit --file SPEC.md`. Never substitute a summary. The command returns a version. Only after actual confirmation record `karsa spec approve --version N --text CONFIRMATION`. A new version needs its own approval.
- `karsa decision record --file ADR.md` includes decision ID, rationale, rejected alternatives and any superseded ID.
- `karsa review submit --version N --candidate SHA --file REVIEW.json` takes reviewer, report, verdict (approved or changes_requested), findings with IDs, base, coverage, independence and limitations. Use version 0 when there is no specification. Record finding history with `karsa finding update --file FINDING.json` including finding ID, disposition and evidence. Do not suppress disagreements.
- `karsa evidence attach --file REPORT.md` stores the observed checks. Never store credentials or private transcripts.

## Finish or recover

Commit only authorized task paths before final verification. Bind all final records to the full commit SHA. For plans use the reproducible snapshot ID with `karsa run complete --file STATE.json` after review and the goal gate. For writes run these in order, stopping at each failure.

1. Run `karsa merge enqueue --file STATE.json` after successful task review and goal gate. Run `karsa merge prepare` to build a detached integration candidate. The response identifies the integration SHA and directory in detail.
2. Verify the combined result there. Revalidate the mandatory workflow, iterate, repeat review on the exact integration SHA, submit the review, and run the gate on the updated state. Preserve the original budget. Only promote while the original checkout is exclusively available. Use `karsa merge promote --file INTEGRATED.json` then `karsa merge cleanup`. Never push.
3. For a moved base requeue and repeat integration. Preserve conflicted trees. Resolve on the task branch within authority and repeat checks. Do not bypass blocking reviews. Use `karsa task cancel` to stop before promotion. Never discard work.
4. After interruption restore the private RUN context and inspect `karsa task show` and `git worktree list --porcelain`. For an allocated task reconcile the original path, branch and base before workspace-ready. Use `karsa task resume` for a paused run and `karsa merge recover` for uncertain promotion. Pause on ambiguous Git state. Confirm the resulting base SHA before reporting success.
