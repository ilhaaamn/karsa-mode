# Native loop adapters

Karsa defines the engineering contract and verification procedure. The host agent
provides execution persistence, scheduling and permission controls. Check the host
version and supported features before relying on any command. None of these examples
implicitly starts recurring work or authorizes publishing.

```mermaid
flowchart TD
    A{"Execution needed?"} -->|One turn| B["Run the scoped task"]
    A -->|Persistent goal| C{"Known correction target only?"}
    C -->|Yes| D["iterate"]
    C -->|No| E["orc"]
    A -->|Recurring| F{"Schedule and scope approved?"}
    F -->|No| G["Leave unscheduled"]
    F -->|Yes| H["Check cadence, expiry and duplicate events"]
    H --> I["Observe within scope and act only as authorized"]
```

| Pattern | Use when | How to invoke |
| --- | --- | --- |
| Turn | One bounded change | Explicit orc skill or normal focused instruction; run project checks. |
| Goal | Several correction rounds are likely | Codex native `/goal` with `$orc` for a full workflow or `$iterate` for a known feedback target; Claude Code native `/goal` referring to the corresponding skill. |
| Timed | PR feedback, CI or a changing external state | Claude Code `/loop` where available; Codex scheduled task where available. Check read-only by default; deduplicate by issue, revision or run ID. |
| Proactive | An approved recurring stream of work | Native scheduled task (Claude Code `/schedule` where available, Codex scheduled tasks on supported surfaces). Limit permissions, workload, scope, expiry and notifications. |

In Codex refer to an installed skill using `$orc` or `$iterate`.
In Claude Code use `/orc` or `/iterate`.
Native goal and scheduling syntax depends on host; these are ordinary prompts
to adapt to the documented interface, not new Karsa commands.

Example goal: "Use orc to repair repeated import IDs. Maximum five
iteration rounds including the first recheck and two unchanged rounds. Run the named integration tests after
each correction. Stop only with actual results and independent review, or a blocker."

Example monitoring routine: "Every 30 minutes check PR 17 and the CI result for its
current head. Report only new actionable feedback or failure. Stop when merged,
closed, or after one day. No commits or comments unless separately authorized."

Example authorized work stream: "Every weekday check at most three new issues
labeled bug. Ignore already processed issue IDs. Use orc to select production incident
only when live impact exists; otherwise draft a reproducible bug-fix plan. No
deployments, issue closures, merges or messages without approval. Report blockers."

Official references: [Codex Goals](https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex),
[Codex scheduled tasks](https://learn.chatgpt.com/docs/automations),
[Claude Code](https://code.claude.com/docs/en/overview), and
[Addy's practical loop engineering](https://addyosmani.com/blog/practical-loop-engineering/).
