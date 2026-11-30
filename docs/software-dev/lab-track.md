# Lab track: rehearsed paths

The three lab paths we rehearse for judging, from the [lab-track handoff](parallel-work.md#lab-track--workbench-polish). All of them work with the network off. The tests named here keep each path true. Rehearsed 2026-11-29 at 390×844 in headless Chromium. They still need a run on the judging phone.

## Fair Elections: a learner's own points rule

Pinned by `labs/fair-elections/demo.test.ts`.

1. Open `/labs/fair-elections` and skip the opening.
2. **Enter the steps yourself → Points for places.** Type `2` for 1st, **Add a place**, type `1` for 2nd. Set **If candidates come out even** to *Earlier in the alphabet wins*.
3. The preview reads "Picks Andy Montroll in reconstructed Burlington". **Send it.**
4. The failure screen reads "Wins every one-on-one: A. Your rule picks B." It is credited to *a one-on-one check · Paris, 1785*.
   - Three candidates and five voters: 3 × A>B>C and 2 × B>C>A.
   - The grid shows A beats B 3–2, A beats C 3–2 and B beats C 5–0, so a judge can check it by eye.
5. **Who invented this?** opens the reveal (Borda).

In words, the sentence "first place is worth 2, second place worth 1, nothing else, ties by alphabet" reads as the same rule. It needs the live translator for now, because `app/translator/demo-cache.json` has no Fair Elections entry. That is a website-track change, listed in the PR.

The Burlington ballots are labeled on screen as reconstructed. There are 8,829 of them, from the 8,980 in the real race minus the ballots exhausted by round 2. The source note links the round counts and the unofficial one-on-one counts.

## Torn QR Codes: by hand, broken, repaired

Pinned by `app/labs/torn-qr/by-hand-run.test.ts`.

1. Skip the opening and choose **Or write what you'd send for a few messages**.
2. For `1011` type `10111011`. For `0110` type `01100110`. The engine reads it back as one rule: "Send everything so far 2 times in all". It shows 8 bits sent for 4.
3. **Send it.** The broken screen reads "Arrived with bit 1 flipped" and shows `00000000` becoming `10000000`. "Your friend read: Can't tell". The bits are numbered, added bits are marked `+`, and the flipped bit is marked ✗.
4. **Repair it.** Both examples are still there. Replace them with `101110111011` and `011001100110`, which is three copies.
5. **Send it.** "Every single flip was fixed", and the predecessor card shows.
6. **Now flip two at once** breaks it. Bits 1 and 5 flip, and the friend reads `1000`. It is credited to *Flipping two bits · A bigger smudge, 1960*.

## Shorter Messages: a code that can't be read, then a short one

Pinned by `labs/shorter-messages/by-hand-run.test.ts`.

1. Type E=`0`, T=`1`, A=`00`, O=`01`, I=`10`, N=`11`, S=`000`, R=`001`. **Send it.**
   - In 1844: "No attack had been published by 1844, so nothing was tried on your code." The total is 455 bits.
2. **Send it to the next attack (1952).** The screen reads "Tried on your code: a length check. It passed. No one has a test for mixed-up messages yet."
3. **Send it to the next attack (1953).** The screen reads "Both arrive as 00": A, or E E. It is credited to Sardinas and Patterson, 1953.
4. **Repair it** keeps the table. Give every letter 3 bits (`000` to `111`) and send. It is broken by *a length check*: 738 bits against 734 possible.
5. Type E=`00`, R=`010`, O=`011`, A=`100`, N=`101`, T=`110`, S=`1110`, I=`1111`. It passes at 734 bits, and only now do the predecessor card and toolkit entry appear.

## What these checks cover

- **Method names:** before the reveal, no string names the learner's method. The tests `arsenal.test.ts` (Fair Elections), `torn-qr.test.ts` and `pre-reveal-names.test.tsx` (Shorter Messages) check this. A toolkit entry is written only when the learner opens the reveal.
- **Reload:** reloading mid-invent and on the judged screen recovers in all three labs.
- **Keyboard:** tab order reaches every input and button on the invent and judged screens.
