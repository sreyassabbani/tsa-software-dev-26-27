# TSA Software Development 2026–27

Our entry for the TSA High School Software Development event ([prompt](SOFTWARE_DEV_PROMPT.md)).

**Where it stands:** the proposed lead concept is **REFRAME** (working name). Learners invent the idea behind something they use every day, such as a cipher, a QR code's error correction or a voting rule. An adversary attacks the invention with real data, using only the attacks known in its era. The app then tells learners who in history invented the same thing and shows where it runs now. The fallback is **Proof**, a rated debugging trainer. Its six-puzzle [prototype](prototype/index.html) is on `main` and its app foundation is on `feat/app-foundation`.

- How it's judged, and where the 160 points are: [docs/software-dev/README.md](docs/software-dev/README.md)
- The concept, the labs and the release plan: [docs/roadmap.md](docs/roadmap.md)
- What we're building, and the architecture: [docs/software-dev/spec.md](docs/software-dev/spec.md)
- How we build: [AGENTS.md](AGENTS.md); known gaps: [TODO.md](TODO.md)
- All docs: [docs/](docs/README.md)

## Run it

```sh
devenv shell -- bun install
devenv shell -- bun run dev    # http://127.0.0.1:3000; /dev is the component gallery
devenv shell -- bun run ci     # lint, type check, engine tests, production build
```

## Code tour

Start in [`engine/`](engine). It's the part judges will ask about, and every module has a test beside it.

| File | What it does |
| --- | --- |
| [`engine/adversary.ts`](engine/adversary.ts) | The adversary's arsenal: attacks dated to their first publication, tried oldest first, limited to the current era |
| [`engine/search.ts`](engine/search.ts) | Finding the smallest failure first, and hill-climbing when there are too many cases to try |
| [`engine/recognition.ts`](engine/recognition.ts) | Naming what a learner invented, by how it behaves |
| [`engine/counting.ts`](engine/counting.ts) | Counts, rankings and the index of coincidence |
| [`engine/timeline.ts`](engine/timeline.ts) | The three cinematic beats, with time limits enforced in code |
| [`engine/flow.ts`](engine/flow.ts) | Every lab's order of steps, as an explicit state machine |
| [`engine/lab.ts`](engine/lab.ts) | The contract each lab implements |
| [`engine/random.ts`](engine/random.ts) | Seeded randomness, so every attack can be replayed exactly |
