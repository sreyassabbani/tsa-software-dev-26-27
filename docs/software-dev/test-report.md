# Test report

What we test, how, and what the results were. It goes in the printed binder and backs the "testing" part of Software Coding Practices. Rerun everything and update the numbers before each round. A stale report is worse than none.

**Last run:** 2026-11-30, on the `docs/readme-about-refresh` branch (PR #44, merged with `main` at that time), Windows 11, Bun, headless Chromium.

## How to reproduce

```sh
devenv shell -- bun run ci              # lint, type check, unit tests, production build
devenv shell -- bun run check:offline   # build, then drive the app in Chromium with the network off
devenv shell -- bun scripts/eval-translator.ts   # translator accuracy (needs a model configured)
```

## 1. Unit and invariant tests (`bun test engine labs app`)

**612 tests in 100 files: 610 passed, 2 skipped, 0 failed** (about 3 seconds).

| Folder | Tests | What they prove |
| --- | ---: | --- |
| `engine/` | 49 | Attacks run oldest first and only within their era; smallest-first search returns the smallest failure; hill climbing respects its budget; the flow state machine rejects bad transitions; the same seed always gives the same random numbers. |
| `labs/fair-elections/` | 75 | `createVotingRule` rejects incomplete or malformed rules with the right question; the interpreter picks the expected winner for every rule shape; tie-breaks are strict and replayable; recognition names each historical method by behavior; the attacker finds the smallest objection; saved checks rerun correctly; the 2016 Cy Young ballots reproduce the published totals (Porcello 137, Verlander 132); ballot flips are minimal. |
| `labs/secret-messages/` | 208 | Every cipher attack, dated to its era; rule inference from hand-scrambled examples; the friend can always decode. |
| `labs/torn-qr/` | 54 | Encoders, minimum distance, nearest-neighbor decoding, 1- and 2-bit flip search. |
| `labs/shorter-messages/` | 10 | The unique-decodability test and its shortest collision. |
| `labs/school-match/`, `secrets-in-public/`, `ranking-web/`, `versus/` | 17 | Each lab's core algorithm and its attack. |
| `labs/pathways/` | 7 | A door may not name its method; sources must be links. |
| `app/translator/` | 66 | Only replies the rule language allows get through; rate limits; caching; adapter isolation. **2 tests skip on Windows** because they spawn POSIX shell scripts (they run on the judging MacBook). |
| `app/labs/` | 110 | Saved progress survives reloads and rejects corrupted saves; the dinner trail and its playback frames. |
| `app/lib/` | 16 | Device progress loading, Start over with Undo, and the learner record. |

## 2. End-to-end, offline (`bun run check:offline`)

A production build is served, visited once online, then **the network is cut** and headless Chromium drives the app. The check fails on any request that leaves the machine. It walks:

- **The dinner lab, end to end:** six different sentences, the tie question, playback, the objection, a repair that turns a red check green, reopening earlier votes, the reveal, the real-vote ending, reload at several points, browser back and forward, and the step-by-step editor. It also checks that nothing scrolls sideways at 390 px, and that the confirmation is on screen after playback (a regression from the judge walkthrough).
- **Navigation:** a missing route → home → About → the question sheet → the dinner lab.
- **Every other built lab:** Secret Messages, Telegram (by hand), Torn QR, Shorter Messages, School Match, Secrets in Public, Ranking the Web, the printable Torn QR page, and the classroom vote and cipher activities.
- **Layouts:** 320 px phone, tablet, landscape and desktop.

**Result:** passed, with zero external requests.

## 3. Translator accuracy

Measured by the team on its MacBook on 2026-11-29: one uncached request at a time with an 8-second timeout. Full table and model settings are in [invent-in-your-words.md](../invent-in-your-words.md#the-translator-service).

| Lab | Cases | Correct (OpenCode server) | p50 | p95 |
| --- | ---: | ---: | ---: | ---: |
| Fair Elections | 41 | 41 | 1.69 s | 4.1 s |
| Telegram | 66 | 64–66 across three runs | 1.65–1.68 s | 3.0–3.3 s |
| Torn QR | 43 | 41 | 1.65 s | 2.6 s |

**Limits, stated plainly:** these cases were written by the team alongside the prompt, so they're regression cases, not a sample of real learners' sentences. A wrong reading can't run unchecked (every reply passes `createVotingRule`), but it can still be the wrong rule, which the learner sees in the read-back.

## 4. People

| Test | Status |
| --- | --- |
| Simulated first-time judge walkthrough of the dinner lab, with every confusing line listed | Done 2026-11-30 ([judge-walkthrough.md](judge-walkthrough.md)). It was a scripted review, not a real person. Its fixes are in the app. |
| Five adults outside the team (#36) | **Not done yet.** Protocol and sheets in [user-tests.md](user-tests.md). |
| Timed first-time run on the judging iPhone, offline | **Not done yet** (#18). |

## Known gaps

- **Flaky translator adapter test:** it failed once under heavy load and passed on rerun. It's POSIX-only, so it can't be reproduced on Windows ([TODO.md](../../TODO.md)).
- **No real-device or real-person results yet.** Everything above runs in a headless browser. Section 4 is the honest status.
- **No learning measurement.** We test that the software works and that people can use it, not that they learn more.
