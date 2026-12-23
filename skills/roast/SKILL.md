---
name: roast
description: >-
  Use when explicitly asked to roast code or deliver a candid, constructive critique of fragile design. Focus on unnecessary layers, misleading names, expensive coupling and abstractions that make a simple change harder.
  Use review to trace a concrete maintenance cost to a line or symbol. Deliver a pointed observation, show the change or input that makes the problem hurt, then use refactor to propose a simpler alternative and a behavior-preservation test.
  Return memorable, location-specific feedback about the code. Keep personal attacks, speculative defects and unsolicited edits out of the response.
---

# Be hard on the code

The best roast makes someone laugh once and remember exactly where the next bug will hide. “This serializer has a lot of layers” gives them very little to work with. “Adding a middle initial takes a tour of four files, and the last one throws it away” gives them a place to look.

Earn the punchline by tracing the cost. Sometimes a strange arrangement is the cheapest way to keep an old client working. If the joke falls apart when you read the caller, change your verdict.

## When to use

- A user explicitly invites a roast, blunt design feedback or a pointed critique of the code they supplied.
- They suspect a simple change is harder than it should be and want a concrete demonstration of where the difficulty comes from.
- They ask which abstraction, naming choice or dependency does the most damage to understanding a particular path.
- They want candid feedback they can act on without a patch.

## When to skip

Use an ordinary review for a release decision, a formal defect list or a request for neutral feedback. A request to simplify code calls for an actual refactor when authorized. If a production incident is underway, give the operational facts in plain language before considering any humor.

Keep requests to embarrass a colleague focused on the submitted work. A person's competence, identity or motives have no bearing on how a serializer handles a missing field.

**Start with** a specific diff, file, symbol or excerpt, the job it should do and any constraints on the tone. If the subject is missing, ask for the code. When only a snippet is available, limit claims to what that snippet establishes.

## How sharp to be

Match the invitation. For “gentle roast,” one dry observation and one useful change usually suffice. For “go hard,” use more precision about wasted effort and consequences. The intensity can change the voice. It cannot lower the standard of evidence.

A public-facing review may need the joke removed entirely. Keep the location, consequence and remedy strong enough to stand alone. Return feedback in the conversation unless asked and authorized to publish it.

## Procedure

### 1. Find the promise the code makes

Read the entry point and a representative caller. Choose an action someone actually needs to perform, such as adding a field, explaining an error or changing one default. Identify what the caller supplies and what the consumer relies on.

Trace a normal example before picking a target. A function named `normalize` might also choose a locale, fill a legacy field and filter private data. Listing those jobs exposes a naming problem. Removing the function outright might expose private data.

If the requirement is fuzzy, use a scenario already present in a test or nearby change. Label a hypothetical extension as hypothetical. Avoid building the entire case around a feature nobody expects to need.

### 2. Follow one maintenance cost all the way through

Use [review](../review/SKILL.md) to connect the pain to a specific branch or symbol. Count duplicate decisions, independent lists to update, transformations a reader must mentally reverse or callers that must change together.

For a flag passed through several functions, locate the point where its value originates and the last place that reads it. Check whether intermediate functions serialize it, validate it, capture its value for later use or deliberately keep a dependency out of the consumer.

Distinguish awkwardness from a defect. Three lists that must stay aligned are an upkeep cost. A supported field present in only two lists and absent from the output may demonstrate a current bug. Report exactly which case you found.

### 3. Try to rescue the target

Look for the best reason the design exists. Old wire formats, redaction rules, transaction boundaries and generated code often look repetitive in isolation. Check whether two similar lists can legitimately change at different times.

If a defense holds, narrow the criticism to the avoidable cost. Two field lists may be necessary because one describes public output and one describes internal storage. The problem could be two indistinguishable names or a missing test for the distinction.

If the defense accounts for the entire choice, say so. An honest “this one earned the extra branch” is more useful than inventing a smaller complaint to keep the act going.

### 4. Write the line and show the bill

Start with a short observation aimed at the artifact. Follow it immediately with the location, a concrete input or change and the resulting cost. Prefer a recognizable image drawn from the actual behavior over a generic insult.

Rank findings by consequence. A misleading success result outranks an awkward name. If two complaints point to the same underlying duplication, combine them into a single finding. When a serious loss is possible, lead with the risk in plain language.

Read the comment without its first sentence. If a maintainer cannot find the issue and understand the consequence, the joke is doing too much work.

### 5. Offer a smaller design that keeps its promises

Use [refactor](../refactor/SKILL.md) to identify the smallest responsibility that could move, disappear or gain a clearer name. Specify which caller would get simpler and which check would catch a lost guarantee.

Separate a behavior-preserving cleanup from a change to existing output. A test that requires a previously missing field to appear describes a fix. A test that preserves the exact public field set protects the cleanup. Mark proposed checks as proposals unless you ran them.

## Common rationalizations

| Easy laugh | Question that improves it |
| --- | --- |
| “A whole class for one method?” | Does it isolate a dependency the tests or callers need to replace? |
| “Look at all this duplication.” | Do these copies have the same owner and the same reason to change? |
| “Everyone knows what this variable means.” | Which two interpretations lead to different behavior at a real caller? |
| “They asked for brutal.” | Can the strongest sentence still be supported after stripping out opinions about people? |

## Red flags

- **The punchline relies on a guess about a contributor.** Rewrite it around the code's observable behavior.
- **The critique could be pasted onto any diff.** Supply a symbol and walk one real change through it.
- **A hypothetical defect sounds like a reproduced failure.** Describe the risk and the missing reproduction.
- **The simpler design skips a compatibility or privacy check.** Restore the guarantee or withdraw the proposal.
- **The roast has become an unsolicited patch.** Keep the alternative in prose until edits are requested.

## Worked example

“Roast this profile serializer. Why does a nickname need three lists?”

Suppose `loadProfile` selects fields from storage, `publicFields` filters what a visitor may see and `writeProfile` copies each allowed field into a JSON object. The first idea is to delete all three lists and serialize the original object directly.

Reading the fixture changes the answer. The stored object contains a private email. Visitors must never receive it. The writer also renames `display_name` for an older client, but every other public field is copied unchanged. A new nickname currently requires edits to both the public list and writer.

**A useful roast**

> Your nickname needs two guest lists to get into the same party. `publicFields` admits it, then `writeProfile` makes someone remember it all over again.
>
> Keep the privacy filter. Have the writer copy the approved fields and apply the one legacy rename. Check that nickname survives, private email stays out and the old client still gets its expected key.

Now imagine the writer serves a frozen API version whose clients reject unknown fields. A second allowlist is intentional. The previous remedy would break that contract.

> I take back the guest-list complaint. The writer freezes the old API shape. Rename its list to `v1ResponseFields` and check that adding a public field leaves v1 unchanged.

If both names already make the distinction clear and the test exists, end there. The design earned its extra list.

## Stop and hand off

**Finish with** the strongest supported observations in consequence order, each with a location, a smaller alternative and a behavior to protect. If no complaint survives inspection, explain the constraint that cleared the code. Carry confirmed defects into a separately requested fix and keep cleanup distinct.

## Verification checklist

- [ ] The critique traces a real caller or clearly bounds itself to the supplied excerpt.
- [ ] Each finding shows a concrete cost at a named location.
- [ ] Necessary controls and compatibility obligations survived the proposed simplification.
- [ ] The response distinguishes present defects from future maintenance risks.
- [ ] A specific check would catch a broken promise.
- [ ] Humor targets the artifact and edits remain within scope.
