# TODO

Known gaps, each with the test that proves it's done.

## Secret Messages, the first lab

Built: the engine (`labs/secret-messages/`) and the lab on screen (`/labs/secret-messages`, in `app/labs/secret-messages/`). A learner goes from the open beat through invent, attack, repair, the predecessor card and the life step. Attacks run in a Web Worker. Still open:

- **The crux beat.** The attack animation plays inline; the full-screen crux beat (up to 8 seconds) built from the learner's own break isn't there yet.
  - **Done when:** every break plays a crux timeline made from that invention's evidence, within the 8-second budget.
- **The reveal beat.** The predecessor card shows the method in one line; the up-to-75-second story with archival images and narration isn't built.
  - **Done when:** each family has a reveal timeline with sourced images and captions, and "Theirs" shows the inventor's own version beside the learner's.
- **Check the opening's facts.** `labs/secret-messages/open.ts` cites the National Archives and Lasry et al. (2023), but both block automated fetches, so nobody has checked the lines against them yet.
  - **Done when:** a teammate confirms each caption against a source in a browser and records the page or section next to it.
- **Review the life step's copy.** The lock-icon paragraph in `app/labs/secret-messages/lab.tsx` makes claims about modern ciphers.
  - **Done when:** each claim is cited or cut.
- **Pad history.** The pad is generated on the phone with `crypto.getRandomValues`, so a learner never types one. Reuse only matters once learners can send their own messages; then the used-pad history has to persist.
  - **Done when:** a second message gets a fresh pad, and resubmitting the first pad returns the reuse error.
- **Phone timing.** The slowest crack takes about 300 ms on an M4 laptop, off the main thread.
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
