# REFRAME intraschool submission plan

Use this plan to assemble the Google Doc. The opening below is ready to paste. Add photos of the whiteboard drawings beside the sections they explain.

## Overview

In algebra class, a student solves `60 + 4x = 120 + 2x` and gets 30. After school, the drama club asks the same student to order 24 cast shirts. One shop charges $60 up front and $4 per shirt. The other charges $120 up front and $2 per shirt. The $2 quote looks cheaper. At 24 shirts, it costs $12 more. If six more people order, the quotes tie. The student already worked out that number in class. What they have to notice is that the two quotes ask the same question.

REFRAME gives high school students practice making that connection. In a short phone lab, they invent a method in their own words, see where it breaks, and revise it. Later they face a decision with the method name left off. A teacher can use that second problem to ask which fact changed the class's answer. [Project roadmap](../roadmap.md)

## Packet draft: three board-ready diagrams

These are sample whiteboard sketches for the submission packet. Ask for a decision before showing each sketch’s answer or consequence.

### 1. The shirt quote

```text
24 shirts today                         More orders may come
Shop A: $60 setup + $4 each            Shop B: $120 setup + $2 each
60 + 4(24) = $156                      120 + 2(24) = $168
                                       At 30: $180 = $180
Question: which shop would you choose today?
```

The arithmetic shows why the lower per-shirt price does not settle today's choice: at 24, A is $12 cheaper; at 30 they tie. Ask for the decision before writing the equation.

### 2. Telegram: exact loss, then repair

```text
Learner: “move every letter one forward”
Read back: move each letter 1 place, wrapping Z to A
Evidence: F appears 49 times; the app matches it to E and reads the opening
Revision: repeat LEMON; each letter tells how far to shift, with A = 0
Second run: the revised rule holds against the attacks available in 1586
```

The desktop capture shows both runs on the same telegram. The learner writes each rule before seeing what the app can infer. The later challenge changes what the attacker knows. [Rehearsed sentences](../../app/translator/demo-cache.json) · [Attack tests](../../labs/secret-messages/arsenal.test.ts)

## What to draw on the whiteboard (photo checklist)

