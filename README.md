# TSA Software Development 2026–27

Our entry for the TSA High School Software Development event ([prompt](SOFTWARE_DEV_PROMPT.md)).

**Where it stands:** Reframe gives learners practice using what they know in unfamiliar situations. The homepage leads from a secret meetup to two recap decisions, with a comparison after both answers. Mixed practice uses open-ended decisions about school and club situations. A separate festival task and a printable learning record support follow-up in class. [How Reframe teaches](docs/roadmap.md#how-well-know-it-works) explains how the work answers the TSA theme. The deeper labs let learners invent a rule for a cipher, an error-correcting code or a vote. The app tests that rule and connects recognizable ideas to their history.

- How it's judged, and where the 160 points are: [docs/software-dev/README.md](docs/software-dev/README.md)
- The concept, the labs and the release plan: [docs/roadmap.md](docs/roadmap.md)
- What we're building, and the architecture: [docs/software-dev/spec.md](docs/software-dev/spec.md)
- How we build: [AGENTS.md](AGENTS.md); known gaps: [TODO.md](TODO.md)
- All docs: [docs/](docs/README.md)

## Run it

```sh
devenv shell -- bun install
devenv shell -- bun run dev    # http://127.0.0.1:3000; /dev is the component gallery
devenv shell -- bun run serve  # production LAN server for the judging table
devenv shell -- bun run ci     # lint, type check, engine & lab tests, production build
```

## Code tour

Start in [`engine/`](engine), then open any lab folder in [`labs/`](labs). Every core module is pure TypeScript with a test beside it — built to be explainable cold in 60 seconds.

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
| [`labs/mixed-challenges/`](labs/mixed-challenges) | `/mix` | Open-ended decisions, paired records, calculated evidence, and corroborated next-problem suggestions |
