# AGENTS.md

How we build this repository. It applies to teammates and to coding agents alike.

## What lives where

- `engine/`: pure TypeScript with no React, DOM, clock or network. It holds seeded randomness, counting, search, recognition, the adversary, timelines, the lab flow and the `Lab` contract. Judges pick from this code for Coding Explanation (×3), so every module has to be explainable cold in 60 seconds.
- `components/ui/`: generic primitives, such as Button.
- `components/stage/`: product primitives: Screen, glyphs, tally, the adversary, the failure panel, the predecessor card and the scene player.
- `labs/`: one folder per lab, built on `engine/lab.ts`.
- `app/`: TanStack Start routes. `/dev` is the component gallery. `app/labs/<lab>/` holds each lab's screens; its attacks run in a Web Worker.
- `offline/`: the build hook and service worker that let the installed app run with no network. `scripts/check-offline.mjs` proves it in headless Chromium.
- `docs/`: plans and decisions.
- `prototype/`: archived debugging prototype, excluded from the build and lint checks.

## Commands

```sh
devenv shell -- bun install
devenv shell -- bun run dev    # http://127.0.0.1:3000
devenv shell -- bun test       # engine and lab tests
devenv shell -- bun run ci     # lint, type check, tests, production build
devenv shell -- bun run check:offline   # build, then load it offline in Chromium (run `bunx playwright install chromium` once)
devenv shell -- bun run phone   # build, then serve it over HTTPS on our tailnet so a phone can install it
```

No Nix? Install Node 24 and Bun, then run the same commands without `devenv shell --` (devenv only provides those two).

## Rules

1. **Plan before code.** Know the purpose, what must stay true, where the responsibility ends, how it can fail, and what you are *not* doing.
2. **Make invalid states unrepresentable.**
   - Use tagged unions, not flags.
   - Constructors validate (`createTimeline`, `createArsenal`).
   - The lab flow is an explicit state machine (`engine/flow.ts`), and a bad transition returns a reason.
3. **The engine stays pure and deterministic.**
   - Randomness comes in through `createRandom(seed)`.
   - Nothing reads the clock or the network.
   - The same invention always breaks the same way.
4. **AI never goes in the engine.** It may sit at an edge, such as the translator that turns a learner's sentence into the engine's grammar, and the engine verifies whatever it produces.
5. **Tests prove invariants.** Every engine module has a `*.test.ts`. A bug fix adds a regression test.
6. **Every fact on screen has a source.** Dates, names and numbers in lab content cite a primary source in that lab's data.
7. **Small modules.** Aim for under about 150 lines. Comments say why, not what.
8. **Design follows the docs:** [principles](docs/principles.md) and [visual directions](docs/software-dev/visual.md). Sample data is always labeled as sample. One light theme everywhere (glare at the judging table); never add a dark mode to a single page.
9. **Debt goes in [TODO.md](TODO.md)** with an acceptance test, never as a silent TODO in code.
10. **Never hand the learner the answer.** No control, label, block description, preset or button may name a historical method or perform one in a single tap ("Use a fresh pad", "Join the rarest letters", "Head-to-head matchups"). Learners get raw moves (change a letter, add a bit, give a code) and build the method themselves; the method's name appears only in the reveal, after they've made it. Failure screens show the evidence, not the fix. Check every lab's first screen against this before shipping.

11. **No internal names on screen.** Words that exist only inside our code or docs ("meetup", "recap", "path", "practice", "festival", "workbench", a stage or lab-design term) never appear in the UI. Before shipping a string, ask whether a stranger who has never seen the repo would know what it means. If not, say the plain thing instead ("a note only your friend can read", not "the meetup").
12. **Labs start from life, not from topics.** Each lab opens on a concrete situation from ordinary life (seven friends picking dinner, a note past Dad), and ends with branches where the learner's own method works somewhere else. The contract is `labs/pathways/pathway.ts`; `checkPathway` must pass for everything shipped.

13. **Screens tell one story.** A button is the learner's own question ("Show me where my rule shows up in real life"), and the next screen opens by answering it ("Here's one."). Every screen's first sentence connects to what the learner just did, in their terms ("the group above", "your sentence"), never in ours: no "rule", "reading", "check", "objection" or "branch" as labels, and no slogan headings. Read the strings in order before shipping; [the dinner script](docs/software-dev/dinner-script.md) is the model.
14. **Never choose an interest for the learner.** Rule 10 keeps us from handing over a method; this keeps us from handing over a topic. The start page offers several open questions of equal weight and lets the learner pick. No single problem is the frame for the whole app.
15. **Text budget.** A heading is 8 words or fewer, a card's body is one sentence, Snag's line is 12 words or fewer. Show it (ballots, counts, a crossing-out, an icon) instead of saying it, and put anything longer behind a tap. Prefer an icon with a one- or two-word label to a sentence; icons are Lucide, or our own drawn to Lucide's grid and stroke (see visual.md). The start page's hero has three pieces of text; the illustrated question cards below it each get a title, one sentence, and the field the question leads to ("Voting theory"). A field, never a method: "Music theory", not "Euclidean rhythms".

## Picking up work

Open work lives in [GitHub issues](https://github.com/sreyassabbani/tsa-sd-26-27/issues), and [docs/plan.md](docs/plan.md) says which issues can run at the same time. If you're a person or an agent about to start one:

1. Check that nobody is assigned. If someone is, pick a different issue.
2. Assign yourself (`gh issue edit <n> --add-assignee @me`) and leave a one-line comment saying you've started, so nobody duplicates the work.
3. Edit only the paths the issue says you own. If you need to touch someone else's, comment on their issue first.
4. Close the issue with a comment that links the commit and says how you checked the "done when" line.

## Commits

Start with the subsystem: `engine: add era-locked arsenal`, `stage: scene player`, `docs: judging rounds`. Add a body only when the reason or a tradeoff matters.
