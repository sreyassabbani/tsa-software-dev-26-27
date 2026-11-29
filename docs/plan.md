# Reframe: where we are and where it's going

## What we're building

Reframe is a set of labs. Each lab gives you a real problem someone in history had to solve, and a blank page. You describe your own solution in your own words, or work a small example by hand.

The engine then:
1. **Reads it back** exactly as written. If your words could mean two things, it shows both side by side and you pick one.
2. **Checks your friend could follow it.**
3. **Attacks it** with only what people knew in each era, and shows the exact case that broke it.
4. **Lets you repair it** and try again.
5. **Names your method and its inventor** once it recognizes what your method does, with their words beside yours.

Challenges train the other half: noticing when an idea applies, in situations with no label.

A fast language model only turns words into the engine's small rule language. The engine checks everything it returns, and model text never reaches the screen. The by-hand path works with no network at all.

The direction from here: take this machinery beyond cryptography and information into physics, chemistry, math and other areas, and make the landing page say that plainly.

## Done and on main (`f4c64d8`, pushed; 456 tests, CI and offline check pass)

- **Telegram:**
  - blank-page invent screen, plus the hand-scrambled path;
  - two readings side by side, the friend check, and editing your own steps;
  - the 1883 era: the attacker holds your instructions and attacks the one real secret;
  - Judge vs. Judge rebuilt on the same rules.
  - The block menu and Aarav's duplicate engine are both gone.
- **Torn QR:**
  - blank page;
  - inference from a few hand-written messages;
  - the "two messages look the same" friend check;
  - recognition by which bits each sent bit depends on.
- **Fair Elections:**
  - a counting-procedure grammar, with Coombs (1964) now recognized;
  - two readings, plus the ballots where they disagree;
  - evidence-only failures.
  - The named-rule menu is gone.
- **Shorter Messages:** presets removed.
- **Aarav's work:** draft recovery after reload in every lab, the shared type scale, and the meetup sample.
- **Earlier today:**
  - the reader-first copy pass;
  - scene pacing and the speed control;
  - docs consolidated;
  - the translator speed test (Terra Fast through a local OpenCode server is the only path under 2 s).

## Finished but not merged

| Work | Branch | State |
|---|---|---|
| **Translator service** | `t3/translator-service-stage-2a`, 9 commits, includes main | Has the route, the adapters (API key → OpenCode server → Claude → Codex), the cache and an eval set per lab. Typical time 1.65 s. Telegram scored 66/66, Torn QR 41/43, Fair Elections 41/41. Its final CI run after the last merge is still to do. |
| **Inventors' own words** | `t3/research-primary-sources` | 18 of 21 methods quoted from scans of the original sources. Not yet shown in the reveals. |
| **Landing page, first try** | `t3/landing-page-implementation` | Rejected. The second-pass brief is written, but the work hadn't started. |

## Stopped partway, uncommitted

| Work | State |
|---|---|
| **Telegram rules that survive every era** (plus removing names like "Spartan scytale" and "Primer" before the reveal) | 25 files changed and a timing script. How complete it is is unknown until it resumes. Now on GPT-6.1 Terra. |
| **Audit of every other screen** | 15 files changed: Challenges, Shorter Messages, Torn QR, `/mix`, `/toolkit`. Now on GPT-6.1 Terra. |
| **Topic planner** | Had just started; nothing written yet. |

## Proposed plan

**Phase 0: restart what's paused, after your edits**
- The translator finishes its checks, and I merge it.
- The survivors agent and the audit agent finish (Terra).
- Landing page, second pass (Sol, high reasoning).
- Topic planner (see below).

**Phase 1: honesty and integration**
- Show the inventors' own words in every reveal.
- Fix the bad citations and unsourced dates.
- Clear the remaining names shown before the reveal, and settle `/mix`.
- Add rehearsed demo sentences per lab, so the demo works with no network.

**Phase 2: a shared kit for building labs.** Three labs now repeat the same pattern:
- the rule language with its checker, readings and friend check;
- inference from examples;
- the ask, readings and notice screens;
- saved drafts.

Pulling that into `engine/` and `components/stage/` makes each new lab mostly content. It also gives judges one clean thing to explain for the Coding Explanation score.

**Phase 3: new topics.** The topic planner writes `docs/topics/`:
- **a screen of about 30 candidates** across physics, chemistry, math, medicine, statistics, computing, navigation and economics. Each passes or fails a 9-point test drawn from the roadmap. The main points: a real dated problem; many ways to answer from a blank page, where a menu would give it away; a small rule language the engine can run honestly; an era-locked attacker that finds a concrete case breaking your method; recognition by what your method does; a repair arc; where it runs today; about six minutes, offline.
- **8–12 full topic plans.** Each covers the problem, the blank page, the rule language with typical teen phrasings, the friend check, the attacker by era, the historical methods it recognizes, the repair arc, the by-hand path, risks, build cost, and a check that nothing gives the answer away.
- **a ranked list and the recommended next three.**
- **Examples it will judge:**
  - a crown of pure gold (Archimedes);
  - longitude at sea;
  - cholera's source (Snow, 1854);
  - testing a treatment (Lind, 1747);
  - polling (1936);
  - dividing a cake fairly;
  - matching students to schools;
  - the fake coin;
  - arranging the elements;
  - the speed of light.
- **A rule it applies:** physics topics where the "answer" is a law or formula usually fail, because there's nothing open-ended to invent. It will say so rather than force them.

You pick from its list, then we build the first non-crypto lab on the Phase 2 kit.

**Phase 4: demo hardening**
- serving at the judging table;
- iPhone install and timing;
- the demo opener;
- the AI Reflection write-up, from the eval numbers;
- narration and adversary art (team tasks).

**Later, for Nationals:** class mode, which groups every student's sentence by what it does.
