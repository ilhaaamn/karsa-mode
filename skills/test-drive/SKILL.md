---
name: test-drive
description: >-
  Use when a user explicitly asks for TDD, red-green-refactor or an executable regression case before touching production code, such as reproducing duplicate writes.
  Choose a caller-visible example, witness the intended failure, implement the smallest rule and prove green behavior and normal test discovery.
  Use debug first for an unexplained failure, implement for ordinary feature delivery, or verify for a change that already exists.
---

# Let an observable failure drive the edit

A useful red test tells you which promise the next edit must satisfy. A useful green test keeps protecting that promise after the implementation has changed shape. You need both properties. A test that checks a private call can fail during a harmless rename and pass when the caller receives the wrong answer.

**Start with** one agreed example, the operation a consumer can invoke and a repeatable way to run that example in isolation and in the normal suite.

## When to use

- “Start with a failing test for duplicate labels.” Identify what counts as a duplicate and what should happen to the first label.
- “Use TDD to add an expiry rule.” Pin the exact instant, expected denial and state that must remain untouched.
- “We isolated the retry bug. Prove it before fixing it.” Recreate the known trigger through the public operation and inspect the effect that previously happened twice.

## When to skip

Use `debug` if the failure mechanism is still a guess and the proposed test merely asserts that a suspected helper was called. An observed user-visible failure is enough to write a regression even when its internal cause remains open.

Use `verify` to check work that already exists. If asked to add coverage after implementation, protect the current contract and describe that sequence honestly. Never undo someone else's changes to manufacture a test-first history.

If the expected result depends on unresolved policy, pin the agreed examples first. For example, exact duplicate handling can be settled even while case folding remains undecided. Keep the disputed input out of permanent expectations until the decision is known.

```mermaid
flowchart TD
    A["Choose case and establish baseline"] --> B["Write one test"]
    B --> C{"Fails for the intended reason?"}
    C -->|No| D["Investigate test or baseline"] --> B
    C -->|Yes| E["Implement the smallest rule"]
    E --> F{"Tests green?"}
    F -->|No| E
    F -->|Yes| G["Refactor and recheck"]
    G -->|Next case| A
    G -->|Covered| H["Confirm normal test discovery"]
```

## Procedure

### 1. Choose the smallest example that forces a decision

Name the starting state, public action and expected observation. Include any effect that would make the returned value misleading. A rejection that creates an account anyway violates a different promise from an incorrect error message.

```text
Given    An unused invitation expiring at noon
When     The recipient submits it exactly at noon
Then     The operation reports expired
And      No membership exists and the invitation remains unused
Nearby   Just before noon, the same kind of invitation still works
```

Choose the closest stable interface where those facts are visible. A domain function is enough for a pure calculation. A transaction guarantee usually needs the real storage boundary. When the contract is an emitted message, assert the public payload, destination and count. Internal helper order matters only if a consumer relies on it.

### 2. Get a trustworthy baseline

Find a neighboring test and run it using the project's command. Confirm its identity, selection count and outcome. Inspect fixture setup and teardown. If the neighbor already fails, establish whether that failure prevents the proposed example from reaching its assertion.

Use existing facilities to control time, random input, ordering and external services. Give the system a fixed clock when testing a deadline. Keep the actual deadline comparison in production code. A mock that answers “expired” has already decided what the test was meant to discover.

For asynchronous work, wait on the completion event or drive the queue explicitly. To assert that no message was produced, observe a finished operation and its pending effects. An empty recorder checked before a worker runs cannot distinguish correct rejection from slow delivery.

### 3. Write one test before editing the implementation

Name the test for the outcome and condition. Arrange only the state necessary to reach that condition. Use distinct values for fields that could be swapped. Make the expected result readable without running production logic to calculate it.

Call the operation as a consumer would. Assert the result and any required state together when they express one promise. After a rejected update, re-read the record through a fresh view if the current object can contain uncommitted changes.

For a new API, a missing symbol may be the first failure. Confirm the runner reached the intended module. Where the language requires a declaration to execute the test, add only enough surface to expose the missing behavior. Record that step separately from the behavioral failure.

### 4. Read red before proceeding

Run the new case alone. Write down which assertion failed and the expected and observed values. Check that the input passed prerequisite guards. A denial due to a missing identity gives no evidence about expiry. Make the identity valid and repeat.

If the case passes immediately, check discovery, the input at the boundary and the data returned by fixtures. Run a nearby contrasting input to see whether the operation already distinguishes them. When the behavior genuinely exists, keep useful coverage and move to the next missing example. Leave the production path alone.

If the test cannot fail even when the observed value is wrong, repair the assertion. For example, checking that every returned row belongs to an account is vacuously true for an empty list. Include the expected row identities. During this diagnosis keep exploratory changes isolated from the product.

### 5. Reach green with the smallest general rule

Make the narrow production change that expresses the rule for the inputs it covers. Reuse the existing comparison, normalization or transaction boundary when it owns the decision. Resist adding options to handle hypothetical future cases.

