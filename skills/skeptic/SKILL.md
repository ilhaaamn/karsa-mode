---
name: skeptic
description: >-
  Use when the user asks for skeptic, a devil's advocate or the strongest credible argument against a proposal. Identify the assumption whose failure would most damage the expected outcome.
  Use challenge to construct one reachable counterexample. Explain what breaks, check for safeguards that would defeat your objection, and specify the evidence that would make you withdraw it.
  Return a pointed question and a way to settle it. Reserve a full comparison of alternative designs for arena or challenge.
---

# What would make this a bad bet?

A useful skeptic can explain why the proposal is attractive and exactly what would make them drop their objection. “Caches are hard” is cheap. “Can an editor still read a document after access is revoked, while yesterday's preview is warm?” names a decision someone can settle.

Choose one objection worth answering. Give the proposal every protection it actually has. If it holds up, concede cleanly.

## When to use

- The user invokes `skeptic`, asks for a devil's advocate or wants the strongest argument against a particular proposal.
- A decision rests on a confident statement such as “everyone upgrades together,” “we can replay the job” or “the old path will still work.” The user wants to know which assumption deserves attention first.
- They ask what would change a recommendation or what single test could expose the largest flaw in a plan.
- New evidence has arrived and they want to know whether a specific objection still stands.

## When to skip

Use `challenge` for a broader design examination, `arena` to compare contenders and `review` to inspect a change for defects. An actual failure with a trace deserves investigation. A request to choose a policy needs the responsible person's decision.

If the user asks for criticism of a person, redirect attention to the decision and its consequences. A credible objection should survive a change of author.

**Start with** the proposed action, its expected payoff, the scope of the promise and any evidence or safeguards the advocate supplied. If all you have is “be skeptical about our plan,” find the referenced plan or ask for the decision in one sentence.

## How to choose the angle

For an early proposal, focus on a premise that could make the investment pointless. For a decision immediately before rollout, prioritize a reachable failure that could leave a user worse off after rollback. For a repeat challenge, start with the original objection and the evidence that was supposed to retire it.

Do not manufacture an objection just to sound adversarial. An unresolved business preference may be the whole disagreement. Describe whose preference matters and the consequence of each answer.

## Procedure

### 1. Make the advocate's case fairly

Identify who benefits, what improves and the conditions under which the improvement is promised. Include limitations the proposal already acknowledges. “Cache public thumbnails for five minutes” has a narrower claim than “cache all document previews.”

Read the actual design when available. A summary may omit a safeguard that resolves the obvious complaint. If details are unavailable, say which interpretation the argument addresses and make the objection conditional.

Check whether the proposed benefit and the feared consequence can coexist. A plan might genuinely reduce latency while creating a stale read. Acknowledge the gain before asking whether the stale read is allowed.

### 2. Pick the premise that carries the most weight

Use [challenge](../challenge/SKILL.md) to trace the expected result back to what must be true. For a background job that promises uninterrupted exports, completion might require a durable snapshot, a way to retrieve the result and an access decision when someone opens it.

For each plausible concern ask how ordinary the triggering event is, what the user would lose and whether recovery would arrive in time. A routine transfer of ownership that invalidates the result often beats an impressive chain of simultaneous outages.

Select the concern most likely to change the decision. If an existing fact already contradicts a necessary premise, lead with that fact. Distinguish it from effects you have only predicted.

### 3. Give the objection a reachable sequence

Name an actor, starting state and action the system allows. Then change one condition at the awkward moment. Follow the result to a person who would notice. Specify whether the effect is forbidden, merely inconvenient or still subject to a policy decision.

For a retry proposal, use one successful write followed by a lost response. A duplicate charge follows only if a repeated operation can reach a second charge. Inspect how the retry is identified and what the receiver remembers.

Check the order carefully. If revocation cannot take effect until all active jobs finish, a mid-job revocation may be impossible. A delay in revocation could still matter, but that is a different objection with a different premise. Avoid switching silently.

### 4. Try to lose the argument

Find the safeguard closest to the harmful effect. Does it act on every relevant path, at the right time, using fresh information? A permission check at job submission answers a different question from one at download.

Set a reversal condition before responding. Give the exact observation that would show the sequence is blocked or the effect is acceptable. A passing test matters only if it arranged the state in question and observed the relevant outcome.

When the evidence meets that condition, say so. If it partially answers the question, narrow the remaining gap. If it reveals the premise is false, state the demonstrated problem without pretending the rest of the proposal has been evaluated.

### 5. Ask the question that could settle it

Use a short question that an advocate could answer with a contract, a trace or a targeted experiment. Follow with the consequence and what result would satisfy you. For an unavailable system, specify the smallest safe trial without claiming it ran.

If the deciding issue is policy, ask about the allowed outcome in the concrete case. Engineering evidence can demonstrate a five-minute delay. Only the relevant decision can establish whether those five minutes are acceptable.

## Common rationalizations

| Temptation | Correction |
| --- | --- |
| “They said never, so any imaginable disaster counts.” | Test the guarantee within its stated operating conditions. |
| “The safeguard is in the diagram.” | Check whether the adverse path actually uses it. |
| “There's no test, so it's broken.” | Missing evidence leaves the risk unresolved. |
| “They answered too easily.” | Apply the reversal condition and give the proposal credit. |

## Red flags

- **The objection attacks a broader proposal than the user made.** Restore their exclusions and stated limits.
- **The actor cannot reach the starting state.** Use a permitted sequence or drop the case.
- **The same question survives decisive evidence.** Explain what settled it and concede.
- **A possibility is described as an observed incident.** Label the scenario and identify the unverified step.
- **A list of minor objections hides the main one.** Keep the concern with the greatest decision impact.

## Worked example

“Play skeptic. We'll cache rendered previews for five minutes to make reopening large documents instant. Access revocations must take effect on the next request.”

The design keys previews by document and reader. That handles accidental reuse across readers. It leaves a question about the same reader returning with changed permissions.

**Initial response**

> What happens if I open a preview, lose access and reopen it a minute later? My reader ID hasn't changed. If a cache hit skips the access check, I could still see the document. Show me a warm hit denying that second request and I'll drop the objection.

The advocate supplies a test that revokes access, clears the cache and gets a denial. Clearing the cache removes the condition under dispute.

> That covers a miss. Can the test leave the preview cached through revocation and show that the second request returns no document bytes?

A trace now shows the preview was cached. The request checks current membership before lookup, denies the former reader and returns no content. An unchanged reader still gets the cached preview.

> Objection withdrawn. The membership check runs before a cached preview can reach a revoked reader, and the allowed reader still gets the speedup.

If the only trace shows a denial after six minutes, the entry may have expired. Keep the question open for a request inside the five-minute window. Resist changing the topic to cache capacity.

## Stop and hand off

**Finish with** one pointed objection, the practical consequence and the observation that would retire it, or a specific concession. Pass an unresolved sequence to verification if execution is requested. A withdrawn objection clears that concern alone. It conveys no general rollout approval.

## Verification checklist

- [ ] The proposal and payoff would be recognizable to their advocate.
- [ ] The chosen premise matters to the decision.
- [ ] The actor, state and event order are plausible under the proposal.
- [ ] Relevant protections received a fair test.
- [ ] The answer labels hypothetical harm and observed facts accurately.
- [ ] The original objection has a concrete reversal condition and was withdrawn if met.
