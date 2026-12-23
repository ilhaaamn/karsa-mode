---
name: bro
description: >-
  Use when the user asks for bro or wants the previous answer translated into a few conversational sentences. Preserve the main conclusion, why it matters and any uncertainty that affects the next move.
  Extract what happened, the one consequence the reader needs and the caveat that could change their decision. Use document's audience guidance to compress those into two or three plain sentences without adding advice or turning an estimate into a guarantee.
  This is a restatement of an existing answer. Use santai when the reader wants to learn the concept through an extended example.
---

# Give it to me straight

A reader who asks “Bro, what does that mean?” after six paragraphs of debugging usually has a decision to make. They might be hovering over Retry. The most important six words in the original answer could be “we don't know whether it saved.”

Make it possible to act on the short version with the same understanding of the stakes. Bring the voice down to a conversation between colleagues. Keep the reasoning that changes the decision and let the rest of the investigation disappear.

## When to use

- The user invokes `bro` after an answer, points to a passage or asks for the short version in everyday language.
- They need to repeat an existing conclusion to a different audience. “What do I tell the person waiting for their file?” gives you a reader and a reason to cut.
- They ask what an earlier answer means in practice and that answer already contains the consequence.
- They want the jargon removed while preserving a pending decision, a limit or a qualification.

## When to skip

A greeting like “bro, fix this test” asks for a fix. A casual address alone tells you very little about the requested work. A request to prove the result calls for evidence. A request for a patient lesson with examples belongs with `santai`.

“Where are we now?” may require checking a running job. Use `ketchup` for an updated account. Here the task is to explain what an existing answer said, even if that answer described an earlier moment.

**Start with** the passage the user identified, otherwise the immediately preceding answer, plus any reader or decision they named. If the answer is unavailable, ask for the text. A topic or a fragment of a title cannot supply the missing conclusion.

## Procedure

### 1. Find the sentence the reader needs

Apply [document](../document/SKILL.md) to identify the audience and the question they need answered. Read the entire passage once. The first paragraph may describe an early theory that the last paragraph rules out.

Complete “After reading this, they should understand whether…” in ordinary language. For someone waiting on a download, “whether the file is ready” beats “how the export worker schedules jobs.” For the engineer deciding whether to retry, the last confirmed write may matter more than the file's availability.

If the user points at one phrase, explain that phrase in context. Avoid pulling an unrelated conclusion from elsewhere in the thread to make the answer feel more complete.

### 2. Keep the distinction that could change the next move

Pull out the result, the practical effect and the strongest limit on that result. Test the limit by imagining the reader never saw it. Would they pay twice, tell a customer the issue is fixed, or assume the result applies to other devices? Keep it if the answer could change.

| Original wording | A defensible short version | What a careless rewrite might imply |
| --- | --- | --- |
| Accepted for processing | The job is in line | It finished |
| Failed to receive a reply | We got no reply | Nothing was saved |
| Reproduced on one older device | We saw it on one older device | All older devices have it |
| No failures in 20 attempts | All 20 tries worked | It always works |
| Expected to finish by Friday if approved today | Friday is the estimate if approved today | Friday is promised |

Keep the unit and comparison when a number matters. “Down by 4 percentage points” and “down by 4%” can tell different stories. Keep the source's wording if a simpler conversion risks changing the fact.

### 3. Put a person or a concrete thing back into each sentence

Replace “persistence was not observed” with “we couldn't tell whether the file was saved.” Name who or what did the work only if the source identifies them. “The bank declined it” invents an actor if all the answer established was a failed payment.

Use contractions and familiar verbs. Match the reader's register without adding a catchphrase, teasing them or pretending a serious outcome is funny. Keep the exact button name, field or status if the reader must recognize it on screen.

A useful two-sentence shape gives the result first and its consequence second. Spend a third sentence on a condition if squeezing it into the second would bury it. Drop the greeting, recap of methods and closing offer first.

### 4. Read it as someone about to act

Compare each proposed sentence with the source. Could every word in the source be true while the rewrite is false? If so, narrow the rewrite. Pay special attention to time, possibility, who was affected and whether the speaker actually ran a check.

If two parts of the source conflict, surface the disagreement in plain language. Where the original explicitly corrects an earlier claim, use the correction. Where neither wins, keep the conclusion open. A short answer can say “We still don't know.”

## Common rationalizations

| Temptation | Better judgment |
| --- | --- |
| “They want confidence.” | A definite account of what remains unknown can be the clearest answer. |
| “I know the obvious fix.” | Advice the source never gave changes the task. Leave it out. |
| “The estimate reads better rounded.” | Keep the exact cutoff if rounding could move someone across it. |
| “A joke will make this friendlier.” | Read it as the person whose work may have gone missing. Choose a direct verb instead. |

## Red flags

- **A queued operation became a completed operation.** Name the last step the answer actually confirms.
- **An earlier report now sounds live.** Restore the observation time or say “at the last check.”
- **The reader would act differently after seeing the original.** Restore the omitted condition before cutting another detail.
- **The rewrite assigns blame.** Remove unsupported actors and causes.
- **The answer explains the editing process.** Send only the conversational version.

## Worked example

The original answer says the upload service acknowledged all 18 images, the gallery immediately showed 16, and the remaining two were still pending thumbnail generation at the last check. Resubmitting an image can create another copy.

The user asks, “Bro, did I lose two photos?”

**Too confident**

> All your photos are safe. Just give it a minute.

Acknowledgment says nothing about durable storage here. The source gave no completion estimate. The reader also loses the warning about resubmitting.

**Send this**

> The app accepted all 18 photos. At the last check, 16 were visible and two were still waiting for previews. We can't tell yet whether those two are safe, and uploading them again could create duplicates.

Now suppose the passage ends with a correction. A fresh download of both originals succeeded, but their previews still failed. The user asks for the same short version.

> Both missing photos downloaded fine. It's their previews that failed, so the gallery still only shows 16.

That last line assumes the source still reports 16 visible. If the correction says nothing about the current gallery count, end after “their previews failed.” If the user instead says “Bro, shorten the note from yesterday” and the note is unavailable, ask “Can you paste yesterday's note?”

## Stop and hand off

**Finish with** two or three plain sentences the reader can use immediately. When the source is missing, the request for that source is enough. Leave checks, lessons and new recommendations for requests that actually call for them.

If the user then challenges the conclusion, carry the exact disputed statement into `receipts`. Repeating it more confidently would add no evidence.

## Verification checklist

- [ ] The correct passage and the reader's question determined the answer.
- [ ] Later corrections displaced outdated conclusions.
- [ ] The outcome and its practical effect remain clear in ordinary language.
- [ ] Decision-critical numbers, units, conditions and uncertainty survived.
- [ ] No new advice, observation, deadline or cause slipped in.
- [ ] The delivered rewrite fits two or three sentences without an editorial preface.
