# REFRAME: spec

Draft. REFRAME is a working name; naming comes last (see [principles](../principles.md)). The concept, the full lab list and the reasoning behind both are in the [roadmap](../roadmap.md).

## The claim

Students learn every tool as the answer to a question they never got to ask, so the tool doesn't come to mind when the question shows up again. REFRAME gives them the question first. They invent an answer, an engine attacks it, and they repair it. Then they meet the person in history who invented the same thing and find where it runs in their own life.

## One engine, every lab

Each lab implements one contract, `Lab` in [`engine/lab.ts`](../../engine/lab.ts). A lab defines its invention as plain data, plus a function that runs it. Everything else comes from the shared engine:

| Part | What it does | Example (Secret Messages) |
| --- | --- | --- |
| `question` | what the learner answers by inventing | "Make a cipher nobody can read." |
| `blocks` | the pieces a learner invents with | swap letters, shift, keyword shift, scramble order, decoys, several symbols for one letter |
| `arsenal` | the adversary's attacks, each dated to its first publication | letter counting (800s), Kasiski (1863) |
| `firstEra` | the year the adversary starts in | 1586 |
| `measure` | what the invention costs or achieves, on real data | key length; message length |
| `families` | historical methods, recognized by *behavior*, most specific first | "Bellaso's cipher, 1553" |
| `open`, `crux`, `reveal` | the three cinematic beats; `crux` and `reveal` are built from the learner's own invention | Mary's letters; your letter count; Bellaso's page beside your key |
| `life` | where the method that won runs today, and a real thing to try | https pages; your chats |

The adversary tries every technique known in the current era, oldest first. It returns the **smallest concrete failure**, or "survived" along with the next threat history produced ([`engine/adversary.ts`](../../engine/adversary.ts)).

**Recognition is by behavior, not by which blocks were used.** A learner who stacks a swap on top of a shift still built a single-alphabet cipher, because each letter always maps to the same symbol. The engine measures that, so creative combinations are judged by what they do. When the behavior matches no method in the library, the app says so honestly: "We don't know of anyone who used exactly this. Here's how it holds up."

**The attack is the scaffold.** Research on learning by inventing finds students rarely invent working methods without support. Here the support is the specific failure the adversary found: "your most common symbol is probably E," or "your code can't tell `EE` from `I`." It points at what to fix without giving the answer.

## Labs for Georgia State

### Secret Messages (first build, and the demo)

The first screen is the two-note meetup. The friend decodes both signals using the learner’s private key. The interceptor compares the outgoing notes. The learner can revise and resend, compare their key with Mary’s chart, and pick an unlabeled phone challenge. Dinner for one uses an editable story and a previously published card.

#### Optional telegram workbench

- **Blocks:** substitute letters, shift by n, shift by a repeating keyword, use the previous letter as the key (autokey), scramble positions, insert decoys, several symbols for common letters.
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

- **Blocks:** repeat bits, add a check bit over bits you choose, add a checksum.
- **Attack:** flip every single bit, then every pair of bits, and show the first error the scheme misses or "fixes" wrong.
- **Recognizes:** repetition code, single parity (detects but can't fix), row-and-column parity (CS Unplugged's card trick), Hamming(7,4).
- **Measure:** bits sent per bit of message.
- **Life:** the camera scans a real QR code that the learner has scribbled over. Real QR codes use Reed–Solomon codes, a stronger relative of what they built, and the app says that plainly.

### Shorter Messages

- **Blocks:** assign a dot-dash (or 0/1) code to each letter.
- **Attack:**
  - the Sardinas–Patterson test, which finds the shortest message that two different texts would both produce;
  - length measured on real English text.
- **Recognizes:** fixed length (like ASCII), frequency-ordered (like Morse, 1840s), prefix-free, optimal (Huffman, 1952).
- **Life:** compress your own pasted text, and see the zip and image formats that use Huffman codes.

### Fair Elections

- **Blocks:** points per rank, eliminate the last place and recount, head-to-head comparisons, approval.
- **Real data:** Burlington, Vermont, 2009, with 8,980 ranked ballots. Download the raw file and verify the totals.
- **Attack:** search small sets of ballots for the classic failures:
  - a candidate who beats everyone head-to-head still loses;
  - ranking a candidate *higher* makes them lose;
  - a spoiler candidate changes the winner.
- **Recognizes:** plurality, Borda, instant runoff, Condorcet/Copeland, approval.
- **Life:** class mode runs a real ranked class vote through everyone's rules.

## Screens (phone, vertical)

