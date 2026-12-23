# Working with Karsa

- Start from the requested outcome, inspect project guidance, current work and callers, then choose the smallest relevant skill by description. Use native discovery or read its file in [the catalog](README.md). Load supporting material only when needed.
- Match effort to risk. A reversible edit may need one focused check. Shared contracts, data changes and releases deserve integration evidence, recovery planning and independent review where useful and authorized.
- When [orc](skills/orc/SKILL.md) is explicitly requested, bind each request to its full prescribed workflow and require every stage, verification, at least one iterate round, review and the executable stop gate. Use [iterate](skills/iterate/SKILL.md) for scoped repeated corrections without resetting the budget. The [playbooks](playbooks/README.md) are route examples, not independent commands. Other work can use individual skills directly.
- Preserve unrelated changes. Skill selection grants no additional permissions. Confirm authority for external writes, destructive actions and delegation. Keep evidence free of credentials and private histories.
- Report what ran, what happened and what remains unverified. Turn repeated, confirmed failures into a narrow executable check where practical.
- Treat each skill's red flags as reasons to investigate. Before finishing, compare the result with its verification checklist. Leave unsupported items open, explain material gaps and keep the source checkboxes unchanged.

When editing this toolkit, keep framework guidance in [adapters](adapters/README.md). Run `python3 checks/validate.py` and `python3 -m unittest discover -s tests -v`. Exercise changed behavior with [the evaluation guide](tests/README.md).
