# Karsa

**Intent to verified software**

Karsa is a collection of 42 portable skills for coding agents. Pick a skill for the decision in front of you. Carry its result into the next step only when the work calls for it.

> “Our cache passes the smoke test. Will a saved item survive a restart?”

Start with [verify](skills/verify/SKILL.md). Save a known item, restart the process and read it back. If the item disappears, take that failing example to [debug](skills/debug/SKILL.md). If nobody agreed how long the item should live, use [clarify](skills/clarify/SKILL.md) before changing storage. Each produces a different result you can act on.

## Install

Use a local checkout of Karsa. Each folder under `skills/` follows the [Agent Skills specification](https://agentskills.io/specification). The skills are Markdown. Using them requires no toolkit runtime or initialization step.

1. Choose the target project's native skill directory. [Codex](https://developers.openai.com/codex/skills/) reads `.agents/skills/`. [Claude Code](https://code.claude.com/docs/en/skills) reads `.claude/skills/`. For other agents, use their documented discovery location or open an individual file as instructions.
2. Copy the desired directories as siblings. Any engineering skill can stand alone. For Playground, include the engineering skills linked from its file. Review naming conflicts first. For example, a project `verify` can take precedence over Claude Code's bundled command.
3. Check your agent's skill list and inspect the source path for the selected name. If necessary, reload discovery or start a fresh session. Ask it to use the chosen skill on a concrete example.

For a new project, run this POSIX shell example from the **Karsa checkout** after setting the absolute target path. It installs all 42 and skips existing names. For a subset, replace `skills/*` with a list such as `skills/verify skills/receipts`.

```sh
target=/absolute/path/to/your/project
dest="$target/.agents/skills"  # For Claude Code use "$target/.claude/skills"
(
  set -eu
  test -d "$target"
  mkdir -p "$dest"
  for source in skills/*; do
    name=${source##*/}
    if test -e "$dest/$name" || test -L "$dest/$name"; then
      echo "Skipped existing $name"
      continue
    fi
    mkdir "$dest/$name"
    cp -R "$source/." "$dest/$name/"
  done
)
```

Keep the [MIT notice](LICENSE) with redistributed copies. For updates, compare your installed folders with the new checkout and merge intentional differences. To uninstall, remove only the folders you installed. The example leaves your project's agent instructions alone.

## Choose a skill

Use the native picker, mention a skill by name or ask in ordinary language. For example, try “Use Karsa's test-drive to reject an empty upload and prove valid uploads still work.” In Claude Code a discovered skill may also be invoked as `/test-drive`. Check your agent's syntax before using command shortcuts.

| Group | Skills |
| --- | --- |
| Understand | [explore](skills/explore/SKILL.md) · [clarify](skills/clarify/SKILL.md) · [research](skills/research/SKILL.md) · [prototype](skills/prototype/SKILL.md) |
| Shape | [navigate](skills/navigate/SKILL.md) · [specify](skills/specify/SKILL.md) · [model-domain](skills/model-domain/SKILL.md) · [architect](skills/architect/SKILL.md) · [decompose](skills/decompose/SKILL.md) · [challenge](skills/challenge/SKILL.md) |
| Build | [implement](skills/implement/SKILL.md) · [test-drive](skills/test-drive/SKILL.md) · [debug](skills/debug/SKILL.md) · [refactor](skills/refactor/SKILL.md) · [parallelize](skills/parallelize/SKILL.md) |
| Prove | [verify](skills/verify/SKILL.md) · [review](skills/review/SKILL.md) · [secure](skills/secure/SKILL.md) · [benchmark](skills/benchmark/SKILL.md) · [observe](skills/observe/SKILL.md) · [enforce](skills/enforce/SKILL.md) |
| Ship | [git-workflow](skills/git-workflow/SKILL.md) · [pipeline](skills/pipeline/SKILL.md) · [migrate](skills/migrate/SKILL.md) · [release](skills/release/SKILL.md) · [triage](skills/triage/SKILL.md) |
| Evolve | [document](skills/document/SKILL.md) · [handoff](skills/handoff/SKILL.md) · [recall](skills/recall/SKILL.md) · [evolve](skills/evolve/SKILL.md) |
| Playground | [bro](skills/bro/SKILL.md) · [arena](skills/arena/SKILL.md) · [roast](skills/roast/SKILL.md) · [skeptic](skills/skeptic/SKILL.md) · [detective](skills/detective/SKILL.md) · [time-machine](skills/time-machine/SKILL.md) · [speedrun](skills/speedrun/SKILL.md) · [boss-fight](skills/boss-fight/SKILL.md) · [rubber-duck](skills/rubber-duck/SKILL.md) · [receipts](skills/receipts/SKILL.md) · [ketchup](skills/ketchup/SKILL.md) · [santai](skills/santai/SKILL.md) |

The [routing exercises](tests/routing.md) give an example request and a close alternative for every skill. Playground changes the tone or focus of an existing skill. Ask for it by name, for example “Use receipts on the claim that exports are twice as fast.”

## Follow a skill

Read the inputs and choose the steps relevant to the requested outcome. Each numbered step describes an action and what to look for before moving on. A **red flag** pairs a warning sign with a response. When one appears, address it before relying on the affected result.

For example, [migrate](skills/migrate/SKILL.md) separates a safe rehearsal from live work. A matching row count can hide one missing record and one duplicate. Compare the identities, explain the discrepancy and keep reads on the known-good version until reconciliation succeeds.

Use the final **verification checklist** to audit the work. For each applicable item, identify the observation that supports it. Leave missing evidence open and explain its effect on the conclusion. A planning request can finish with execution checks still pending. Keep the source boxes unchecked and the response proportionate to the task.

## Compose by risk

- For a small change, use the nearest skill and run a check that would catch a mistake.
- For a new feature, pass a concrete example from clarification into a [spec](templates/spec.md), implement it and verify the observable result. Request an independent review when a missed failure would be costly.
- For a migration, add compatibility and recovery rehearsals. A passing unit test alone cannot establish that old clients still work.

The [six playbooks](playbooks/README.md) show what to carry between steps and when to stop. [Adapters](adapters/README.md) supply optional project-specific commands. [AGENTS.md](AGENTS.md) is short guidance for this checkout. Copy only the parts that fit your project.

## Contribute

Edit the source directories directly. Give a new skill a distinct decision or deliverable, a specific trigger and an example where its closest neighbor would be the wrong choice. Follow the [clarify source](skills/clarify/SKILL.md) for the two-field YAML layout. Use a folded description (`>-` with two-space indentation) so the picker explains when to use the skill, what it does and what it returns.

1. State the inputs under **Start with**. Write the **Procedure** as consecutive numbered steps, one Markdown source line per item. Put decisions where they change the next step.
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
