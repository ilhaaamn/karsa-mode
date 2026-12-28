# Codex model routing for orc

This is a host adapter, not a new skill or custom agent roster. The engineering
contract remains in [orc](../skills/orc/SKILL.md). Select only models exposed by
the current Codex client and account; these model IDs are current examples,
not entitlements or permanent defaults.

| Delegation outcome | Prefer when available | Typical reasoning |
| --- | --- | --- |
| Narrow exploration, fact gathering, log/file mapping | `gpt-6-luna` | low or medium |
| Routine implementation, orchestration, ordinary review and debugging | `gpt-6.2-sol` | medium |
| Visual or browser UI exploration and reproduction | `gpt-6.1-terra` | medium |
| Complex architecture, high-risk correctness/security or financial-data review, stubborn cross-service defects | `gpt-6.3-astra` | high |

Use explicit supported model and reasoning-effort parameters when spawning a
delegate. If the interface accepts natural-language delegation only, name the
model and effort in the request. Explicit operator selections take priority;
a configured custom-agent file may override spawn settings, so inspect the
actual assignment if the host reports it. Do not claim a requested model ran
when the tool didn't confirm it.

The foreground agent normally stays on the model selected by the operator.
Recommend Sol for everyday workflows and Astra for especially difficult ones;
the operator chooses in the model picker or CLI. Don't attempt to switch a
running root session automatically. If Luna is unavailable, choose the
authorized existing/balanced model for non-critical read-only work; if the
visual model is unavailable, require a permitted vision-capable model and
working UI tools. For advanced outcomes, use the strongest authorized capable
model or stop on insufficient evidence. No silent provider changes, spend
increases or downgrade of required independent review.

A task that needs no delegation should stay in the foreground; spawning another
agent only to run a model adds context, cost and coordination. Keep concurrency
proportional to the number of genuinely independent workstreams. An exhausted
usage window is a blocker, not permission to evade limits.

Optional user-level configuration, not installed or modified by Karsa:

```toml
# ~/.codex/config.toml
model = "gpt-6.2-sol"
model_reasoning_effort = "medium"

[agents]
default_subagent_model = "gpt-6.2-sol"
default_subagent_reasoning_effort = "medium"
```

Set this only by operator choice. For a single independent review, ask Codex to
spawn a reviewer with `gpt-6.3-astra` and high reasoning when the risk warrants
it. For cloud tasks, do not assume local config files have synchronized; use
the current host's supported model selection.

Official reference: [Codex subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents)
and [model selection](https://developers.openai.com/api/docs/guides/model-selection).
