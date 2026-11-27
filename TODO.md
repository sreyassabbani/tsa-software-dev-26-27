# TODO

Known gaps, each with the test that proves it's done.

## Secret Messages, the first lab

The meetup lab starts at `/labs/secret-messages`. Its archive links to Challenges and the deeper telegram exercise at `/labs/telegram`. The remaining items below concern the telegram exercise. There, a learner goes from the open beat through invent, attack, repair, the reveal beat (archival public-domain images + `"Yours"` vs. `"Theirs"` comparison), the predecessor card, and the cited life step, with persistent one-time pad reuse history. Attacks run in a Web Worker. Still open:

- **The crux beat.** The attack animation plays inline; the full-screen crux beat (up to 8 seconds) built from the learner's own break isn't there yet.
  - **Done when:** every break plays a crux timeline made from that invention's evidence, within the 8-second budget.
- **Check the opening's facts.** `labs/secret-messages/open.ts` records `openCitations` for The National Archives Source 6 (`SP 53/22, f.1`) and Lasry et al. (2023, *Cryptologia* 47(2), pp. 101–202), but both URLs block automated fetches, so a human still has to confirm the lines directly in a browser.
  - **Done when:** a teammate confirms each caption against those pages in a browser and records any final page/section edits next to it.
- **Phone timing.** Under 4× CPU throttling in headless Chrome (`390×844`), the slowest substitution crack started animating in 52 ms and finished in 4.9 s; physical testing on the oldest demo phone is still open.
  - **Done when:** the attack starts animating within one second on the oldest phone we'll demo on.

## Serving at the judging table

- **What:** a production server for the TanStack Start build, run on the MacBook.
- **Done when:**
  - `bun run build` and the server run on the MacBook on battery, on the network we bring (a hotspot or travel router; see [demo.md](docs/software-dev/demo.md));
  - the phone and iPad reach it over that network;
  - with the network off, the installed app on each device runs the whole lab, and the MacBook alone can run it too.

## Offline install

- **What:** the app installs to a phone's home screen and works with no network. Start it early: the caching approach decides how routes render.
- **Done when:**
  - a production build loads `/` and `/dev` in a headless browser with the network off, after one online visit;
  - served with `bun run phone` (HTTPS over our tailnet), installed on an iPhone with Add to Home Screen, and in airplane mode the app cold-launches full screen and a lab runs end to end.

## Start fresh

- **What:** progress lives on the device, with no accounts. Home shows Continue for a lab in progress, and Start fresh clears the device's progress for the next person, with Undo.
- **Done when:**
  - after Start fresh, the app opens exactly as it would on first install;
  - Undo restores the cleared progress;
  - a judge's invention is never visible to the next judge after Start fresh.

## The adversary's art

- **What:** a teammate draws the character to replace `AdversaryMark`.
- **Done when:** five people outside the team react well to the drawing. If they don't, the geometric mark stays.

## Fonts

- **What:** self-host the chosen sans and mono.
- **Done when:** loading a page makes no font requests to the network.

## Narration

- **What:** the team records narration for each reveal beat.
- **Done when:** the audio stays synced with the scenes, and the captions match it word for word.

## Free-form invention translator (online, optional)

- **What:** a server function calls Claude Opus 5.5 with structured output and returns the lab's invention data. Build it only after the four State labs work.
- **Done when:**
  - the engine round-trips every translation before the adversary sees it, and the learner confirms it;
  - with no key or no network, the block workbench works and the screen says why.
