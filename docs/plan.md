# Plan

What we're building now, what's cut, and who does what. Updated 2026-11-30. Older plans are in git history.

## Start here

Set up with the [README](../README.md#getting-started), then play the dinner lab on a phone. The rules for every change are in [AGENTS.md](../AGENTS.md). To build a lab, read [the lab playbook](lab-playbook.md).

## On main and working

- **Start page:** Snag's hero ("Every famous idea started as a plain sentence."), seven illustrated question cards, each naming the field it leads to, and the "Write yours" sheet. Returning visitors also see Snag's welcome line, XP, level, streak, Snag's score and "Your ideas".
- **Field maps** (`/tracks/<id>`): each card opens an isometric map from its everyday question to the field's famous idea. The data is in `labs/pathways/tracks.ts`. Only the first question of each field is planned for now; the rest show "Coming soon".
- **The dinner lab** (`/labs/fair-elections`): this is the bar. It runs in this order:
  1. A gut pick, then the learner's sentence.
  2. The replay counts one friend at a time.
  3. Live hints from GPT-6.1 Terra when a sentence can't be read.
  4. Snag's group, then repair with earlier groups rerun.
  5. The inventor's words.
  6. Both of the learner's rules on the real 2016 Cy Young ballots.

  Every word is in `app/labs/fair-elections/script.ts`.
- **Shared lab kit** (`components/stage/README.md`): the card trail, progress events, Snag, and the reveal and real-world cards.
- **Profile** (`/you`): the "demo account" field, real stats, and **Start over** (wipes the device, with undo). Use it between judges.
- **Look:** Host Grotesk, tactile buttons, color by owner (blue yours, coral Snag's, gold history), Lucide icons plus our own, light theme only. See [visual.md](software-dev/visual.md).
- **Judging prep:**
  - [presentation](software-dev/presentation.md)
  - [code questions drill](software-dev/code-questions.md)
  - [test report](software-dev/test-report.md)
  - [user-test kit](software-dev/user-tests.md)
  - [demo-day checklist](software-dev/demo.md)
  - the demo recorder (`bun run record:demo`)

## Building next: five labs, each built to be demoed

We'll demo the two best labs, picked when they exist. So every one of these is built as if it were one of the two: polished in every respect, with features that earn their place by serving the story, not by sounding impressive. Each issue stands alone and is written to be pasted into an agent. One person each; all can run at once.

| Issue | Lab | Starts from |
|---|---|---|
| #47 | Secret messages | Aarav, draft PR #48 |
| #53 | QR codes | the existing `labs/torn-qr` engine |
| #54 | Search ranking | the existing `labs/ranking-web` engine (needs a translator) |
| #31 | Cooking | new; earlier design in `docs/pathways/new-labs.md` |
| #30 | Claps | new; earlier design in `docs/pathways/new-labs.md` |
| #39 | Treatment | new; earlier design in `docs/pathways/more-doors.md` |

## Open, for people

- #46: verify six sources in a real browser (secret-message script).
- #36: five adults outside the team try the start page and dinner lab (kit: user-tests.md).
- #18: rehearse on the judging MacBook and the actual iPhone (`bun run phone`). Live Terra needs OpenCode signed in, and the OpenAI account needs usage headroom on the day; the app falls back to rehearsed sentences without it.
- #19: the intraschool packet and AI reflection.

**On hold:** the map of where your ideas work (#45). **Not this season:** #32, #37, #38, #40 (later questions on the field maps).

## How labs connect

- **Tracks** (`labs/pathways/tracks.ts`): the road of questions through one field. `checkTrack` keeps tile titles short and free of method names, and a step can't go live without a source.
- **Pathways** (`labs/pathways/pathway.ts`, `built.ts`, `planned.ts`, `branches.ts`): each lab's everyday door and the other places its method works. Branches feed each lab's real-world ending. The test for a branch is that the learner's own method, unchanged, solves both problems.

## Cut

- **The practice path:** meetup, recap, festival, mixed cases and the Toolkit page.
- **Lessons generated per interest.** Content is written by hand; the model only reads sentences and asks hint questions.
- **A fixed shape for every lab.** Labs share what must stay true (the playbook), not a template.

## Open questions

- **School subjects as a second way in:** tag each track with the school subject it teaches, and add a "by subject" index next to the cards.
- **Science labs:** candidates where you invent a way of finding something out: Archimedes' crown, Snow's cholera map, Lind's scurvy trial.
