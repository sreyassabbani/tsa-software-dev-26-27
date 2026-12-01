# How to build a lab

For whoever builds the next lab, person or agent. Read this, then `AGENTS.md`, then play the dinner lab (`/labs/fair-elections`) start to finish on a phone. The dinner lab is the bar: not a template to copy, but the quality to match.

## What a lab is

One everyday situation, and a stranger leaves having invented a famous idea without being told it.

> A situation from life → the learner says how they'd handle it, in their own words or by hand → we play their method back so they can watch it run → **Snag** finds a case where *their* method breaks and shows the evidence → they change it, and every earlier case reruns → they meet the person who first had the same idea → their method, unchanged, runs on real data from the world.

That arc is the product. How each lab walks it is up to you.

## What must stay true

These are the only fixed rules. Each one exists because breaking it broke an earlier version.

1. **A blank page first.** The learner's own words, or their own moves by hand. Never a menu of methods, a preset, or a button that performs the method in one tap (rule 10). *Why: a menu lets people reach "you invented X" without having an idea.*
2. **The method's name appears only in the reveal**, after they've built it. Not on the map tile, the card, a control, a failure message, or a hint. The field ("Error correction") is fine; the method ("Hamming code") is not.
3. **Snag attacks what they actually wrote.** The break is computed from their method by the engine, never scripted. Show the evidence (this group, this smudge, this schedule), never the fix.
4. **Every change reruns every earlier case**, so the learner sees what their change fixed and what it broke.
5. **The engine is pure and deterministic** (rules 2–5). The model only turns words into the lab's grammar, and the engine validates it. If the model is wrong, the engine says so.
6. **Every fact has a source** (rule 6): dates, names, quotes, real data. A quote is the person's words or a credited translation, never our paraphrase (see #52).
7. **It works offline** for the demo. Rehearsed sentences are cached, the by-hand route needs no model, and `check:offline` walks it.
8. **The words read as one story to a stranger** (rules 11, 13, 15). Buttons are the learner's own questions. There are no internal words. Text budget: headings of 8 words or fewer, one sentence per card body, Snag's lines 12 words or fewer.
9. **About six minutes on a phone**, light theme only, keyboard and screen reader usable, and reduced motion respected.
10. **It uses the shared kit** (`components/stage/README.md`): the trail of cards, owner colors (blue yours, coral Snag, gold history), Snag, progress events, and the reveal and real-world cards. *Why: five labs must feel like one product, and the field maps and XP depend on the events.*

## What's yours to invent

Everything else. Please don't make your lab a reskin of the dinner lab.

- **The interaction in the middle:** dragging dishes onto an oven timeline, tapping claps onto a circle, smudging a QR code with your finger, drawing links between pages. Pick what makes *this* idea feel physical.
- **How the method plays back:** ballots light up one by one in the dinner lab. Yours might animate a timeline, a circle or a grid.
- **How Snag attacks:** a new group of friends, a burnt dish, a scratch, a spammer's fake pages.
- **The pacing:** whether there's a gut pick first, how many cards, and how the reveal is staged.
- **New components and icons:** draw custom icons on Lucide's 24px grid at stroke 2, and add new stage pieces if the kit doesn't have one. Put anything reusable in `components/stage/` and the gallery at `/dev`.

The only test is whether it's a good lesson: a stranger gets stuck in a useful way, has an idea, and feels the reveal land.

**Build it as if it's the one we demo.** We'll show the two best labs to judges, picked once they exist, so every lab is built to that standard: polished in every respect, and nothing in it there for show. A feature earns its place by making the story or the lesson work better, never because it sounds impressive. Think divergently, then cut hard.

## How to build one well

1. **Explore before building.** Run the *explore* prompt below with an Opus 5.5 (or similar) agent. You want three or more genuinely different interaction ideas, each sketched as a quick HTML mock or ASCII, then a pick with reasons. Throw away the obvious one if a better one appears.
2. **Write the script first.** Write every string the learner reads, in order, in one `script.ts`, the way `app/labs/fair-elections/script.ts` does. Read it aloud as a stranger. If a line only makes sense to someone who knows the code, it's wrong. `docs/software-dev/dinner-script.md` shows the thinking.
3. **Build the engine** in `labs/<lab>/`:
   - the grammar as a tagged union;
   - a function that runs a method on a case;
   - the attacks: a search for the case where *this* method fails;
   - recognition by behaviour (which historical method this one acts like);
   - the real data, with sources.

   Tests prove the invariants.
