# How a lab feels

The moment we're selling: **you write how you'd solve something in one plain sentence, and a second later you watch your own sentence run, step by step, on data you can see.** Then something finds the case where it goes wrong. Everything in this doc serves that moment. Decided 2026-11-29.

## Decisions

1. **One lab gets excellent before any lab gets built.** Fair Elections, opened as "Where should we eat?", is the lab we show. The other labs stay as they are, and the seven designed labs (#30–#32, #37–#40) wait. A judge sees one lab for six minutes; it has to be the best thing on our table.
2. **The model never draws the screen** (provisional: the owner decides after trying this lab). It turns the learner's sentence into the lab's rule language and nothing else. Our code checks the rule, then draws it and runs it. Reasons, in order of how much they matter:
   - The attacker needs an exact rule to attack. A screen the model drew can't be attacked, tested, or replayed.
   - A model drawing the screen would "help": tidy up the method, name it, suggest the fix. That hands the learner the answer (AGENTS.md rule 10), and we couldn't stop it reliably.
   - The demo has to work with no network. A drawn-by-model screen can't.
   - Judges score Coding Explanation ×3. "The model makes the UI" leaves nothing of ours to explain. "The model translates; our engine checks, draws and attacks" is ours, line by line.
   - The same sentence must look the same every time a judge tries it.

   What people want from "the model generates the UI" is that **their words turn into a picture of their method**. We do that, deterministically: every shape the rule language allows has a drawing. That is the algorithm box.
3. **How we say it to judges:** "A language model turns your sentence into a small rule language. Our engine checks that rule, draws it, runs it and attacks it. Nothing the model writes is ever shown, and the same sentence always gives the same result."
4. **The home page opens on this problem,** with the box to write in. The other doors sit below it, smaller.

## The primitives

Each is a component in `components/stage/` with an entry in `/dev`, so later labs reuse them. Fair Elections is the first user.

| # | Primitive | What the learner sees | The bar |
| --- | --- | --- | --- |
| P1 | **Problem with visible data** | Seven friends' ranked choices as small cards, labeled sample. | Readable at 390 px without zooming. No method named anywhere. |
| P2 | **The blank page** | One box: "How would you decide? Say it in your own words." A quieter link: "Work it out by hand instead." | No examples that hint at a method. Works offline through the by-hand path and rehearsed sentences. |
| P3 | **Read-back that runs** | "Here's your rule as I read it": numbered plain-language steps, drawn from the checked rule. Each step then plays on the ballot cards: tallies appear, a place greys out when it's dropped. It ends on "Your rule picks Thai." Then "Is this what you meant?" | Steps come only from the checked rule (`describeVotingRule`), never from model text. It plays within a second of the reply. The learner can step through it slowly. |
| P4 | **Two readings** | When the sentence could mean two things, both play side by side on the same ballots, with the first step where they split highlighted. "Which did you mean?" | Both run on the same data. The split step is marked on screen, not explained in a paragraph. |
| P5 | **One missing detail** | One question the lab owns, such as "If two places tie, what happens?", with one answer field. | One question at a time, in the learner's terms. |
| P6 | **The objection** | New ballots where the learner's own rule does something a friend would object to. The same cards and the same playback. The learner is asked "Is that fair?" before anything is explained. | Evidence only, never the fix. Ballots small enough to check by hand. |
| P7 | **Tests that stay** | Every objection the learner has seen stays pinned as a check. After each repair, all of them re-run: ✓ or ✗ per check. | Re-running is instant and offline. This is our test suite, made visible. Judges who code will notice. |
| P8 | **Reveal** | The learner's sentence beside the inventor's own words, with the year and the source. | Quote from the primary source already in `history.ts`. |
| P9 | **Branch** | "Your rule, unchanged, on a real vote": the 30 published 2016 AL Cy Young ballots. Your rule's winner beside the official one. "Did your rule do better or worse here?" Only then: this is the same idea. | Real data, cited. The learner's rule, not a stored answer. |

## Flow

Home (P1 + P2) → read-back (P3, P4 or P5) → objection (P6) → repair loop (P2 again with their sentence filled in, then P3, then P7) → reveal (P8) → branch (P9).

The home page sends the sentence to the lab as `/labs/fair-elections?words=<sentence>`. The lab opens straight on the read-back. Without `words`, the lab opens on P1 + P2 itself. The sample ballots live in `labs/fair-elections/dinner.ts`, which both screens import.

## Done means

- A person who has never seen the app goes from the home page to the branch on a phone in about six minutes without help.
- Rehearsed sentences, all working offline: "whichever place gets the most first choices"; "give 2 points for first, 1 for second"; "drop the place with the fewest first choices and repeat"; "the place that beats every other place head to head"; and one vague sentence that produces two readings.
- Every screen passes AGENTS.md rules 10 and 11, and works at 390 px and on desktop, light theme only (see visual.md: glare).
- `bun run ci` and `bun run check:offline` pass, and the offline check walks this flow.
- A recorded walkthrough (Playwright video) of the whole flow exists for showing the team.