Rerun the exact failing case before broadening the run. If the result changes from one error to another, follow the new failure to its source. Keep the agreed assertion intact. If evidence shows the test encoded the wrong contract, correct it, reestablish the relevant baseline safely and disclose the changed expectation.

Run the existing neighbor and affected callers. An always-deny implementation can satisfy every rejection test. A single legitimate success often rules it out more directly than several additional denial cases.

### 6. Refactor only with passing evidence

Read the green diff for repeated setup, obscure names and production duplication. Choose a small structural move with a stated benefit. Run the focused cases after the move. If there is nothing worth restructuring, retain the simple result.

When restructuring breaks a test, compare the caller-visible result before changing the test. A private helper rename can justify removing an implementation assertion. A changed outbound message count may be a real regression even if every return value matches.

Keep the important difference between examples visible. A shared fixture can create a valid account. Hiding the exact expiry offset in an opaque fixture name makes the boundary hard to audit.

### 7. Choose the next distinction and close the cycle

Ask what incorrect implementation could still pass. Try an adjacent value, a second owner or a repeated request. If that distinction is missing behavior, begin another red-green cycle. A neighboring test that passes on the first run can still be useful protection.

Run the normal project command. Check that it collects the new tests and that their results agree with isolated runs. A case that only passes alone may leak time overrides or depend on shared state. Restore the fixture between cases and repeat in the order that exposed the difference.

## Common rationalizations

| Temptation | Correction |
| --- | --- |
| “The suite went red, so I can start.” | Inspect the selected test's failure. A setup error may have prevented every behavioral assertion. |
| “I can write all the tests while I know the design.” | Let the first example expose the smallest interface. Revisit the rest after seeing the first working caller. |
| “The mock was called, so the operation succeeded.” | Check what a consumer received and what persisted. Keep interaction assertions for contractual effects. |
| “We need one failing test per new assertion.” | Group observations that establish one behavior. Let already-working contrasts pass without contriving defects. |

## Red flags

- **The test recreates the production algorithm.** Use a hand-computed example that could expose an error shared by two implementations.
- **A passing result depends on a sleep.** Control the deciding event, clock or scheduler and rerun under the original conditions.
- **The implementation recognizes a fixture literal.** Vary the input and encode the domain rule that explains both cases.
- **The runner selects zero tests.** Fix discovery and confirm the new case appears in the ordinary run.
- **The expected result changes to match the patch.** Check the contract and reestablish the intended failure before accepting the new expectation.

## Worked example

> Invitations expire at the stated instant. Show a failing test before fixing the acceptance operation. Rejection must leave the invitation unused.

The existing test covers a token submitted one hour late. It passes. Introduce a fixed instant `t` and issue an invitation expiring at `t`. The first attempt sets the clock before constructing the fixture and asserts only that the request is denied. It passes immediately.

Inspect the response. The fixture issues a session that also expires at `t`. Authentication rejects the request before invitation logic runs. Use a session valid until tomorrow. Require the specific expiry result. A compact version of the revised test follows.

```text
invite = issue_invite(expires_at=t)
session = valid_session(until=tomorrow)
clock.set(t)
result = accept(session, invite)
assert result.code == EXPIRED
assert memberships.for_recipient(session.user) == []
assert invitations.read(invite.id).used_at == null
```

The focused run now reports `expected EXPIRED, got ACCEPTED`. The acceptance operation checks whether the current instant is later than the deadline. Change that comparison to include equality. Run again and inspect each assertion.

A second example sets the clock one supported tick before expiry on a fresh fixture. It succeeds and creates exactly one membership. Keep that success case. Move the shared session setup into the existing fixture helper while leaving both clock values visible. Rerun the cases and ordinary suite.

A sample completion note might read as follows.

> The first passing attempt exercised an expired session. With a valid session, the exact-deadline test failed because the invitation was accepted. Including equality in the expiry comparison made the same test pass with no membership and no use stamp. The tick-before and hour-after cases passed. Normal discovery selected all three after the fixture cleanup. The tests use a controlled clock and local storage.

## Stop and hand off

**Finish with** the test and implementation changes, the observed red failure, the green result and the run after any refactor. Include cases that passed immediately and what they protect. For an integration beyond the test boundary, give `verify` the exact input and required external effect.

If the test cannot distinguish the promised outcomes, name the missing observation. Explain why the current fixture hides it and identify the smallest useful alternative. Keep the behavior claim open when only setup or compilation was demonstrated.

## Verification checklist

- [ ] The new example reached the intended assertion and failed before the behavior changed, or the absence of red is explained.
- [ ] The same promise holds after the implementation edit.
- [ ] A contrasting case rules out a convenient but incorrect implementation.
- [ ] Relevant side effects are asserted and nondeterministic inputs are controlled.
- [ ] Refactoring preserved behavior in a subsequent run.
- [ ] Normal discovery selected the new cases and remaining gaps are explicit.
