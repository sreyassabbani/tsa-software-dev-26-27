# Plan

What we're building now, what's cut, and which issues can run at the same time. Updated 2026-11-29. The previous plan is in git history.

## What changed

The home page used to lead with the theory (people know things they can't use) and with codes. A stranger couldn't tell what the app does. The theory stays in the pitch as the problem statement. The product now starts from something you already do.

A **pathway** works in this order:

1. **A door** from ordinary life: cooking, music, sports, friends, gardening, texting. Each door has one plain problem, such as "Five friends, four restaurants, and nobody agrees."
2. **A lab** behind the door, where you invent your own method from a blank page. The engine attacks it, you repair it, and the reveal tells you who came up with it first.
3. **Branches**: other places where the method you just made works too. Where we can, the engine runs *your* method on the new problem, before telling you it's the same idea.

The branches are where the knowledge stops being inert. We show that happening instead of claiming it.

**Who it's for:** anyone who wants to understand how things around them work, from teens to retirees. In the pitch we describe one person a judge can picture, not a whole market.

**The name stays Reframe.** The headline and the doors explain the app; the name doesn't have to.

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

Everything in the first group can start today. Pick an issue that nobody is assigned to, and follow [AGENTS.md › Picking up work](../AGENTS.md#picking-up-work).

| Issue | Work | Owns | Can start | Taken by |
| --- | --- | --- | --- | --- |
| #26 | Fair Elections runs your rule on a branch (2016 AL Cy Young ballots, from #24) | Fair Elections ending | now | open |
| #27 | Fair Elections opens on friends choosing a restaurant | Fair Elections opener | now | open |
| #30 | Build the Music lab | `labs/` and `app/labs/` folders named in the issue | now | open |
| #31 | Build the Cooking lab | same | now | open |
| #32 | Build the Clubs lab | same | now | open |
| #33 | More doors: sports, money, health, work, travel | `docs/pathways/more-doors.md`, `planned.ts` | now | agent (GPT-6.2 Sol) |
| #34 | Shared branch screen for every lab | `components/stage/branches.tsx` | now | open |
| #35 | Rewrite the built labs' doors and openers (one lab per person) | `built.ts` door text, each lab's opener | now | open |
| #36 | Try the home page with five adults outside the team | `docs/software-dev/user-tests.md` | now | people only |
| #29 | Pitch and demo docs around doors | presentation, demo, judging docs | now | open |
| #28 | Delete the practice path code | `labs/mixed-challenges/`, practice routes | now | open |
| #18, #19 | Rehearsal on real devices; intraschool packet | | now | open |

Done: #23 (home page), #24 (branches for built labs), #25 (new lab designs in [new-labs.md](pathways/new-labs.md)).

## The demo

Not decided until the new labs are good enough to lead with. Current candidate: the **Friends** door into Fair Elections, ending with the branch (#26), then the **Music** door once it exists. Telegram and Torn QR stay ready as backups. #29 writes the seven minutes once this is settled.
