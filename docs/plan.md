# Plan

What we're building now, what's cut, and which issues can run at the same time. Updated 2026-11-29. The previous plan is in git history.

## Handoff (2026-11-30, evening)

**Start here if you're picking up work.** Run it with `devenv shell -- bun run dev` and open http://127.0.0.1:3000. The rules for every change are in [AGENTS.md](../AGENTS.md); read rules 10–15 before touching any screen.

**On main and working** (612 tests, offline check passes):
- **Start page:** Snag's hero ("Every famous idea started as a plain sentence."), seven illustrated question cards, each naming the field it leads to (only group decisions is live), and the "Write yours" sheet. Every card opens its **field map** (`/tracks/<id>`): isometric tiles from the everyday question to the field's famous idea (data: `labs/pathways/tracks.ts`). Returning visitors also see Snag's welcome line, XP, level, streak, Snag's score and "Your ideas".
- **The dinner lab** (`/labs/fair-elections`): a gut pick, then a sentence; the read-back plays one step at a time on the ballots; Snag's objection; repair, with earlier groups rerun; Borda's words; both of your rules on the real 2016 Cy Young ballots. Every word is in `app/labs/fair-elections/script.ts`.
- **Profile** (`/you`): the "demo account" field, real stats, and **Start over** (wipes the device, with undo). Use it between judges.
- **Look:** Host Grotesk, tactile buttons, color by owner (blue yours, coral Snag's, gold history), Lucide icons plus our three custom ones, light theme only. Spec: [visual.md](software-dev/visual.md).
- **Judging prep:** [presentation](software-dev/presentation.md), [code questions drill](software-dev/code-questions.md), [test report](software-dev/test-report.md), [user-test kit](software-dev/user-tests.md), and the demo recorder (`bun run record:demo` → `recordings/dinner-demo.webm`).

**Building next: the first question in each field.** Each issue stands alone and is written to be pasted into an agent. Read [the lab playbook](lab-playbook.md) first: it says what must stay true and what's yours to invent. These can all run at the same time, one person each:
- #47: secret messages (Aarav, draft PR #48)
- #53: QR codes (rebuild on the existing `labs/torn-qr` engine)
- #54: search ranking (rebuild on `labs/ranking-web`, which needs a translator)
- #31: cooking · #30: claps · #39: treatment (new engines; earlier designs in `docs/pathways/`)
- ~~#55~~ done: live Terra hints and translation (see `docs/software-dev/hint-eval.md`; re-run the eval after 2026-12-04)

The other questions on each map stay "Coming soon". Build more only if time allows after these.

**Open, for people (not agents):**
- #46: verify six sources in a real browser (secret-message script).
- #52: swap the reveal quotes that are really our paraphrases for the checked wording on `archive/primary-source-quotes` (Condorcet first).
- #36: five adults outside the team try the start page and dinner lab (kit: user-tests.md).
- #18: rehearse on the judging MacBook and the actual iPhone (`bun run phone`). With OpenCode signed in on the MacBook, `dev`, `serve`, and `phone` use live Terra at low reasoning by default. Rehearse a new sentence and a dinner hint while connected, then reopen the installed app offline and finish with a rehearsed sentence and the by-hand editor.
- #19: the intraschool packet and AI reflection (recording script done in #50).

**On hold:** the map of where your ideas work (#45). Closed as not this season: #32, #37, #38 and #40.

## What changed

The home page used to lead with the theory (people know things they can't use) and with codes. A stranger couldn't tell what the app does. The theory stays in the pitch as the problem statement. The product now starts from something you already do.

A **pathway** works in this order:

1. **A door** from ordinary life: cooking, music, sports, friends, gardening, texting. Each door has one plain problem, such as "Five friends, four restaurants, and nobody agrees."
2. **A lab** behind the door, where you invent your own method from a blank page. The engine attacks it, you repair it, and the reveal tells you who came up with it first.
3. **Branches**: other places where the method you just made works too. Where we can, the engine runs *your* method on the new problem, before telling you it's the same idea.

The branches are where the knowledge stops being inert. We show that happening instead of claiming it.

**Who it's for:** anyone who wants to understand how things around them work, from teens to retirees. In the pitch we describe one person a judge can picture, not a whole market.

**The name stays Reframe.** The headline and the doors explain the app; the name doesn't have to.

## Tracks (the roadmap inside each field)

Each start-page card opens a **track**: the road through one field, as everyday questions in order, ending on the field's most famous idea (Voting theory ends on "Can any vote be perfectly fair?"). The data and its check are in `labs/pathways/tracks.ts`. Titles never name the method; a step goes live only at the flagship bar and with a source. Order inside a track: each lab reuses what the last one taught, and the capstone is the idea a judge has heard of.

## Pathways

The contract is [`labs/pathways/pathway.ts`](../labs/pathways/pathway.ts). `checkPathway` rejects a door that names its method, a complete pathway with fewer than two branches, and sources that aren't links. Content lives in three files, so different people can edit them at once:

| File | What it holds | Owner |
| --- | --- | --- |
| `labs/pathways/built.ts` | doors into labs that exist | #23 |
| `labs/pathways/branches.ts` | branches for built labs | #24 |
| `labs/pathways/planned.ts` | doors into labs we haven't built | #25 |

The test for a connection: **the learner's own method, unchanged, solves both problems.** "Recipes have numbers, so cooking is math" fails. These pass, and seed #25:

| Door | Problem | Method | Also used for |
| --- | --- | --- | --- |
| Cooking | Six dishes, one oven, dinner at 6 | critical path | DuPont's critical path method (1957), the Navy's PERT (1958) |
| Friends | Five friends, four restaurants | a voting rule | Fair Elections (built) |
| Music | Spread 3 claps evenly over 8 beats | Euclid's algorithm | Cuban tresillo; particle accelerator timing (Toussaint 2005, Bjorklund 2003) |
| Sports | Your team never played theirs | ranking from results | Ranking the Web (built); Keener (1993) ranked football teams |
| Gardening | Some plants can't share a bed | graph coloring | exam timetables, radio frequencies |
| Roommates | Three rooms, one rent | fair division | Su, "Rental Harmony" (1999) |
| Texting | A note only your friend can read | a cipher | Secret Messages and Telegram (built) |

Every source in this table still has to be checked before it reaches a screen (AGENTS.md rule 6).

**No free-text "what are you into?" box for now.** The doors cover the same ground with a tap, work offline, and can't send someone to the wrong place on their first screen. If we add one later, the model may only pick one of the existing doors, never write a new one.

## The home page

1. Heading and one plain sentence about what you'll do.
2. A grid of doors. Planned doors show as "coming", not as links.
3. Every lab below, grouped by where you'd meet it in life. Breadth is the point; a flat list isn't.
4. The Telegram diagram lives in the Texting door.

The fanned-out picture (one idea, many places) belongs at the end of each lab, where the branches are.

## Cut

- **The practice path:** meetup, recap, festival, mixed cases, the learning record and the Toolkit page. #23 takes them off the home page; #28 deletes the code.
- **Lessons generated per interest** stay rejected. Pathways are written by hand.

## Who does what

See the handoff at the top. Pick an issue nobody is assigned to, and follow [AGENTS.md › Picking up work](../AGENTS.md#picking-up-work).

## Open questions (not decided yet)

From a team discussion on 2026-11-29. Nothing here is an issue until it's decided.

- **School subjects as a second way in.** A teammate argued we should help people understand the subject they're studying now (physics, math, chemistry), not lead them to new topics. Proposal: tag each pathway with the school subject and topic it teaches, and add a "by subject" index next to the everyday doors.
- **Science labs.** Every lab so far is math, computer science or statistics. Candidates where you invent a way of finding something out, not a law: Archimedes' crown, Snow's cholera map, Lind's scurvy trial, measuring the speed of light, Mendeleev's missing elements. Topics whose answer is a formula still fail the blank-page test.
- **Branches as an understanding check.** Describe branches as the last step inside a lab (does your method still work when the problem looks different?), not as links to new topics. This would change the wording of #34.
- **How we describe the translator:** decided. See [interaction.md](interaction.md#decisions).

## The demo

Not decided until the new labs are good enough to lead with. Current candidate: the **Friends** door into Fair Elections, ending with the branch (#26), then the **Music** door once it exists. Telegram and Torn QR stay ready as backups. #29 writes the seven minutes once this is settled.
