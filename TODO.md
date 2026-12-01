# TODO

Known gaps, each with the test that proves it's done.

## Secret Messages, the first lab

- **Time the note-to-Maya question with first-time visitors.** Scripted phone runs exercise the paths but cannot measure how long a stranger needs to form an idea and make a change.
  - **Done when:** first-time visitors complete the note, one change and the real-world ending on a phone in about six minutes without coaching.
- **Record map completion when there is no inventor match.** The shared completion event requires a named inventor with a year. The lab records its local completion without inventing one.
  - **Done when:** finish a backwards-note run through the browser example and confirm the secret question shows Done in the field map with no invented attribution in Your ideas.
- **Verify the held history.** Issue #46 owns the missing primary passages, table rows, the date of the letter-order attempt and more examples of these ideas in use.
  - **Done when:** check each claim against the original and run each added real-world example forward and back with the learner's own steps.

The Secret Messages opening starts at `/labs/secret-messages` and links to the deeper telegram exercise at `/labs/telegram`. There, a learner goes from the open beat through invent (with custom message input and live measurements), the full-screen crux beat on every break, repair, the reveal beat (archival public-domain images + `"Yours"` vs. `"Theirs"` comparison), the predecessor card, and the cited life step, with persistent one-time pad reuse history and device `Continue` / `Start fresh` (+ `Undo`). Attacks run in a Web Worker. Still open:

- **Check the opening's facts.** `labs/secret-messages/open.ts` records `openCitations` for The National Archives Source 6 (`SP 53/22, f.1`) and Lasry et al. (2023, *Cryptologia* 47(2), pp. 101–202), but both URLs block automated fetches, so a human still has to confirm the lines directly in a browser.
  - **Done when:** a teammate confirms each caption against those pages in a browser and records any final page/section edits next to it.
- **Phone timing.** Under 4× CPU throttling in headless Chrome (`390×844`), the slowest substitution crack started animating in 52 ms and finished in 4.9 s; physical testing on the oldest demo phone is still open.
  - **Done when:** the attack starts animating within one second on the oldest phone we'll demo on.

## Starting labs from raw moves

**Status, 2026-11-29:** Shorter Messages presets have been removed. Torn QR now starts from a blank page (the learner’s words or messages worked by hand), with no blocks. Telegram's block menu has been replaced by a blank page: a sentence, or the first words scrambled by hand, read back by the engine in `labs/secret-messages/rule*.ts`.

- **Finish the by-hand screen.** The learner can grow a worked phrase over multiple attempts and add up to three more separate examples. Explicit `"Keep them as they are"` handling for unseen letters is in place. Remaining: manual usability check with students or judges.
- **Fair Elections:** `"last-places"` was removed from `authoringOptions` so the by-hand composer builds counting rules in smaller steps (`app/labs/fair-elections/step-editor.tsx`). Legacy drafts using `"last-places"` still load.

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

- **What:** the server route and checked readings are in place for Telegram, Torn QR, and Fair Elections. The LAN and phone commands serve the endpoint from the production build. Rehearsed sentences work with its built-in readings, and the host can opt into a configured live adapter. [Translator design and eval results](docs/invent-in-your-words.md#the-translator-service).
- **Done when:** a physical phone can translate a rehearsed sentence over the judging network. Disconnect and use the by-hand path. Repeat the model eval under the final adapter settings before reporting those settings' accuracy or latency. [Production LAN setup #20](https://github.com/sreyassabbani/tsa-sd-26-27/issues/20).

## Telegram: rules no attack can reach

From 1883 the adversary undoes known steps and attacks a remaining secret. Several formerly surviving examples now fall, but the following still need work:

- Two large secrets of different kinds, such as a repeating word and an unpatterned table, remain open until a historically dated attack can honestly read them.
- The attack still exceeds the 400 ms target on some stacked rules. Profile and prune candidates without weakening existing attacks.
- A key that continues with scrambled letters remains open until a historical source dates an attack.

- **Done when:** those cases are sourced or explicitly ruled out, the benchmark stays under 400 ms on this Mac, and tests prove the dated boundaries and fresh random-key invariant.

## Lab sources a person has to check

The lab track softened or re-sourced these on 2026-11-29. Automated fetches could not read the pages that would settle them.

- **Fair Elections:**
  - Ware's instant runoff is cited to Appendix M (pp. 350–355) of the 1873 scan of Hare's book, which was not read in full.
  - The official 2009 Burlington tallies (http://www.burlingtonvotes.org/20090303/, or an archived copy) were not fetched. The one-on-one counts come from RangeVoting.org (Laatu) and are labeled unofficial.
- **Torn QR:**
  - Hamming (1950, https://doi.org/10.1002/j.1538-7305.1950.tb00463.x) is cited for repetition, single parity, row-and-column parity and the "fewer than 7 bits" bound. Confirm the paper covers each one.
  - The first era is labeled 1947 (relay computers halting). It is cited to the same paper, which only places it in the 1940s.
- **Shorter Messages:** the Sardinas–Patterson IEEE page (https://ieeexplore.ieee.org/document/6770490), the Huffman 1952 DOI metadata, Kraft's 1949 thesis contents (https://dspace.mit.edu/handle/1721.1/12390), and the Library of Congress Morse papers page.
- **Done when:** a teammate opens each page in a browser and either confirms the claim or edits it in that lab's `history.ts`.

## Retire the Secret Messages opening

- **What:** the `/mix` redirect and the Toolkit recording callback are gone. What's left is the Secret Messages opening (the meetup scene), which the home pathway and the shared sample still reference.
- **Done when:** no shipped route or lab imports the meetup scene, and CI and the offline check pass after it is deleted.

## Flaky translator adapter test

`app/translator/adapters/adapters.test.ts` › "reads the server's address, and gives up on a start that fails or hangs" failed once during a full `bun run ci` on 2026-11-30 (270 ms, under load from a parallel build) and passed on three isolated runs and the next full run. It probably depends on wall-clock timing.

- **Done when:** the test uses an injected clock or a generous timeout, and 20 consecutive full `bun run ci` runs pass.

## QR lab at the judging table

The 390×844 Playwright pass covered the three personas and the full repair offline. The time a first-time learner needs on a physical phone is still unmeasured. The browser pass exercised live hints with a controlled API reply because the judging adapter was unavailable.

- **Done when:** a first-time learner on a physical phone reaches the card trick in about six minutes without help, scans one marked printout, and an unfamiliar sentence and its hint both work against the configured judging adapter.

## Claps and Treatment labs at the judging table

The offline Playwright suite and break-it reviews verified both `/labs/clap-patterns` and `/labs/treatment-comparison` against built-in rehearsed sentences, by-hand controls, and phone viewports. Live translator/hint responses against the configured OpenCode model and real-visitor timing on a physical phone remain unmeasured.

- **Done when:** a first-time visitor completes each lab on a phone in about six minutes without coaching, and unfamiliar sentences and hints succeed against the configured judging adapter.
