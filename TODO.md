# TODO

Known gaps, each with the test that proves it's done.

## Secret Messages, the first lab

The meetup lab starts at `/labs/secret-messages`. Its archive links to Challenges and the deeper telegram exercise at `/labs/telegram`. The remaining items below concern the telegram exercise. There, a learner goes from the open beat through invent (with custom message input and live measurements), the full-screen crux beat on every break, repair, the reveal beat (archival public-domain images + `"Yours"` vs. `"Theirs"` comparison), the predecessor card, and the cited life step, with persistent one-time pad reuse history and device `Continue` / `Start fresh` (+ `Undo`). Attacks run in a Web Worker. Still open:

- **Check the opening's facts.** `labs/secret-messages/open.ts` records `openCitations` for The National Archives Source 6 (`SP 53/22, f.1`) and Lasry et al. (2023, *Cryptologia* 47(2), pp. 101–202), but both URLs block automated fetches, so a human still has to confirm the lines directly in a browser.
  - **Done when:** a teammate confirms each caption against those pages in a browser and records any final page/section edits next to it.
- **Phone timing.** Under 4× CPU throttling in headless Chrome (`390×844`), the slowest substitution crack started animating in 52 ms and finished in 4.9 s; physical testing on the oldest demo phone is still open.
  - **Done when:** the attack starts animating within one second on the oldest phone we'll demo on.

## Starting labs from raw moves

**Status, 2026-11-29:** Shorter Messages presets have been removed. Torn QR now starts from a blank page (the learner’s words or messages worked by hand), with no blocks. Telegram's block menu has been replaced by a blank page: a sentence, or the first words scrambled by hand, read back by the engine in `labs/secret-messages/rule*.ts`.

- **Finish the by-hand screen.** Done for several examples (each check can ask for one more word, and the words and answer survive a reload) and for sending every rule the engine infers. What is left: a learner can't enter separate examples side by side (up to four were planned), and a letter table assumes unseen letters stay as they are, which the screen says, instead of asking what they become.
  - **Done when:** the team decides whether growing one example is enough, and whether unseen letters must be filled in before sending; the screen and a test match the decision.

Found on 2026-11-27 in the *First Phase Roadmap Failure Analysis* thread, then left in place: the fix built a new meetup route and kept the telegram workbench "as a deeper exercise", and the other three labs copied its pattern. At the time, all the workbenches offered ready-made methods. Current status:

- **Telegram:** fixed. The first screen is a blank page (words, or a few words scrambled by hand). What is left is under "Telegram: names the learner can see too early".
- **Torn QR:** fixed. The first screen is a blank page.
- **Shorter Messages:** fixed. The preset buttons are gone.
- **Fair Elections:** the by-hand editor starts from incomplete pieces. Older drafts using a last-place count still load. [Original design issue #21](https://github.com/sreyassabbani/tsa-sd-26-27/issues/21).
- **Mixed practice (`/mix`):** the named-tool quiz has been replaced with open-ended cases. The learner commits to both editions before seeing feedback. What remains is trying the cases with students and checking whether they can recognize the same reasoning on a later unfamiliar problem. [Original design issue #13](https://github.com/sreyassabbani/tsa-sd-26-27/issues/13).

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

## Telegram: leftovers from the block menu

- **What:** the screens send a `Rule`, but the engine still exports `createInvention` and `CipherStep`, now used only by tests and by the migration of old saved drafts (`ruleFromSteps`). The engine's `Lab` contract also still requires `blocks`.
- **Done when:** `createInvention` is gone, and the old step type lives only beside the draft migration.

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

## Lab screens over the size guide

- **What:** `app/labs/shorter-messages/lab.tsx` (265 lines), `app/labs/torn-qr/lab.tsx` (217) and `app/labs/fair-elections/lab.tsx` (183) still hold each lab's whole stage switch.
- **Done when:** each is under about 150 lines, with the stage screens in their own modules, and every lab test still passes.