1. **Two quotes for 24 shirts.** Write `$60 setup + $4 per shirt` and `$120 setup + $2 per shirt` on two cards. Put **24 orders today. More may come in. Which shop?** above them. Ask before writing any equations. For the reveal, write **$156** and **$168** directly below the quotes. Then write `60 + 4x = 120 + 2x` between them, draw a line from each expression to its quote, and box **30 shirts**. Photograph the board before and after the reveal. In the Google Doc, use the pair next to the opening so the reader sees the decision before the algebra.
2. **One sentence, one failure, one repair.** Draw five boxes on a single row: **Learner writes a rule in words → Engine reads it back (both readings if it's ambiguous) → App tries to break it → App shows what it found → Learner rewrites.** Loop an arrow from the revised rule back to the attack. Use the exact rule and evidence from the Telegram run we film. Write the file for the attack and the test that checks it under the relevant box. The diagram should let a reader trace one choice all the way back to the screen.

## The ideas the product is built on

These ideas are the spine of the packet. Each gets a heading, two or three sentences, and where possible a photo or screenshot. The full reasoning is in [Invent in your own words](../invent-in-your-words.md#seven-ideas-the-design-rests-on).

1. **A menu is a chapter heading.** Inert knowledge comes from the heading choosing for the student. A list of methods on a button does the same thing, so learners start from a blank page.
2. **Your words are the program.** A cipher is instructions a friend follows with a pencil. Writing them precisely is programming in English, and an ambiguity is the first bug.
3. **The friend reads literally.** The app shows every reasonable reading of the learner's sentence. When two readings disagree, the learner sees both results and makes the rule precise.
4. **A fast reader, a careful checker.** A small language model only turns words into a program in the engine's grammar. Deterministic code runs it, checks the friend can undo it, attacks it and recognizes it. The model never writes what the learner reads, never grades and never names a method.
5. **Recognized by behavior, not by name.** The engine identifies a method by what it does, so an invention nobody listed still gets an honest answer: its nearest historical relative, or "nobody we know of published this."
6. **History attacks, and in 1883 it steals the instructions.** The adversary only knows attacks published by each year. From Kerckhoffs's principle (1883) on, it also holds the friend's instruction card, so a rule whose only secret is the rule falls at once.
7. **Your words beside theirs.** The reveal sets the learner's sentence next to the inventor's own words from the original source.

## Why we designed it this way

Two different things can go wrong. A learner may have an idea they can't yet explain, or they may understand the idea and miss the occasion to use it. Those deserve different interactions. In a lab, the app can test a method the learner actually chose and show a specific failure. In a challenge, the app can present a problem without the title of the lab or the name of a tool. The first decision has to come from the learner.

Problem solving before instruction is the basis for the lab order. In two math studies, students who attempted a problem before instruction showed stronger conceptual understanding and transfer than students who received instruction first. The attack in REFRAME is our design choice. It gives the explanation a concrete example, ideally one produced by the student's own attempt. [Kapur, *Productive Failure in Learning Math*](https://onlinelibrary.wiley.com/doi/full/10.1111/cogs.12107)


### A possible next step for the practice path

A learner tests a rule on two examples and gets the same result both times. The next problem can offer two records that appear to agree until the learner checks where they came from. On the whiteboard, show the same three receipts, **3, 3, 8**. In one version the second **3** is a copy. In the other it comes from an independent witness. Ask where to return the equipment, and give the learner room to notice the difference. This gives a concrete reason to change the next problem based on what the learner just did.


## What the learner actually does

**Invent and revise.** In Telegram, a learner writes a cipher rule in their own words, or scrambles a few words by hand, and sees the encrypted message. The engine runs an attack and returns the evidence it found. The learner can change the rule and see the effect on the next run. The historical comparison shows what an earlier method did and where the learner's version differs. One short sequence can show the initial idea, the failure, and the repair.


**Apply the same engine pattern in a second domain.** Fair Elections runs a chosen voting rule and searches for a small election where it conflicts with a stated criterion. The ballots are the evidence. The built-in Burlington comparison uses a reconstructed three-finalist profile. Generated examples are labeled as such. This case demonstrates how the app searches for a failure in another domain; it serves a different purpose from the unlabeled challenge.

## A design decision we can show

**Our first build handed learners the answer.** Every lab offered its methods as buttons. One tap on "Join the rarest letters" produced Huffman's code. The "Add a check bit" presets were exactly Hamming's three check groups. After a failed cipher, the panel said "the same letter has to come out differently each time," and a button offered "Use a fresh pad." A learner could reach every "You just invented…" screen without having an idea. We traced the cause to our own premise: a menu is a set of chapter headings. We replaced the menus with a blank page, the learner's own words read back by the engine. Show the old Telegram workbench beside the new invent screen. This is the strongest design-process story we have.


Show this as two annotated frames in the packet. One shows what the old exercise scored. The other shows what the proposed challenge asks the learner to decide. Put the frames beside the reasoning above so a reader can evaluate the change before watching the demo.

## Technical design and evidence

The shared lab contract defines how an invention is evaluated and how an attack returns evidence. Telegram and Fair Elections supply different methods under that contract. In Telegram, an attack can return evidence about a cipher. In Fair Elections, it can return the ballots that conflict with a criterion under the selected rule. The screen presents that evidence beside the learner's choice. This lets the same interaction lead to a second attempt in both domains. [Shared lab contract](../../engine/lab.ts) · [Source and code tour](../../README.md)

The architecture diagram should follow one choice on the screen through that path. Put the corresponding test next to the diagram so readers can see how we check the result. The appendix can carry the build instructions, repo link, and code tour. Confirm the school's preferred format before exporting.

Report the evidence at its proper scale. A deterministic attack test can show the engine finds a known failure. A timed offline rehearsal can show the demo works on the device we intend to bring. A viewer's explanation on an unfamiliar case can show what they noticed on that attempt. Any claim about durable learning requires evidence beyond those examples.

## Demo cut and school submission

### Demo recording

`bun run record:demo` builds the app, serves it with the built-in readings (no model, no network), and walks the dinner question in a 390×844 Chromium window at a pace a viewer can read. It types "whichever place gets the most first choices", breaks the tie alphabetically, watches the steps play, calls the result not fair, changes the sentence to "give 2 points for first, 1 for second", tries it on other groups, keeps it, meets Borda, and ends on the 2016 Cy Young vote by picking Verlander. The video is saved to `recordings/dinner-demo.webm`, which is gitignored; the script prints the path. A test run on November 30, 2026 produced a 73-second video. `DEMO_PACE=0` runs it at full speed when a selector needs fixing, and a failed run leaves `recordings/failure.png`.

The script only captures the screen. The team still has to:

- check the school's required format, length and file type, and convert from WebM if needed;
- record narration, or add captions, over the steps;
- trim pauses and cut to the time limit;
- record the Telegram run (the learner's sentence, the attack's evidence, the revision), which the script does not cover;
- upload the final cut wherever the school asks. Never commit video files.

### Packet checklist

Checked against the repo on November 30, 2026. Only items the repo shows are marked done.

- [x] Opening paragraph, ready to paste (Overview, above).
- [ ] Three board-ready diagrams. Two are drafted (the shirt quote, Telegram); the heading promises three.
- [ ] Whiteboard photos of the two drawings in the photo checklist. No photos are in the repo.
- [x] The seven ideas the product is built on, written out (above).
- [x] Design-change story: the first build handed learners the answer (above).
- [ ] The two annotated frames of the old Telegram workbench beside the new invent screen. No screenshots are in the repo.
- [ ] Architecture diagram that follows one choice through the code, with its test beside it. Described above; not drawn.
- [ ] Proposed adaptive sequencing marked as planned work. The section calls it "a possible next step" but does not yet say plainly that it is not built.
- [x] AI reflection drafted from the checked-in translator eval: [ai-reflection.md](ai-reflection.md). The team still reviews it.
- [ ] Telegram run recorded with the learner's sentence and the actual evidence.
- [x] Script that records the dinner question (Fair Elections) end to end: `bun run record:demo`.
- [ ] School's required format and timing checked before export.
- [ ] Narration recorded, or approved artwork added.
- [ ] Paper prototypes photographed and labeled as paper prototypes.
- [ ] Google Doc assembled and exported.
