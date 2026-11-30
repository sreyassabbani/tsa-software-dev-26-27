# REFRAME: spec

Draft. REFRAME is a working name; naming comes last (see [principles](../principles.md)). The concept, the full lab list and the reasoning behind both are in the [roadmap](../roadmap.md).

## The claim

Students learn every tool as the answer to a question they never got to ask, so the tool doesn't come to mind when the question shows up again. REFRAME gives them the question first. They invent an answer, an engine attacks it, and they repair it. Then they meet the person in history who invented the same thing and find where it runs in their own life.

## One engine, every lab

Each lab implements one contract, `Lab` in [`engine/lab.ts`](../../engine/lab.ts). A lab defines its invention as plain data, plus a function that runs it. Everything else comes from the shared engine:

| Part | What it does | Example (Secret Messages) |
| --- | --- | --- |
| `question` | what the learner answers by inventing | "Make a cipher nobody can read." |
| `grammar` | what an invention can be, as data the engine validates and runs. Never shown as a menu: learners reach it through their own words or a worked example ([design](../invent-in-your-words.md)) | replace each letter (from a table, or shifted by an amount), reorder, add decoys, several symbols for one letter |
| `arsenal` | the adversary's attacks, each dated to its first publication | letter counting (800s), Kasiski (1863) |
| `firstEra` | the year the adversary starts in | 1586 |
| `measure` | what the invention costs or achieves, on real data | key length; message length |
| `families` | historical methods, recognized by *behavior*, most specific first | "Bellaso's cipher, 1553" |
| `open`, `crux`, `reveal` | the three cinematic beats; `crux` and `reveal` are built from the learner's own invention | Mary's letters; your letter count; Bellaso's page beside your key |
| `life` | where the method that won runs today, and a real thing to try | https pages; your chats |

The adversary tries every technique known in the current era, oldest first. It returns the **smallest concrete failure**, or "survived" along with the next threat history produced ([`engine/adversary.ts`](../../engine/adversary.ts)).

**Recognition is by behavior, not by how the invention was described.** A learner who describes a swap on top of a shift still built a single-alphabet cipher, because each letter always maps to the same symbol. The engine measures that, so creative combinations are judged by what they do. When the behavior matches no method in the library, the app says so honestly: "We don't know of anyone who used exactly this. Here's how it holds up."

**The attack is the scaffold.** Research on learning by inventing finds students rarely invent working methods without support. Here the support is the specific failure the adversary found: "your most common symbol is probably E," or "your code can't tell `EE` from `I`." It points at what to fix without giving the answer.

## Labs for Georgia State

### Secret Messages (first build, and the demo)

The meetup comes first. The friend decodes both signals using the learner’s private key, and the interceptor compares the outgoing notes. The learner revises, compares their key with Mary’s chart, then makes two decisions in an unlabeled recap challenge. The comparison stays hidden until both decisions and reasons are recorded.

#### Telegram (the lead demo)

- **Invent:** in the learner's own words, or by scrambling the first words by hand. The engine reads it back, shows both readings if there are two, and checks the friend can undo it. No method is offered or named before the reveal.
- **Real text:** the 1917 Zimmermann telegram in English, about 300 letters. It's always the starting message; the lab never opens on a short sample. Learners can also type their own message, but the adversary refuses one too short to count and says why, so a cipher can never "survive" just by being short.
- **Attacks, picked by the cipher's measured behavior:**
  - single-alphabet ciphers: letter frequency, then hill-climbing on four-letter-sequence statistics;
  - repeating-key ciphers: Kasiski's repeated chunks and the index of coincidence to find the key length, then frequency analysis per column;
  - key as long as the message and never reused: no attack, and the app explains why.
