# Presentation

The format and the rating form are in the [judging overview](README.md). Judges fill in the whole form at the table, so the seven minutes also have to show evidence for the project lines. Rewritten 2026-11-30 around the dinner lab (#29). The previous Telegram-first script is in git history.

## The story in one breath

You write how you'd solve an everyday problem in one plain sentence. A second later you watch your own sentence run, step by step, on data you can see. Then Snag finds a case where it goes wrong, you fix it, and only at the end do you learn who had your idea first and see it decide something real.

## Who it's for

Describe one person a judge can picture, not a market. *Sample persona, not a real student:*

> **Maya, 16.** She can follow a worked example in class and still asks "when would I ever use this?" She has never heard of a voting method, but she has argued with friends about where to eat.

The product works for anyone who wants to understand how things around them work, from teens to retirees ([plan.md](../plan.md)). Say Maya, then say that.

## The problem we're solving

People learn an idea in class and then don't notice when it applies anywhere else. The philosopher Alfred North Whitehead called these "inert ideas" in *The Aims of Education* (1929). *Verify the exact quote and page in a library copy before it goes on a slide (AGENTS.md rule 6).* Drilling more worked examples doesn't fix it, because the learner never had to come up with the method. Reframe makes you invent the method first, from a problem you already have, and then shows it working somewhere you didn't expect.

## The seven minutes (target 6:30)

Three presenters: **A** opens and closes, **B** runs the demo with the judge, **C** owns the design and the code. Timings assume about 140 spoken words a minute. The demo time is mostly the judge reading and tapping, not us talking.

| Time | Who | Required heading | What happens |
| --- | --- | --- | --- |
| 0:00–0:40 | A | End-user applications | The problem and Maya (script below, about 90 words). |
| 0:40–3:40 | B + judge | Demonstration | The judge holds the phone and types the rule. The rehearsed path is below. |
| 3:40–5:10 | C | Information on the design | How a sentence becomes a rule we can run and attack. Laptop with the code open. |
| 5:10–6:00 | C, then A | Design process | What we tried, what failed with people, what we changed, and how we test it. |
| 6:00–6:30 | A | End-user applications | Who else uses this, and what's next. |
| 6:30–7:00 | | | Buffer for a slow tap or an interruption. |

### 0:00–0:40 · Opening (A)

> "Every famous idea started as someone's plain answer to an ordinary problem. In school we get the famous answer first, and most of us never notice where else it applies. Meet Maya. She's sixteen, she's never heard of a voting method, and she argues with her friends every Friday about where to eat. Reframe starts there. You write how you'd solve it in your own words, you watch your words run, and then our app tries to break them. Would one of you like to be Maya?"

Hand the phone to a judge, already open on **Seven friends, one dinner**.

### 0:40–3:40 · The demo (B, with the judge)

B says as little as possible and lets the screen talk. If the judge wants to type their own sentence, let them. Every sentence below also works offline.

1. **The problem.** "Seven friends ranked three places." The app first asks *Quick: where would you send them?* The judge taps a place. Then it asks *Why Pizza? Say it so anyone could follow it.* "Type it like you'd say it." If the judge hesitates, suggest a sentence: *"whichever place gets the most first choices."*
2. **One missing detail.** The app asks *What if two places end up even?* Tap **Pick whichever comes first in the alphabet**.
3. **The read-back.** The steps play on the ballots one at a time, each pinned above the cards it changes. "Those steps came from our code, not from the AI. It's showing you what it understood." The rule picks **Pizza**. Tap **Yes**.
4. **The objection.** *Not always. Try it on this group.* "Snag found a group where your rule picks Pizza, but most of them would rather have Tacos." Ask the judge: *Is that fair?* Whatever they answer, the app keeps that group.
5. **The fix.** Tap **Let me change my rule** and type *"give 2 points for first, 1 for second."* The saved group reruns: **Fixed. Before: Pizza. Now: Tacos.** "That's a test that stays. Every group you've seen reruns after every change."
6. **It still isn't perfect.** **Does it hold up on other groups?** Snag finds a new group where the points rule picks Tacos while most prefer Pizza. "There's no perfect rule here. That's the real lesson." Tap **Keep it. Who thought of it first?**
7. **The reveal.** The judge's sentence sits beside Jean-Charles de Borda's own words from 1770. "You just reinvented it in two minutes."
8. **Real life.** **Show me where my rule shows up in real life** opens the real 2016 American League Cy Young ballots, from 30 baseball writers. The judge's first rule picks Justin Verlander. Their revised rule picks Rick Porcello, who won the award 137 to 132. *Which would you defend?*

If the clock is behind at 2:30, skip step 6 and go straight to the reveal.

### 3:40–5:10 · Information on the design (C)

> "The part that sounds like AI is the smallest part. A language model does one job: it turns your sentence into a tiny rule language. Everything you saw after that is our code."

Open these in order. Each has a test beside it.

1. [`labs/fair-elections/rule.ts`](../../labs/fair-elections/rule.ts) and [`rule-create.ts`](../../labs/fair-elections/rule-create.ts): the rule language. "If the model sends back anything that isn't a complete rule, this constructor rejects it with a reason, and you get a question instead."
2. [`labs/fair-elections/describe.ts`](../../labs/fair-elections/describe.ts): "The numbered steps you read are written from the checked rule. The model's text never reaches the screen."
3. [`labs/fair-elections/evaluate.ts`](../../labs/fair-elections/evaluate.ts): the interpreter. It keeps every count it made, which is how the cards animate.
4. [`labs/fair-elections/arsenal.ts`](../../labs/fair-elections/arsenal.ts) and [`engine/search.ts`](../../engine/search.ts): Snag. "It searches small groups of ballots, smallest first, for one where most friends prefer a place your rule didn't pick. Same rule in, same group out, every time."
5. [`labs/fair-elections/checks.ts`](../../labs/fair-elections/checks.ts): the saved groups, rerun after every change.

> "So: the model translates, our engine checks, draws, runs and attacks. Nothing the model writes is shown, and the same sentence always gives the same result. That's also why it works with no internet: rehearsed sentences are stored, and the step-by-step editor needs no model at all."

### 5:10–6:00 · Design process (C, then A)

Say only what is true on the day. Update these numbers before each round.

- **We started with menus and they failed.** The first labs let you pick blocks, and you could finish a lab by picking the most sophisticated-sounding block without thinking. So the blank page became a rule ([AGENTS.md](../../AGENTS.md) rule 10): no button may name or perform a method. *If a teammate watched this happen with a real person, say so and name the date.*
- **We wrote the spec before the code.** [interaction.md](../interaction.md) sets a bar for each screen. [The judge walkthrough](judge-walkthrough.md) listed every confusing line, and we rewrote them.
- **How we know it works.** Run `bun run ci` on the laptop: about 600 tests across the engine and the labs. A headless browser walks the whole dinner lab with the network off. Then name the user-test result: *"N adults who'd never seen it, and the top three problems we fixed"* ([user-tests.md](user-tests.md)). **Don't say this line until the tests in #36 have happened.**

### 6:00–6:30 · Close (A)

> "Maya now has a way to argue about dinner, and she's met a 250-year-old idea that baseball still uses. The same engine runs our other labs: secret codes, scratched QR codes, search rankings and school admissions. Next is the secret-message lab. One sentence, watch it run, find where it breaks. Thank you, and we'd love your questions."

## The three-minute version

Use this if the event runs late: opening (0:30), demo steps 1–5 and 7 (1:45), then one line of design ("the model translates, our engine checks and attacks") and the close (0:45).

## If something goes wrong

| What fails | What we do |
| --- | --- |
| The judge's own sentence isn't understood | The app keeps the sentence and offers to fix it or go step by step. B says "let's try it this way" and uses a rehearsed sentence. |
| No network | Nothing changes. Rehearsed sentences and the step editor are offline. Never promise live translation of a new sentence without the hotspot. |
| The phone freezes | Switch to the iPad, already open on the same screen. Then the MacBook. |
| We're behind at 3:40 | C shows only `describe.ts` and `arsenal.ts`. |

## Questions we expect

- **"Isn't this just ChatGPT?"** No. The model only translates the sentence into our rule language. Our code checks, runs and attacks the rule, and it does that the same way every time. Then show `rule-create.ts`.
- **"How do you know students learn from it?"** Be honest. We've measured whether first-time adults can use it ([user-tests.md](user-tests.md)), not learning gains. A learning study is the next step.
- **"Why voting?"** Everyone has had the dinner argument, the data fits on one screen, and every simple rule has a case where it looks unfair.
- **"Did you write the code?"** We built it with AI coding agents under strict rules, and every presenter can explain the core. Then point to the drill in [code-questions.md](code-questions.md).

## Code questions (30 points)

The national rating form assigns 100 points to the project and 60 to the presentation and interview. Coding Explanation accounts for 30 of those 60. Judges choose what to ask about from the submitted code. [National guide and rating form, pp. 326–329](../rules/hs-software-development-guide-2027-2028.pdf)

- **Know the core cold.** [code-questions.md](code-questions.md) lists the files judges are most likely to pick, what each one does, and a question to practice for each.
- **Run the cold-pick drill every week.** Someone outside the team picks a random 30-line region. Each presenter explains its purpose and how it's built in 60 seconds, and a teacher scores it against the form. Pass: at least 8 of 10 for every presenter.
- **Have these open before walking in:** `rule-create.ts`, `describe.ts`, `evaluate.ts`, `arsenal.ts`, `checks.ts`, `engine/adversary.ts`.

## The table

- **Bring all three kinds of device:**
  - **a phone** (iPhone) with the app installed, open on the dinner lab. It's what the first judge holds;
  - **an iPad** with the app installed, open on the same screen, as the fallback or for a second judge;
  - **a MacBook** on battery. It serves the translator, runs the app if both devices fail, and has the code open for questions;
  - the printed binder: Plan of Work Log, the signed Copyright Checklist, the architecture diagram and the [test report](test-report.md).
- **Network:** we bring our own (a hotspot or travel router), and the installed app needs no network if it drops. The full checklist is in [demo.md](demo.md).
- **Reset before each panel:** `/you` → **Start over** → **Clear progress**, so the judge starts on the problem card ([demo.md](demo.md#between-judges-and-between-rounds)).
- **Measure the setup at home** against 2'×2'×2'.
- **Attire:** TSA competition attire. A violation costs 20%.

## Rehearsal

- At least ten full timed runs before Feb 12. Record them and watch them back. Log each run's time here.
- Present to people who've never seen it, including a surprise code question.
- After the preliminary round, write down every question we fumbled and fix the answers before the semifinal.

| Date | Presenters | Time | What went wrong |
| --- | --- | --- | --- |
| | | | |

## Delivery

- One person drives while another talks, and everyone talks to the judges, not the screen.
- No jargon until asked: "it counts each friend's favorite," not "plurality."
- Never name the method before the reveal. The judge should get to invent it.
- Hand off by name, and every presenter answers at least one question.
