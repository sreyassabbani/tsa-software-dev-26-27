# TSA Software Development 2026–27

Our entry for the TSA High School Software Development event ([prompt](SOFTWARE_DEV_PROMPT.md)).

**Where it stands:** Reframe lets you write how you'd solve an everyday problem in one plain sentence, then watch that sentence run on data you can see. Snag, the app's critic, looks for a case where your idea goes wrong. You fix it, and only then learn who had the same idea first.

The lab we show is **"Where should we eat?"** (Fair Elections). Seven friends rank three restaurants. You say how they should decide. The engine reads your sentence back as numbered steps and plays them on the ballots. Then it shows you a new group where your rule upsets most of the friends. Every group you've seen stays as a check that reruns after each change. It ends with your rule, unchanged, counting the real 2016 American League Cy Young ballots. The start page offers seven everyday questions, each opening a map of its field; five more labs are being built now (see the plan).

- What we're building now, and what's cut: [docs/plan.md](docs/plan.md); how the lab should feel: [docs/interaction.md](docs/interaction.md)
- How it's judged, and where the 160 points are: [docs/software-dev/README.md](docs/software-dev/README.md)
- The concept, the labs and the release plan: [docs/roadmap.md](docs/roadmap.md)
- What we're building, and the architecture: [docs/software-dev/spec.md](docs/software-dev/spec.md)
- How we build: [AGENTS.md](AGENTS.md); known gaps: [TODO.md](TODO.md); what we test and the latest results: [test report](docs/software-dev/test-report.md)
- All docs: [docs/](docs/README.md)

## Getting started

