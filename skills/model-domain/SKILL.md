---
name: model-domain
description: >-
  Establish shared business vocabulary when code, stakeholders and documentation use the same term differently or disagree on valid states.
  Trace a normal event, reversal and near miss. Distinguish enduring identities from replaceable values, map ownership and cardinality, and spell out who may change each state and when invariants must hold, including concurrent updates.
  Produce a glossary and example-backed rules that can guide design and tests. Keep database tables and API shapes out of the business decision.
---

# Pin down what must stay true

Model business meaning independently of the storage layout. Leave schema design to architecture.

**Start with** real or anonymized cases, stakeholder language, existing rules and disputed terms.

## Procedure

1. **Collect concrete stories.** Choose a normal transaction, a correction and a rejected attempt. Gather the actual words used by stakeholders, interfaces and code. Mark where the same word has different meanings.

2. **Build a scoped glossary.** For each disputed term write a definition, example, counterexample, aliases and context. Ask which meanings must agree across teams and where a translation is legitimate.

3. **Test identity.** Change one property at a time and ask whether this is still the same thing. Record how identities are distinguished, which attributes are values and what may be independently replaced.

4. **Describe relationships.** Write both directions with minimum and maximum counts. Name who can create, transfer or end each link and what happens when a related object is retired.

5. **List transitions.** For each business event record the actor, source state, preconditions, resulting state and rejection outcome. Include a repeated event and a reversal. Identify irreversible steps.

6. **Challenge invariants.** Pair each rule with a valid example and its nearest invalid case. Interleave two permitted actions and check whether together they violate a rule. Ask the responsible owner when consistency must be restored.

7. **Replay the stories.** Explain them using only the proposed vocabulary and rules. Return unresolved contradictions as concrete questions before choosing a schema.

## Decision points

- **Test identity over time.** Ask whether correcting an attribute creates a new thing or updates an existing one. Two records with equal values may still represent different business events.
- **Name context boundaries.** If support and billing use different definitions, record both meanings and the translation point. Avoid forcing agreement where each context has a valid distinction.
- **Locate enforcement.** For each rule identify who can change the relevant state, when consistency is required and what a rejected transition leaves untouched.

## Red flags

- **A table name is treated as the business definition.** Test it against a real example where records split or combine.
- **Two terms are merged solely because values match today.** Check whether either can change independently tomorrow.
- **A rule holds only in serial execution.** Write the conflicting event order and clarify whether temporary divergence is allowed.

## Worked example

A shop calls both a request to buy and a settled payment an “order.” Walk through partial payment and refund. If a request can have several payments, name each payment separately and model its reversal. Test a proposed rule that total refunds cannot exceed captured funds with two simultaneous refund requests. Confirm the rule and timing with the business owner.

## Completion

**Finish with** a glossary, relationship and transition sketch, and example-backed rules. Replay both cases using only the agreed terms. Flag contradictions for the domain owner before treating them as policy.

## Verification checklist

- [ ] Each contested term has a context, positive example and distinguishing counterexample.
- [ ] Identity and ownership survive the correction and reversal stories.
- [ ] Relationships include both directions, cardinalities and lifecycle consequences.
- [ ] Transitions identify the actor, guard and rejected outcome.
- [ ] Each invariant has a timing requirement and a case that would violate it.