4. **Build the translator** in `app/translator/<lab>.ts`: a prompt plus a schema that maps sentences into your grammar.
   - An eval set of 30+ sentences, including messy, partial and wrong ones, in `labs/<lab>/translator-eval.json`.
   - The rehearsed sentences in `app/translator/demo-cache.json`, for offline use.
   - **Hints** for stuck learners: add your lab to `hintLabs` in `app/translator/hint-labs.ts` with a one-line situation, a few example hints, your method-names fixture, and the *move words* a hint may use only if the learner did. Then call `askHint` from your could-not-read card, the way the dinner lab does. Tests live in `app/translator/hint.test.ts`; the eval runner is `app/translator/hint-eval/`.
5. **Build the screens** with the shared kit, in `app/labs/<lab>/` with a route `app/routes/labs.<lab>.tsx`.
6. **Break it.** Hand the lab to a *fresh* agent with the *break-it* prompt below. It hasn't read our docs, so it doesn't share our blind spots or our internal vocabulary. Fix what it finds, then run it again.
7. **Ship.**
   - Set the step to `{ kind: "live" }` in `labs/pathways/tracks.ts` with its source, and make its start-page card live.
   - Add your lab's walk to `scripts/check-offline.mjs`.
   - Run `devenv shell -- bun run ci` and `devenv shell -- bun run check:offline`.

## Five people on one `main`

Everyone pushes to `main`. If the shared kit, the start page or another shared piece would make your lab better, improve it: creative freedom beats tidy diffs. Just `git pull --rebase` before every push, commit often, and say in your issue when you change something other labs use. If `app/routeTree.gen.ts` conflicts, take either side and let the dev server regenerate it.

## The dinner lab, as a worked example

| Piece | Where |
|---|---|
| Grammar, validation, plain-words description | `labs/fair-elections/rule.ts`, `rule-schema.ts`, `rule-create.ts`, `describe.ts` |
| Running a method | `evaluate.ts`, `tie-break.ts` |
| Snag's attacks (find a group where this rule fails) | `arsenal.ts`, `checks.ts`, `dinner-objection.ts` |
| Recognition and history | `families.ts`, `beats.ts`, `history.ts` |
| Situation and real data | `dinner.ts`, `cy-young-2016.ts` |
| Translator and eval set | `app/translator/fair-elections.ts`, `labs/fair-elections/translator-eval.json` |
| Every word on screen | `app/labs/fair-elections/script.ts` |
| The trail's card union and flow | `app/labs/fair-elections/trail.ts`, `use-dinner-trail.ts` |

## Prompts

Paste these as they are, with your lab's issue appended.

**Explore** (Opus 5.5, high effort, no code yet):

> You're designing one lab for Reframe, a web app where a stranger invents a famous idea from an everyday situation, an attacker character (Snag) breaks their method, and they then meet the inventor. Read `docs/lab-playbook.md`, `AGENTS.md` and the issue below, then play `/labs/fair-elections` to feel the bar. Propose at least three genuinely different ways the middle of this lab could work: what the learner touches, what they see when their method runs, and how Snag's attack shows up. Think divergently. Include at least one idea that isn't cards-and-buttons. For each, sketch the key screen (a quick standalone HTML file or ASCII), and give the one thing a 13-year-old and a 70-year-old would each find confusing. Then pick one and say why. Check every idea against "What must stay true", especially no method names and no one-tap methods.

**Break-it** (a fresh agent with no project docs beyond the lab itself):

> You are three people using a new learning app for the first time: a distracted 13-year-old, a careful 70-year-old who rarely uses apps, and a skeptical competition judge looking for flaws. Open `<route>` on a 390×844 phone viewport. As each person, (1) write at least 10 different answers in the first box, including vague, partial, rude, off-topic and over-long ones, plus perfectly reasonable ones the app might not expect; (2) go as far as you can; (3) note every moment you were confused, every word you didn't understand, every screen that blamed you unfairly, every place it told you the answer before you found it, and every visual glitch. Then switch the network off and repeat once. Also try keyboard only and reduced motion. Report a numbered list of problems, worst first, each with the exact input and a screenshot path. Don't fix anything.

**Build:** your issue is the build prompt. Give your agent the issue, this file and `AGENTS.md`, and tell it to start with the *explore* output you picked.