- **Recognizes:**
  - the Caesar shift;
  - single-alphabet substitution (Al-Kindi's target);
  - Bellaso's repeating key (1553, credited to Vigenère);
  - autokey (the cipher Vigenère actually invented, 1586);
  - homophonic substitution (the Great Cipher of Louis XIV, unread for about 200 years);
  - transposition;
  - the one-time pad.
- **Life:** every https page and encrypted chats, in plain words (browsers dropped the lock icon). That leads to Secrets in Public at Nationals.

### Torn QR Codes

- **Invent:** describe what gets sent for a 4-bit message, or write it out for a few messages. Extra bits can copy a bit, check a group of bits, or follow any rule over the four.
- **Attack:** flip every single bit, then every pair of bits, and show the first error the scheme misses or "fixes" wrong.
- **Recognizes:** repetition code, single parity (detects but can't fix), row-and-column parity (CS Unplugged's card trick), Hamming(7,4).
- **Measure:** bits sent per bit of message.
- **Life:** the camera scans a real QR code that the learner has scribbled over. Real QR codes use Reed–Solomon codes, a stronger relative of what they built, and the app says that plainly.

### Shorter Messages

- **Invent:** type a 0/1 code for each letter. No preset tables.
- **Attack:**
  - the Sardinas–Patterson test, which finds the shortest message that two different texts would both produce;
  - length measured on real English text.
- **Recognizes:** fixed length (like ASCII), frequency-ordered (like Morse, 1840s), prefix-free, optimal (Huffman, 1952).
- **Life:** compress your own pasted text, and see the zip and image formats that use Huffman codes.

### Fair Elections

- **Invent:** describe a counting rule in words: points for places, rounds that remove someone, one-on-one comparisons, tie-breaks.
- **Real data:** a reconstructed three-finalist profile from the published Burlington, Vermont, 2009 round counts (8,980 ballots in the original race). Say "reconstructed" whenever it's shown.
- **Attack:** search small sets of ballots for the classic failures:
  - a candidate who beats everyone head-to-head still loses;
  - ranking a candidate *higher* makes them lose;
  - a spoiler candidate changes the winner.
- **Recognizes:** plurality, Borda, instant runoff, Condorcet/Copeland, approval.
- **Life:** class mode runs a real ranked class vote through everyone's rules.

## Screens (phone, vertical)

1. **Home:** the lab cards, the Toolkit and Challenges, plus **Continue** when a lab is in progress and **Start fresh**, which clears this device's progress for the next person (with Undo). The first tap opens the meetup workbench. At the judging table the phone starts at the meetup workbench.
2. **Open beat:** full screen, up to 10 seconds, captions on, tap to skip.
3. **Workbench:** a blank way in (your words, or an example worked by hand), the engine's reading of it, and a live preview (your encrypted message, your code, your rule's winner).
4. **Attack:** the adversary's line and the attack working on screen: letters being counted, bits flipping, ballots tallying. When it breaks you, the **crux beat** (up to 8 seconds) plays full screen, then holds on the smallest failure.
5. **Predecessor card:** "You just invented ___ (year, person)," with your invention beside theirs.
6. **Reveal beat:** full screen and vertical, up to 75 seconds, built from the learner's own invention. Tap to pause, captions always on.
7. **Life:** the real-world try (scan a QR code, compress your text, the class vote).
8. **Toolkit:** each invention with its predecessor and the attack that beat it.
9. **Challenges:** a mixed problem; pick a tool from your Toolkit, or "none fits."

## Features and the points they earn

| Feature | Rating-form line |
| --- | --- |
| Attack engines: frequency analysis with hill-climbing, Kasiski and index of coincidence, every-bit-flip search, Sardinas–Patterson, paradox search over ballots | Complexity, Coding Explanation |
| The era-locked adversary: history sets the difficulty | Creativity, Complexity |
| Recognizer that matches behavior on a test suite | Complexity, Creativity |
| Rule grammar, interpreter, undo check and inference from a worked example; a translator whose output the engine verifies, with an eval set | Complexity, Coding Explanation, Resources and AI Reflection |
| Huffman builder (priority queue), Hamming syndrome decoder, voting-rule interpreter | Complexity, Coding Explanation |
| Cinematic beats generated from the learner's invention, with time limits enforced in code | Creativity, Technical Skill |
| The lab flow as an explicit state machine, and the Toolkit | Technical Skill (flow) |
| Challenges that mix tools | benefit; the inert-knowledge claim |
| Judge vs. judge, class mode | end-user applications |
| Installable offline web app | Technical Skill; the no-Wi-Fi rule |
| Real data: the Zimmermann telegram, Burlington ballots, English letter frequencies | Creativity, Organization and Knowledge |

## Code judges might pick

Each module stays small, pure and commented, and is listed in the root README's code tour.