1. Install [Nix with devenv](https://devenv.sh/getting-started/), or just Node 24 and [Bun](https://bun.sh) (then drop `devenv shell --` from the commands below).
2. `devenv shell -- bun install`, then `devenv shell -- bun run dev` and open http://127.0.0.1:3000. `/dev` is the component gallery.
3. Optional: sign in to [OpenCode](https://opencode.ai) with an OpenAI account so new sentences are read live by GPT-6.1 Terra. Without it, the labs use their rehearsed sentences and the by-hand route.
4. To build a lab, read [docs/lab-playbook.md](docs/lab-playbook.md) and take an issue from [docs/plan.md](docs/plan.md). The playbook's prompts work in Claude Code or Codex.

```sh
devenv shell -- bun run ci              # lint, type check, tests, production build
devenv shell -- bun run check:offline   # build, then walk the labs offline in Chromium
devenv shell -- bun run serve           # production LAN server for the judging table
devenv shell -- bun run phone           # HTTPS on our tailnet so a phone can install it
```

## Code tour

Start in [`engine/`](engine), then open any lab folder in [`labs/`](labs). Every core module is pure TypeScript with a test beside it, small enough to explain cold in 60 seconds.

### The dinner lab, file by file (`labs/fair-elections/`)

| File | What it does |
| --- | --- |
| [`dinner.ts`](labs/fair-elections/dinner.ts) | The seven made-up friends' ballots, chosen so the obvious rules disagree |
| [`rule.ts`](labs/fair-elections/rule.ts), [`rule-create.ts`](labs/fair-elections/rule-create.ts) | The small rule language a sentence becomes, and the constructor that rejects an incomplete rule with a reason |
| [`evaluate.ts`](labs/fair-elections/evaluate.ts) | The interpreter: runs any rule and keeps every count it made, so the screen can replay it |
| [`describe.ts`](labs/fair-elections/describe.ts) | Turns a checked rule back into numbered plain steps. The read-back comes from here, never from model text |
| [`readings.ts`](labs/fair-elections/readings.ts) | When a sentence could mean two rules, keeps both only if they behave differently |
| [`arsenal.ts`](labs/fair-elections/arsenal.ts), [`dinner-objection.ts`](labs/fair-elections/dinner-objection.ts) | Searches for the smallest group of ballots where the learner's rule draws an objection |
| [`checks.ts`](labs/fair-elections/checks.ts) | Keeps every objection as a check that reruns after each change to the rule |
| [`families.ts`](labs/fair-elections/families.ts) | Recognizes a historical method by the winners it picks, not by its wording |
| [`cy-young-2016.ts`](labs/fair-elections/cy-young-2016.ts), [`ballot-flip.ts`](labs/fair-elections/ballot-flip.ts) | The 30 published ballots, and the fewest swaps that would change a rule's winner |

The sentence-to-rule step is in [`app/translator/`](app/translator). A model only proposes a rule; [`engine/translation.ts`](engine/translation.ts) and `rule-create.ts` check it, and rehearsed sentences work offline from [`demo-cache.json`](app/translator/demo-cache.json).

### Shared engine (`engine/`)

| File | What it does |
| --- | --- |
| [`engine/adversary.ts`](engine/adversary.ts) | The adversary's arsenal: attacks dated to their first publication, tried oldest first, limited to the current era |
| [`engine/search.ts`](engine/search.ts) | Finding the smallest failure first, and hill-climbing when there are too many cases to try |
| [`engine/recognition.ts`](engine/recognition.ts) | Naming what a learner invented, by how it behaves (`recognize` and `compareBehavior`) |
| [`engine/counting.ts`](engine/counting.ts) | Counts, rankings and the index of coincidence |
| [`engine/timeline.ts`](engine/timeline.ts) | The three cinematic beats (`open`, `crux`, `reveal`), with time limits enforced in code |
| [`engine/flow.ts`](engine/flow.ts) | Every lab's order of steps, as an explicit state machine |
| [`engine/lab.ts`](engine/lab.ts) | The contract each lab implements |
| [`engine/random.ts`](engine/random.ts) | Seeded randomness, so every attack can be replayed exactly |
| [`engine/translation.ts`](engine/translation.ts) | The only replies a language model may give, checked before the app uses them |

### Labs & modes (`labs/`)

| Folder | Route | Algorithms judges can inspect |
| --- | --- | --- |
| [`labs/secret-messages/`](labs/secret-messages) | `/labs/secret-messages`, `/labs/telegram` | Meetup key delivery, substitution frequency + quadgram hill-climbing (Al-Kindi), Kasiski repeating-key cracker (1863), autokey primer recovery (1925), rule grammar and interpreter with a friend check, inference from a hand-scrambled example, captured instructions (Kerckhoffs, 1883), one-time pad reuse history, crux & archival reveal timelines |
| [`labs/torn-qr/`](labs/torn-qr) | `/labs/torn-qr` | 4-bit codeword encoder, minimum Hamming distance (`d_min`), nearest-neighbor decoder, exhaustive 1-bit (`1947`) and 2-bit (`1960`) flip search, behavioral Hamming(7,4) recognition |
| [`labs/shorter-messages/`](labs/shorter-messages) | `/labs/shorter-messages` | Sardinas–Patterson unique decodability test + shortest-collision BFS witness finder, bottom-up Huffman tree builder (1952) |
| [`labs/fair-elections/`](labs/fair-elections) | `/labs/fair-elections` | Ranked-ballot interpreter (Plurality, weighted Borda, IRV, Condorcet/Copeland, Approval), Burlington 2009 8,980-ballot race, smallest-first Condorcet & Arrow spoiler paradox search, class ranked vote |
| [`labs/school-match/`](labs/school-match) | `/labs/school-match` | Stable matching evaluator, blocking-pair detector (Gale & Shapley 1962), strategic manipulation search (NYC match 2005) |
| [`labs/secrets-in-public/`](labs/secrets-in-public) | `/labs/secrets-in-public` | Public-channel key agreement (`BigInt` modular exponentiation), invertible-math & small-clock discrete-log attacks (Diffie–Hellman 1976 / GCHQ) |
| [`labs/ranking-web/`](labs/ranking-web) | `/labs/ranking-web` | Link-flow power iteration with damping (Page & Brin 1998), fake-link spam ring & closed-loop sink attacks |
| [`labs/versus/`](labs/versus) | `/versus` | Judge vs. Judge pass-and-play & offline share-code cipher duel |
| [`labs/pathways/`](labs/pathways) | (home page content) | Everyday doors into each lab and the branches after it; `checkPathway` rejects a door that names its method |
