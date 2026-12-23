---
name: model-domain
description: >-
  Establish shared business vocabulary when code, stakeholders and documentation use the same term differently or disagree on valid states.
  Use concrete scenarios to identify entities, values, relationships, ownership, allowed transitions and invariants that must survive retries or concurrent changes.
  Produce a glossary and example-backed rules that can guide design and tests. Keep database tables and API shapes out of the business decision.
---

# Pin down what must stay true

Model business meaning independently of the storage layout. Leave schema design to architecture.

**Start with** real or anonymized cases, stakeholder language, existing rules and disputed terms.

## Procedure

1. Follow a typical case and a reversal. Collect the nouns and events people use, noting aliases and words that mean different things in different contexts.
2. Identify what has stable identity, what can be replaced by value, who owns each relationship and its cardinality. Describe legal state transitions and who may trigger them.
3. Express each invariant as a rule with a valid example and a near miss. Ask when the rule must hold, including during retries and concurrent edits.

## Decision points

- **Test identity over time.** Ask whether correcting an attribute creates a new thing or updates an existing one. Two records with equal values may still represent different business events.
- **Name context boundaries.** If support and billing use different definitions, record both meanings and the translation point. Avoid forcing agreement where each context has a valid distinction.
- **Locate enforcement.** For each rule identify who can change the relevant state, when consistency is required and what a rejected transition leaves untouched.

## Worked example

A shop calls both a request to buy and a settled payment an “order.” Walk through partial payment and refund. If a request can have several payments, name each payment separately and model its reversal. Test a proposed rule that total refunds cannot exceed captured funds with two simultaneous refund requests. Confirm the rule and timing with the business owner.

## Completion

**Finish with** a glossary, relationship and transition sketch, and example-backed rules. Replay both cases using only the agreed terms. Flag contradictions for the domain owner before treating them as policy.
