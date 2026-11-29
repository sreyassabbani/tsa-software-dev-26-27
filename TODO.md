# TODO

Known gaps, each with the test that proves it's done.

## Secret Messages, the first lab

The meetup lab starts at `/labs/secret-messages`. Its archive links to Challenges and the deeper telegram exercise at `/labs/telegram`. The remaining items below concern the telegram exercise. There, a learner goes from the open beat through invent (with custom message input and live measurements), the full-screen crux beat on every break, repair, the reveal beat (archival public-domain images + `"Yours"` vs. `"Theirs"` comparison), the predecessor card, and the cited life step, with persistent one-time pad reuse history and device `Continue` / `Start fresh` (+ `Undo`). Attacks run in a Web Worker. Still open:

- **Check the opening's facts.** `labs/secret-messages/open.ts` records `openCitations` for The National Archives Source 6 (`SP 53/22, f.1`) and Lasry et al. (2023, *Cryptologia* 47(2), pp. 101–202), but both URLs block automated fetches, so a human still has to confirm the lines directly in a browser.
  - **Done when:** a teammate confirms each caption against those pages in a browser and records any final page/section edits next to it.
- **Phone timing.** Under 4× CPU throttling in headless Chrome (`390×844`), the slowest substitution crack started animating in 52 ms and finished in 4.9 s; physical testing on the oldest demo phone is still open.
  - **Done when:** the attack starts animating within one second on the oldest phone we'll demo on.

## The workbenches give away the answer

**Status, 2026-11-29:** Shorter Messages presets have been removed. Torn QR starts each added check bit with nothing selected, and its row-and-column preset was removed. Telegram's block menu has been replaced by a blank page: a sentence, or the first words scrambled by hand, read back by the engine in `labs/secret-messages/rule*.ts`.

- **Finish the by-hand screen.** Done for several examples (each check can ask for one more word, and the words and answer survive a reload) and for sending every rule the engine infers. What is left: a learner can't enter separate examples side by side (up to four were planned), and a letter table assumes unseen letters stay as they are, which the screen says, instead of asking what they become.
  - **Done when:** the team decides whether growing one example is enough, and whether unseen letters must be filled in before sending; the screen and a test match the decision.

Found on 2026-11-27 in the *First Phase Roadmap Failure Analysis* thread, then left in place: the fix built a new meetup route and kept the telegram workbench "as a deeper exercise", and the other three labs copied its pattern. Every workbench still offers the historical methods as buttons:

- **Telegram:** fixed. The first screen is a blank page (words, or a few words scrambled by hand). What is left is under "Telegram: names the learner can see too early".
- **Torn QR:** "Repeat every bit", "Check rows and columns" and preset check-bit coverage that builds Hamming(7,4) in three taps.
- **Shorter Messages:** "Fixed 3-bit codes", "Short codes for common letters" and "Join the rarest letters", which is Huffman's algorithm on a button.
- **Fair Elections:** a menu of the five named rules (plurality, Borda, runoff, head-to-head, approval).
- **Pick the tool (`/mix`):** a menu of named tools, scored.

- **Plan:** [Invent in your own words](docs/invent-in-your-words.md) replaces the menus with a blank page: the learner's own words or a worked example, read back by the engine.
- **Done when:** for each lab, a first-time learner's first screen offers only raw moves (edit a letter's mapping, choose which bits a new bit checks, type a code per letter, write their own counting rule), no visible label names a method or a family, the method's name first appears in the reveal, and failure screens show evidence without the repair. A reviewer who has not seen the lab can't finish it by picking the most sophisticated-sounding option.

## Serving at the judging table

- **What:** a standalone LAN production server (`bun run serve`, `scripts/serve.mjs`) for the built app, run on the MacBook.
- **Done when:**
  - `bun run serve` runs on the MacBook on battery, on the network we bring (a hotspot or travel router; see [demo.md](docs/software-dev/demo.md));
  - the phone and iPad reach it over that network;
  - with the network off, the installed app on each device runs the whole lab, and the MacBook alone can run it too.

## Offline install

- **What:** the app installs to a phone's home screen and works with no network. Start it early: the caching approach decides how routes render.
- **Done when:**
  - a production build loads `/` and `/dev` in a headless browser with the network off, after one online visit;
  - served with `bun run phone` (HTTPS over our tailnet), installed on an iPhone with Add to Home Screen, and in airplane mode the app cold-launches full screen and a lab runs end to end.

## The adversary's art

- **What:** a teammate draws the character to replace `AdversaryMark`.
- **Done when:** five people outside the team react well to the drawing. If they don't, the geometric mark stays.

## Narration

- **What:** the team records narration for each reveal beat.
- **Done when:** the audio stays synced with the scenes, and the captions match it word for word.

## Translator service

- **What:** `app/translator/client.ts` fixes the contract and always answers `unavailable: no-model`. Build the server route and adapters in [invent in your own words](docs/invent-in-your-words.md#the-translator-service).
- **Done when:**
  - `translate` returns only readings that the lab's `createRule` accepts, merged by behavior, and never any model-written text;
  - `bun run eval:translator` passes on at least one adapter;
  - with no key or no network, the by-hand way in works and the screen says why.

## Telegram: leftovers from the block menu

- **What:** the screens send a `Rule`, but the engine still exports `blocks`, `createInvention` and `CipherStep`, now used only by tests and by the migration of old saved drafts (`ruleFromSteps`). The engine's `Lab` contract also still requires `blocks`.
- **Done when:** `blocks` and `createInvention` are gone, and the old step type lives only beside the draft migration.

## Telegram: names the learner can see too early

- **What:** the full-screen crux beat (`labs/secret-messages/crux.ts`) shows "Spartan scytale", "Primer" and "decoys" before the reveal, and two technique names in `arsenal.ts` ("Removing decoys", "Guessing the starting key") appear in failure panels.
- **Done when:** a test over every evidence kind finds no historical method name and no undefined term in the crux captions or technique names.

## Telegram: rules no attack can reach

From 1883 the adversary undoes the known steps and aims an older attack at one bigger secret (`labs/secret-messages/stacked.ts`). These rules still survive every era although history could read them:

- a key that carries on with the scrambled letters (only the starting word is really unknown);
- rows or extra letters done before a long repeating word (14 letters), and extra letters done before a key that carries on with the message after a short word (KEY);
- letters moved by their place before a key that carries on with the message, or before an unpatterned table;
- an unpatterned table followed by two steps that are rows or extra letters, when one of them is extra letters;
- two repeating words whose joint cycle is long (KEY then LEMON), where counting gets a few letters wrong;
- two different kinds of big secret together, such as a repeating word and then an unpatterned table.

- **Done when:** a test shows each rule broken in some era, and a random key used once still survives them all.