1. **Home:** the lab cards, the Toolkit and Challenges, plus **Continue** when a lab is in progress and **Start fresh**, which clears this device's progress for the next person (with Undo). The first tap opens the meetup workbench. At the judging table the phone starts at the meetup workbench.
2. **Open beat:** full screen, up to 10 seconds, captions on, tap to skip.
3. **Workbench:** your invention at the top, blocks in a tray at the bottom, a live preview in the middle (your encrypted message, your code, your rule's winner).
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

**Planned with the labs:** the substitution and periodic crackers, Sardinas–Patterson, the Huffman builder, the Hamming decoder, the voting rules and the paradox search.

## Architecture

**Stack:**
- TanStack Start (React 19) on Vite 8, with Tailwind CSS 4.
- Base UI primitives.
- TypeScript in strict mode.
- Bun for installs and tests, and Biome for formatting and linting.
- The project's dev environment pins Node 24 and Bun.
- TanStack Start leaves room for one server function, the optional AI translator, so the API key never reaches the browser.

**Layers.** Each layer depends only on the ones above it:

| Layer | Folder | What's in it | Status |
| --- | --- | --- | --- |
| Engine | `engine/` | pure TypeScript with no React, DOM, clock or network: seeded randomness, counting, search, recognition, the adversary, timelines, the lab flow, the lab contract | built, with tests |
| Interface primitives | `components/ui/` | Button | built |
| Product primitives | `components/stage/` | screen, glyphs, tally, adversary mark and line, block tray, failure panel, predecessor card, scene player | built |
| Labs | `labs/` | one folder per lab: its invention, attacks, families and beats, built on the contract | Secret Messages engine built |
| App | `app/` | routes: home, a lab route, and the component gallery at `/dev`; lab screens in `app/labs/` | home, gallery and Secret Messages built |

**Run it:**
```sh
devenv shell -- bun install
devenv shell -- bun run dev    # http://127.0.0.1:3000; add --host to look at it on a phone (no offline mode)
devenv shell -- bun run phone  # the production build over HTTPS on our tailnet, so a phone can install it and run offline
devenv shell -- bun run ci     # lint, type check, engine tests, production build
```

## Next build: Secret Messages, in this order

The test for what comes next: does it make the first 2:20 of the [presentation](presentation.md) work better? A landing page, a sign-up flow or a component catalog doesn't.

1. **The engine half of the lab** (`labs/secret-messages/`, pure TypeScript):
   - the cipher invention as data, and the blocks;
   - a message constructor that refuses text too short to count;
   - behavior measurement: single-alphabet, periodic or aperiodic;
   - crackers, each dated to when it was published: letter counting with hill-climbing (Al-Kindi, the 800s) and Kasiski's repeated chunks (1863); the index of coincidence is Friedman's (1922), so the 1863 adversary doesn't get it;
   - recognition: families for Caesar, substitution, Bellaso, autokey and the one-time pad;
   - the Zimmermann telegram and English letter statistics, with their sources;
   - tests: round trips, cracking the telegram under known keys for every family, the right technique wins in the right era, and short messages are refused.

   This is where the Complexity and Coding Explanation points are, so it comes first.
2. **Offline install, early.** How the app caches itself shapes how routes render, so find out now, not in February. Prove it in a headless browser first, then on an iPhone (see [TODO](../../TODO.md#offline-install)).
3. **The lab on screen,** built from the existing stage primitives: open beat → workbench → attack and crux beat → repair → predecessor card → reveal beat → life. A new component comes in only when this flow needs it.
4. **Home last,** and small: lab cards, Continue and Start fresh (see [Screens](#screens-phone-vertical)). Polish it after the first playtests show where strangers get stuck.

## AI translator (online, optional)

- **What it does:** a learner types an invention in words, and Claude Opus 5.5, called from a server function with structured output, turns it into the lab's invention data.
- **The checks:**
  - the engine checks it works (decrypt(encrypt(x)) = x on the real text);
  - the learner confirms "is this what you meant?" before the adversary attacks.
- **Cost:** about 3 cents a translation (an estimate).
- **Offline or no key:** the feature switches off and says why, and the blocks still work.
- **When:** only after the four State labs work. Details in the [roadmap](../roadmap.md#ai-in-the-product).

## Not in the product

- AI chat or AI grading. The core has to be code we can explain, and it has to run offline. The only AI feature is the optional translator above, and the engine verifies its output.
- AI-generated lessons, faces or voices.
- Accounts, sign-up and a server, including a pretend shared account. Progress stays on the device, which already feels like "yours" with nothing to log in to. A fake login is staged interface, and a judge who asks "is that a real account?" would catch it.
- Leaderboards and ratings.

## Risks

- **Nobody invents anything:** if the blocks are too open, learners stall; if they're too narrow, they're just picking options. Every lab's first invention has to be natural ("send it three times," "swap letters"), and the attack drives the next one.
- **Short messages break the cracker:** keep the real text to at least 300 letters. The message constructor refuses anything too short to count, so the attack can't quietly fail on one.
- **Recognition is wrong:** fix the test suites, and allow "not in our library."
- **Politics in Fair Elections:** Burlington 2009 is local and old. Show the rules, not the parties.
- **Accuracy:** every date, name and number on screen needs a primary source. The roadmap marks what's still unverified.