**Built:**
- `engine/adversary.ts`: the era-locked arsenal.
- `engine/search.ts`: smallest failure first, and hill-climbing.
- `engine/counting.ts`: counts and the index of coincidence.
- `engine/recognition.ts`: recognition by behavior.
- `engine/timeline.ts`: cinematic beats and their time limits.
- `engine/flow.ts`: the lab state machine.
- `engine/random.ts`: seeded randomness.

**Built with the labs:** the substitution and periodic crackers, Sardinas–Patterson, the Huffman builder, the Hamming decoder, the voting rules and the paradox search.

**Built for inventing in your own words** (Secret Messages): the rule grammar and its checking constructor (`rule-create.ts`), the interpreter and the friend check (`rule-run.ts`, `friend.ts`), inference from a worked example (`infer.ts`), and the 1883 captured instructions (`instructions.ts`).

**Built for the Telegram invent screen** (`app/labs/secret-messages/`): the screen's states (`invent-state.ts`), edits to the learner's own steps (`rule-edit.ts`) and saved-draft migration (`saved-draft.ts`).

**Built for the translator** (`app/translator/adapters/`): the model adapters (Anthropic API, OpenCode, Claude CLI, Codex CLI) tried in order by `chain.ts`. The CLI and server adapters assume a POSIX host such as the judging MacBook. See the [build order](../invent-in-your-words.md#build-order).

## Architecture

**Stack:**
- TanStack Start (React 19) on Vite 8, with Tailwind CSS 4.
- Base UI primitives.
- TypeScript in strict mode.
- Bun for installs and tests, and Biome for formatting and linting.
- The project's dev environment pins Node 24 and Bun.
- TanStack Start leaves room for one server function, the translator, so no key or CLI ever reaches the browser.

**Layers.** Each layer depends only on the ones above it:

| Layer | Folder | What's in it | Status |
| --- | --- | --- | --- |
| Engine | `engine/` | pure TypeScript with no React, DOM, clock or network: seeded randomness, counting, search, recognition, the adversary, timelines, the lab flow, the lab contract | built, with tests |
| Interface primitives | `components/ui/` | Button | built |
| Product primitives | `components/stage/` | screen, glyphs, tally, adversary mark and line, failure panel, predecessor card, scene player | built |
| Labs | `labs/` | one folder per lab: its invention, attacks, families and beats, built on the contract | the four State labs built |
| App | `app/` | routes: home, the labs, Toolkit, challenges, judge vs. judge, and the component gallery at `/dev`; lab screens in `app/labs/` | built |

**Run it:**
```sh
devenv shell -- bun install
devenv shell -- bun run dev    # http://127.0.0.1:3000; add --host to look at it on a phone (no offline mode)
devenv shell -- bun run phone  # the production build over HTTPS on our tailnet, so a phone can install it and run offline
devenv shell -- bun run ci     # lint, type check, engine tests, production build
```

## Next build

Inventing in your own words, in the order in [the design](../invent-in-your-words.md#build-order).

## Not in the product

- AI chat or AI grading. The core has to be code we can explain, and it has to run offline. The only AI feature is the translator, which turns a learner's sentence into a program the engine verifies; model text never reaches the screen.
- AI-generated lessons, faces or voices.
- Accounts, sign-up and a server, including a pretend shared account. Progress stays on the device, which already feels like "yours" with nothing to log in to. A fake login is staged interface, and a judge who asks "is that a real account?" would catch it.
- Leaderboards and ratings.

## Risks

- **A blank page stalls people:** a hint may move a learner one step from where they are, never to the destination, and the by-hand path gives a concrete start. Every lab's first invention has to be natural ("send it three times," "swap letters"), and the attack drives the next one.
- **The translator misreads:** the learner sees what the engine will do and confirms it, two readings are shown side by side, and an eval set of learner phrasings checks each model.
- **Short messages break the cracker:** keep the real text to at least 300 letters. The message constructor refuses anything too short to count, so the attack can't quietly fail on one.
- **Recognition is wrong:** fix the test suites, and allow "not in our library."
- **Politics in Fair Elections:** Burlington 2009 is local and old. Show the rules, not the parties.
- **Accuracy:** every date, name and number on screen needs a primary source. The roadmap marks what's still unverified.
