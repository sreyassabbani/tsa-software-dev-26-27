# TODO

Known gaps, each with the test that proves it's done.

## Secret Messages, the first lab

The meetup lab starts at `/labs/secret-messages`. Its archive links to Challenges and the deeper telegram exercise at `/labs/telegram`. The remaining items below concern the telegram exercise. There, a learner goes from the open beat through invent (with custom message input and live measurements), the full-screen crux beat on every break, repair, the reveal beat (archival public-domain images + `"Yours"` vs. `"Theirs"` comparison), the predecessor card, and the cited life step, with persistent one-time pad reuse history and device `Continue` / `Start fresh` (+ `Undo`). Attacks run in a Web Worker. Still open:

- **Check the opening's facts.** `labs/secret-messages/open.ts` records `openCitations` for The National Archives Source 6 (`SP 53/22, f.1`) and Lasry et al. (2023, *Cryptologia* 47(2), pp. 101–202), but both URLs block automated fetches, so a human still has to confirm the lines directly in a browser.
  - **Done when:** a teammate confirms each caption against those pages in a browser and records any final page/section edits next to it.
- **Phone timing.** Under 4× CPU throttling in headless Chrome (`390×844`), the slowest substitution crack started animating in 52 ms and finished in 4.9 s; physical testing on the oldest demo phone is still open.
  - **Done when:** the attack starts animating within one second on the oldest phone we'll demo on.

## The workbenches give away the answer

**Implementation status, 2026-11-29:** Shorter Messages presets have been removed. Torn QR now starts each added check bit with no selected coverage; its row/column preset was removed. Telegram block labels have been revised. A bounded offline Telegram rule grammar, interpreter, inverse check and example inference now exist in `labs/secret-messages/rules/`. The first by-hand panel can preview its supported readings and apply fixed shifts to the existing attack flow. The block menu has not yet been replaced. These changes do not finish the blank-page invention design below; see [the current batch](docs/software-dev/implementation-batch.md).

- **Finish the by-hand screen.** Preserve unfinished worked examples across reload, accept additional examples to resolve ambiguity, and bridge the remaining supported grammar into the attack/reveal pipeline. The initial panel previews reversal, progressive shifts and partial tables without claiming the full telegram can be attacked through them.
  - **Done when:** a learner can enter several examples, resolve distinct readings, reload without losing them, and test every supported reversible rule end to end. Unsupported cases remain explicit.

Found on 2026-11-27 in the *First Phase Roadmap Failure Analysis* thread, then left in place: the fix built a new meetup route and kept the telegram workbench "as a deeper exercise", and the other three labs copied its pattern. Every workbench still offers the historical methods as buttons:

- **Telegram:** "Repeat a keyword", "Extend the key", "Use multiple symbols", "Use a fresh pad", "Insert decoys", "Scramble positions". The repeating-key failure text explains the repair.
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

## Telegram: the screens still use blocks

- **What:** the engine accepts rules from words or a hand-scrambled example (`createRule`, `inferFromExample`, `createInventionFromRule`), but the workbench still builds `CipherStep` blocks.
- **Done when:** the workbench sends a `Rule`, and `CipherStep`, `createInvention`, `blocks` and `app/labs/secret-messages/draft.ts` are gone.

## Telegram: rules no attack can reach

From 1883 the adversary undoes the known steps and aims an older attack at one bigger secret (`labs/secret-messages/stacked.ts`). These rules still survive every era although history could read them:

- a key that carries on with the scrambled letters (only the starting word is really unknown);
- rows or extra letters done before a long repeating word (14 letters), and extra letters done before a key that carries on with the message after a short word (KEY);
- letters moved by their place before a key that carries on with the message, or before an unpatterned table;
- an unpatterned table followed by two steps that are rows or extra letters, when one of them is extra letters;
- two repeating words whose joint cycle is long (KEY then LEMON), where counting gets a few letters wrong;
- two different kinds of big secret together, such as a repeating word and then an unpatterned table.

- **Done when:** a test shows each rule broken in some era, and a random key used once still survives them all.
