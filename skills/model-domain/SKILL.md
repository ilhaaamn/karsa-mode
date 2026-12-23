---
name: model-domain
description: Align conflicting business terminology and define entities, relationships and invariants before encoding domain rules.
---

# Pin down what must stay true

Model business meaning independently of the storage layout. Leave schema design to architecture.

**Start with** real or anonymized cases, stakeholder language, existing rules and disputed terms.

1. Follow a typical case and a reversal. Collect the nouns and events people use, noting aliases and words that mean different things in different contexts.
2. Identify what has stable identity, what can be replaced by value, who owns each relationship and its cardinality. Describe legal state transitions and who may trigger them.
3. Express each invariant as a rule with a valid example and a near miss. Ask when the rule must hold, including during retries and concurrent edits.

**Finish with** a glossary, relationship and transition sketch, and example-backed rules. Replay both cases using only the agreed terms. Flag contradictions for the domain owner before treating them as policy.
