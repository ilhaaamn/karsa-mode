# Karsa

**Intent to verified software**

Karsa is a collection of 45 portable skills (31 engineering, 12 Playground, and two workflow skills) for coding agents. Pick a skill for the decision in front of you. Carry its result into the next step only when the work calls for it.

> “Our cache passes the smoke test. Will a saved item survive a restart?”

Start with [verify](skills/verify/SKILL.md). Save a known item, restart the process and read it back. If the item disappears, take that failing example to [debug](skills/debug/SKILL.md). If nobody agreed how long the item should live, use [clarify](skills/clarify/SKILL.md) before changing storage. Each produces a different result you can act on.

## Install

Use a local checkout of Karsa. Each folder under `skills/` follows the [Agent Skills specification](https://agentskills.io/specification). The skills are Markdown. Using them requires no toolkit runtime or initialization step.

Use the optional Python 3.10+ installer from the **Karsa checkout**. Installation copies files only. Blueprint uses an optional local Node toolchain for generation.

```sh
# Preview a subset and its explicit command dependencies.
python3 checks/install.py --project /absolute/path/to/project --agent codex --dry-run receipts arena

# Install that subset, including verify, prototype and challenge.
python3 checks/install.py --project /absolute/path/to/project --agent codex receipts arena

# Omit skill names to install all 45. Use --agent claude for Claude Code.
python3 checks/install.py --project /absolute/path/to/project --agent claude
```

For a user-wide install, pass `--project "$HOME"`. Skill-specific templates travel in each skill’s `references/` folder. The [goal contract](skills/orc/references/goal.md) lives with orc. Shared files sit beside `skills/` under the same agent directory. A subset includes `adapters/README.md` for verify or pipeline, `templates/pr.md` for review or git-workflow, and the index and all six files in `playbooks/` for orc. Keep these relative paths intact when copying manually. Leave shared files in place while other installed skills use them.

The installer checks selected skills, dependencies, shared resources and optional Factory files before writing. In a terminal it lists conflicting files and prompts once. Type `o` or `overwrite` to replace all listed files. Press Enter or type `m` to stop without copying anything, resolve conflicts manually and rerun. Back up local edits you want to keep before approving replacement. Identical files and extra local files stay untouched. Dry runs and noninteractive installs report conflicts and stop. Symlinks and incompatible file or directory types require manual resolution. An IO error during copying may leave an explicit partial installation; inspect it before retrying. Never run simultaneous installs into the same project.

It targets [Codex](https://developers.openai.com/codex/skills/) at `.agents/skills/` or [Claude Code](https://code.claude.com/docs/en/skills) at `.claude/skills/`, configuring Playground and both workflow skills as explicitly invoked on those agents without changing portable source. Other agents may use native manual invocation or ordinary text instructions. Direct copies of the portable source do not set agent-specific discovery controls.

Check the agent's skill list and the selected source path; project-level checks cannot detect conflicts with bundled or global skills. Reload discovery if needed. To uninstall, review and remove only the folders you installed. The installer preserves existing project instructions and copies the MIT license into each installed skill.


## Choose a skill

Use the native picker, mention a skill by name or ask in ordinary language. For example, try “Use Karsa's test-drive to reject an empty upload and prove valid uploads still work.” In Claude Code a discovered skill may also be invoked as `/test-drive`. Check your agent's syntax before using command shortcuts.

| Group | Skills |
| --- | --- |
| Understand | [explore](skills/explore/SKILL.md) · [blueprint](skills/blueprint/SKILL.md) · [clarify](skills/clarify/SKILL.md) · [research](skills/research/SKILL.md) · [prototype](skills/prototype/SKILL.md) |
| Shape | [navigate](skills/navigate/SKILL.md) · [specify](skills/specify/SKILL.md) · [model-domain](skills/model-domain/SKILL.md) · [architect](skills/architect/SKILL.md) · [decompose](skills/decompose/SKILL.md) · [challenge](skills/challenge/SKILL.md) |
| Build | [implement](skills/implement/SKILL.md) · [test-drive](skills/test-drive/SKILL.md) · [debug](skills/debug/SKILL.md) · [refactor](skills/refactor/SKILL.md) · [parallelize](skills/parallelize/SKILL.md) |
| Prove | [verify](skills/verify/SKILL.md) · [review](skills/review/SKILL.md) · [secure](skills/secure/SKILL.md) · [benchmark](skills/benchmark/SKILL.md) · [observe](skills/observe/SKILL.md) · [enforce](skills/enforce/SKILL.md) |
| Ship | [git-workflow](skills/git-workflow/SKILL.md) · [pipeline](skills/pipeline/SKILL.md) · [migrate](skills/migrate/SKILL.md) · [release](skills/release/SKILL.md) · [triage](skills/triage/SKILL.md) |
| Evolve | [document](skills/document/SKILL.md) · [handoff](skills/handoff/SKILL.md) · [recall](skills/recall/SKILL.md) · [evolve](skills/evolve/SKILL.md) |
| Workflows | [orc](skills/orc/SKILL.md) · [iterate](skills/iterate/SKILL.md) |
| Playground | [bro](skills/bro/SKILL.md) · [arena](skills/arena/SKILL.md) · [roast](skills/roast/SKILL.md) · [skeptic](skills/skeptic/SKILL.md) · [detective](skills/detective/SKILL.md) · [time-machine](skills/time-machine/SKILL.md) · [speedrun](skills/speedrun/SKILL.md) · [boss-fight](skills/boss-fight/SKILL.md) · [rubber-duck](skills/rubber-duck/SKILL.md) · [receipts](skills/receipts/SKILL.md) · [ketchup](skills/ketchup/SKILL.md) · [santai](skills/santai/SKILL.md) |

The [routing exercises](tests/routing.md) give an example request and a close alternative for every skill. Playground changes the tone or focus of an existing skill. All 12 are deliberately opt-in entry points, not additional automatic workflows. Ask for one by name, for example “Use receipts on the claim that exports are twice as fast.”

## Optional Blueprint diagrams

Ask `/blueprint` for an interactive map of a request or event. Install only this skill with `python3 checks/install.py --project /absolute/path/to/project --agent codex blueprint`. Enter the installed `.agents/skills/blueprint` directory (or `.claude/skills/blueprint` for Claude Code). With Node 24, run `npm ci` there once and `npm run blueprint -- demo`. Open `example/dist/diagram.html` offline. Readers need only a browser. See the [authoring guide](skills/blueprint/README.md) for your own diagrams. Other skills and Factory require no Blueprint setup.

## Orchestrate a goal

Use two distinct optional skills, not six competing workflow commands:

- **orc** (orchestrate): run the full workflow for each requested outcome with a
  goal contract, route-specific tasks, common verification and review gates, and
  final disposition.
- **iterate**: execute a measured, bounded correction loop against an already
  established target. It does not select an end-to-end workflow or decide
  overall release readiness.

```mermaid
flowchart TD
    A{"Explicit workflow request?"}
    A -->|orc| B["Contract and baseline per objective"]
    B --> C["All stages in the matching playbook"] --> D["Verify"]
    D --> E["Iterate even on green"]
    E -->|Verified| F["Review"] --> G{"Goal gate"}
    E -->|Unresolved| G
    G -->|Continue| H["Resume missing work or correct and recheck"] --> D
    G -->|Complete or stopped| S["Report evidence and verdict"]
    A -->|iterate| I["Known target, control and budget"]
    I --> J["Correct and verify"] --> K{"Loop gate"}
    K -->|Continue| J
    K -->|Met or stopped| S
    A -->|Neither| L["Use the relevant individual skill"]
```

For a complete objective, invoke `$orc` in Codex or `/orc` in Claude Code.
The agent chooses among bug fix, new feature, complex initiative, production
incident, critical migration or continuous improvement. For example:
`$orc Fix duplicate receipt imports, keeping the existing API compatible.`

For a focused correction loop, invoke `$iterate` or `/iterate` with the known
target and check. For example: `$iterate Reduce p95 to under 200ms at the same
workload, within five attempts.`

**orc's mandatory common gates:** contract → baseline → all prescribed stages →
verify → iterate → review → goal gate. Even a green first pass requires a fresh
check in iterate. Corrections share the same budget. Independent review is required for substantial
or high-risk work; a labeled self-review suffices for small low-risk work.
All successful execution requires actual route evidence, verified criteria
and review. No goal grants permission to push, deploy or schedule.

For longer execution, use the host's native goal referencing orc or iterate,
as appropriate. See [native loop adapters](skills/orc/references/automation.md).
The orc [goal-state gate](skills/orc/scripts/goal_gate.py) and iterate
[loop gate](skills/iterate/scripts/loop_gate.py) check recorded state and bounds,
not the truth of the evidence. Native permissions, project tests and CI remain
the actual controls; no custom scheduler or mandatory mode is installed.

## Follow a skill

Each skill includes a Mermaid diagram above its procedure. Follow the arrows for the sequence and read the numbered instructions for evidence and exceptions. An explicit orc request requires every prescribed stage. Each numbered step describes an action and what to look for before moving on. A **red flag** pairs a warning sign with a response. When one appears, address it before relying on the affected result.

For example, [migrate](skills/migrate/SKILL.md) separates a safe rehearsal from live work. A matching row count can hide one missing record and one duplicate. Compare the identities, explain the discrepancy and keep reads on the known-good version until reconciliation succeeds.

Use the final **verification checklist** to audit the work. For each applicable item, identify the observation that supports it. Leave missing evidence open and explain its effect on the conclusion. A planning request can finish with execution checks still pending. Keep the source boxes unchecked and the response proportionate to the task.

## Compose by risk

- For a small change, use the nearest skill and run a check that would catch a mistake.
- For a new feature, confirm intent with the operator, then present the [spec](skills/specify/references/spec.md) for separate approval before implementation and verification. Request an independent review when a missed failure would be costly.
- For a migration, add compatibility and recovery rehearsals. A passing unit test alone cannot establish that old clients still work.

For reusable project checks, keep a repository-local verification note based on the [verification template](skills/verify/references/verification.md).

The [six required playbooks](playbooks/README.md) define which route orc can select and how the common gates apply. [Adapters](adapters/README.md) supply optional project-specific commands. [AGENTS.md](AGENTS.md) is short guidance for this checkout. Copy only the parts that fit your project.

## Contribute

Edit the source directories directly. Give a new skill a distinct decision or deliverable, a specific trigger and an example where its closest neighbor would be the wrong choice. Follow the [clarify source](skills/clarify/SKILL.md) for the two-field YAML layout. Use a folded description (`>-` with two-space indentation) so the picker quickly distinguishes the skill's trigger and deliverable from its closest neighbor. Move procedural detail into the body.

1. State the inputs under **Start with**. Write the **Procedure** as consecutive numbered steps or numbered step headings. Put decisions where they change the next step.
2. Write **Red flags** as bullets with a bold, recognizable symptom followed by the corrective action. Include a **Worked example** that exposes an easy mistake.
3. State the deliverable under **Finish with**. End with a **Verification checklist** of unchecked, observable conditions specific to that skill. Give each warning and check its own source line.
4. Update this catalog, the [evaluation cases](tests/routing.md), affected playbooks and [catalog tests](tests/test_validate.py) together.

Run from the repository root with Python 3.10 or newer and its standard library.

```sh
python3 checks/validate.py
python3 -m unittest discover -s tests -v
```

See [evaluation instructions](tests/README.md) for behavioral trials and the limits of static checks. Keep archives, credentials and personal histories out of contributions.

## Influences and license

Karsa draws on [Addy Osmani's engineering discipline](https://github.com/addyosmani/agent-skills), [Matt Pocock's approach to software design workflows](https://github.com/mattpocock/skills/tree/main/skills) and [Lauren Tan's (Poteto) emphasis on verification](https://github.com/cursor/plugins/tree/main/pstack). The skill text, workflows and checks are original to Karsa. No third-party skill definitions or bundled code are included.

Released under the [MIT License](LICENSE).

## Optional local Factory

Factory adds a per-user Kanban board, execution history and a local integration queue to explicit orc runs. Existing skill-only installs do not need it. Build with Node 22.12+ and use Python 3.10+ with Git.

### Windows (PowerShell)

Windows PowerShell 5.1 and PowerShell 7 support the installer. From the repository root, check that Python 3.10+ (`python`, `py -3` or `python3`), `npm.cmd` and `git` are available. Run the following in your current PowerShell session.

```powershell
.\checks\install-factory.ps1
Get-Command karsa
karsa doctor
karsa dashboard
```

The script builds the dashboard, creates or reuses `$HOME\.karsa\venv`, installs the runtime and Codex orc skills, and checks the launcher before appending `$HOME\.karsa\bin` to your session and user PATH. The launcher uses the virtual environment directly. You can rerun the script if only the venv exists. Review any file conflicts at the installer prompt.

Restart other terminals and agent hosts to pick up the change. If they still inherit an old PATH, sign out and back in. Use `Get-Command karsa -All` to check for another launcher. To bypass PATH, run `& "$HOME\.karsa\bin\karsa.cmd" doctor`.

For GitHub Copilot in IntelliJ, restart IntelliJ and its parent launcher after installation. In the PowerShell session used by Copilot, check which launcher resolves. If the session inherited an old PATH, use the Windows launcher directly or put its directory first for this session.

```powershell
Get-Command karsa -All
& "$HOME\.karsa\bin\karsa.cmd" doctor
$env:Path = "$HOME\.karsa\bin;$env:Path"
karsa doctor
```

The Windows launcher calls the venv's `python.exe` directly. The extensionless `~/.local/bin/karsa` is for Unix shells.

### macOS and Linux

```sh
(cd factory/dashboard && npm ci && npm run build)
PY=$(command -v python3 || command -v python)
"$PY" -m venv "$HOME/.karsa/venv"
"$HOME/.karsa/venv/bin/python" -m pip install -r factory/requirements.txt
"$HOME/.karsa/venv/bin/python" checks/install.py --project "$HOME" --agent codex --factory orc
export PATH="$HOME/.local/bin:$PATH"
export KARSA_PYTHON="$HOME/.karsa/venv/bin/python"
karsa doctor
karsa dashboard
```

Open [the local board](http://127.0.0.1:8765). Make the environment available to your agent and reload skill discovery. The same overwrite prompt covers Factory runtime files and the launcher. Use a clean project prefix to evaluate alongside an older installation. The CLI runs independently of the server. Its JSON records live in SQLite under `~/.karsa` or a private `KARSA_HOME`. Use one shared home for all cooperating agents. Back up the database with SQLite's backup command. Keep pending worktrees and private run contexts until recovery is complete.

Factory requires separate operator approval before a merge enters the queue. After review and the goal gate, ask about the specific task, commit and target branch. Only after confirmation record it with `karsa merge approve --file STATE.json --target BRANCH --confirm`. Factory checks the task, specification version, reviewed SHA and branch again during preparation and promotion. Use `karsa merge revoke` to withdraw approval. Existing queued work without an approval also needs this checkpoint before continuing.

See the [orc protocol](skills/orc/references/factory.md) for native Git commands, stage and review reporting, cancellation and promotion. `karsa task list`, `karsa task show ID` and `karsa merge queue` are read-only inspection commands. For reliable retries submit a JSON file with `karsa event submit --file PATH`. Reuse its event ID on lost replies. Allocate the next sequence after the highest sequence in task history.

```json
{"schema_version":1,"task_id":"KSF-example","run_id":"example","sequence":12,"event_id":"example-12","type":"review.completed","skill":"review","candidate":"full-sha","spec_version":1,"payload":{"reviewer":"QA","report":"Checked retry","verdict":"approved","findings":[]}}
```

The CLI trusts the local account and agent instructions. Entry and context variables prevent accidental activation, but cannot authenticate the original chat command or operator identity. The loopback dashboard exposes the recorded content to local clients. Use only on a trusted machine. No background worker is installed. Active orc runs drive the queue. Coordinate external Git users during promotion. Git locks alone cannot exclude every checkout change between inspection and fast-forward.

### Resume a Factory run across shells

On explicit orc invocations the [Factory protocol](skills/orc/references/factory.md) uses `karsa run start --managed` with the existing `KARSA_ENTRY=orc` registration guard. The CLI stores the binding in SQLite and returns task metadata without a token. No registration file, persistent shell, or manual credential export is needed. Keep the same Factory home across sessions.

From the original checkout on its registered branch, the task worktree, or the verified integration checkout:

```text
karsa run current
karsa run resume KSF-0123456789ab
karsa stage start KSF-0123456789ab --skill clarify
```

Use the actual ID from registration or `karsa task list`. With one eligible run the ID is optional on stage commands. When several runs share a checkout, pass the ID on each command. Plan-only runs use the original checkout. `run resume ID` validates and returns the binding without changing status or setting a shared default. Use `task resume ID` separately to continue paused work. After promotion use `merge cleanup ID` from the original checkout.

Managed mode trusts the local OS account. Git directory identity, branch and worktree checks help prevent accidental cross-task writes. They cannot isolate hostile processes running as the same user. A different clone or a replaced Git directory requires a new binding. Existing runs and clients using `run start` without `--managed` keep their token protocol. Invalid or incomplete legacy credentials block automatic resolution. Deleting an archived task removes its managed binding.

### Manage closed Factory tasks

Use a task ID from `karsa task list`. These commands run as the local user without a run token. Only **Done** and **Cancelled** tasks can be archived. Finish or cancel active work through its original run first.

```text
karsa task archive KSF-0123456789ab
karsa task list --archived
karsa task list --all
karsa task restore KSF-0123456789ab
```

Archive hides a task from normal lists, dashboard pages and totals. Restore brings it back with the same status, events and ID. You can still inspect an archived task with `karsa task show ID`. The first connection adds an archive table to existing journals without changing task rows.

To permanently delete an **archived** task, run `karsa task delete ID --confirm`. This removes the journal entry, events, run context and Markdown identical to the current generated output. It reports edited, unknown and linked items left in place. Git branches, worktrees, project files and backups remain. Finish any desired merge cleanup before deleting the record. If a file operation fails, the task remains archived. Close busy files and retry deletion, or regenerate missing exports with `karsa task export ID` after protecting local edits. If a reply was lost, check `karsa task list --all` before retrying.

For dashboard actions, open the private management link printed by `karsa dashboard`. Keep it private. It grants management access for that server session. A fresh tab at the ordinary URL is read-only. Open a closed task to archive it. Under **Archived**, open a task to restore it or type its full ID to confirm deletion. Restarting the server invalidates old links.

### Task Markdown

Factory automatically refreshes a private folder under `~/.karsa/tasks/<task-id>/` (or `$KARSA_HOME/tasks/<task-id>/`) when the CLI records a task change. Open `TASK.md` for status, repository and links to `SPEC.md`, `DECISIONS.md`, `REVIEWS.md`, `EVIDENCE.md` and `TIMELINE.md`. Individual revisions and reviews live in `specs/v1.md`, `reviews/R-001.md` and subsequent numbered files. These records survive Git worktree cleanup.

SQLite remains authoritative. Keep personal notes in separate files. Generated pages are replaced on refresh. The exporter refuses to overwrite unmarked files or follow symlinks. If Markdown output fails, the CLI warns on stderr and preserves the database result. Resolve the file issue and rebuild from SQLite without replaying the original action.

```sh
karsa task export KSF-example
karsa task export --all
```

Use the second command after upgrading to backfill existing tasks. Both commands print the paths to the generated task summaries as JSON. The exports contain submitted reports, so keep the directory private.

### Reading the Factory board

Board and Overview start in **Parent** view. Planning combines Planning and Planned. In Progress combines Implementation, Review and Integration. Backlog and Done keep their own columns. Each card shows its detailed lane. Choose **Detailed** for all seven columns. Both pages share the choice and remember it in this browser when storage is available.

Overview shows **Inbox** above the board when matching tasks need attention. Select a row to open task details. The same task stays in its board column.

Backlog holds allocated tasks. Planning includes work on a specification. Submitting it moves the card to Planned, where Ready requires approval of that revision. A new revision clears the previous approval badge. Starting implementation or verification can also go directly to Implementation. Review, Integration and Done follow the recorded stages and queue state.

Waiting, blocked and interrupted work stays in its last known column. Open Inbox to see the reason or pending approval and select the card for details. The count follows your filters. Cancelled tasks have a separate view. Archived tasks stay in Archived. These views use existing journal entries and do not authorize execution. When a running task has no recognizable stage or specification, the board falls back to Planning.

### Recording a specification

For Factory tasks, complete the [Specify template](skills/specify/references/spec.md) and pass the entire document to `karsa spec submit --file SPEC.md`. Include the original title, outcome, scope, complete acceptance table, constraints, open decisions, recommendations and revision-specific operator approval section. Use explicit “None” entries where applicable. Keep the source file separate from generated files. Both CLI and event ingestion check the structure before saving a version. The checks cannot establish that a requirement is correct or that the operator approved it.

The current and numbered pages retain the submitted Markdown. Factory appends the recorded approval status separately so the submitted text remains intact. Older summaries remain readable. A labeled historical reconstruction, where available, accompanies the original summary and grants no new approval.

### Optional GitHub access

The [GitHub adapter](adapters/github.md) selects a tool per operation. By default the agent uses native support when available. Otherwise it checks GitHub CLI authentication. Set `KARSA_GITHUB_PROVIDER` in the agent session to `auto` (default), `native`, `gh` or `disabled`. Set `GH_HOST` for an enterprise host. Restart an IDE if its PATH is stale.

Factory installation and `karsa doctor` report optional CLI readiness. The check runs `gh auth status` with a five-second timeout in auto and gh modes. A missing CLI never blocks installation. Skip setup if you only use local or native tools. Otherwise install [GitHub CLI](https://cli.github.com/), run `gh auth login` for your host and repeat the check.

Agents pass the current operation's capability to `karsa github resolve native` or `karsa github resolve missing`. A denied request or ambiguous write uses `denied` or `uncertain` and returns a blocked decision. The command reports JSON and performs no GitHub operation beyond the authentication check. Only statuses `native` and `gh` select tools. Skills without Factory follow the same rules directly.
