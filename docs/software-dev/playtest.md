# Playtests

These start once Secret Messages runs end to end. Until then, decisions are judgment calls, written down in the [roadmap](../roadmap.md). Report raw counts with *n*. Never report a percentage of a handful.

## 1. First playtests (as soon as the lab works)

Use 5–8 people who haven't seen it, including at least two who don't like math.

- **Watch:** do they invent something within 60 seconds? Do they read the attack? What's their face at the predecessor card?
- **Logged automatically:** time to first invention, attacks before a cipher survives, which methods they reproduced, and whether they skipped a beat.
- **Fix:** every word they stumble on, every block nobody uses, and every attack nobody understands.

## 2. The learning check (before State)

- **Testers:** 10–14 who haven't studied cryptography. Split them into two groups by coin flip.
- **Group A: invent first.** The full lab: invent, attack, repair, then the reveal beat.
- **Group B: watch first.** The same lab's content as a reveal beat and an explanation, then practice cracking the ciphers the app hands them.
- **Next day, a new problem, on paper, with no app:**
  - **Practiced:** a short substitution cipher to break.
  - **Transfer:** a cipher they've never seen; describe how you'd attack it, and why.
  - **Choosing:** three short problems where only one needs a cipher idea. Which one, and why?
- **Scoring:** a teammate who didn't run the sessions scores anonymized sheets.
- **The honest risk:** watching first may do as well on the practiced item. The claim stands or falls on transfer and choosing.

## 3. Nationals upgrade

Each tester does one lab inventing first and another watching first, with the order balanced. Each person is then their own control.

## Fallback: the debugging prototype

If the team falls back to Proof, use its six-puzzle [prototype](../../prototype/index.html) on `main`, which has [trace feedback](../../prototype/index.html?feedback=trace) and [test-results feedback](../../prototype/index.html?feedback=tests) conditions:
- Give 10–12 intro CS learners a baseline, then five unseen bugs the next day.
- Continue if the median trace-group learner solves one more of the five.
- First check that a bot which never reads the spec can't beat chance by more than 10 points.
