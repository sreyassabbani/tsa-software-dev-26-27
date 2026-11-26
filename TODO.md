# TODO

Known gaps, each with the test that proves it's done.

## Secret Messages, the first lab

- **What:** `labs/secret-messages/` on the `Lab` contract: the cipher blocks, behavior measurement, the crackers (letter counting with hill-climbing; Kasiski and the index of coincidence), families (Caesar, substitution, Bellaso, autokey), the Zimmermann telegram with its source, and the three beats.
- **Done when:**
  - on a phone, a learner goes from the open beat to the life step;
  - engine tests crack the telegram under three known keys for each family;
  - the 1586 adversary can't break Bellaso's cipher, and the 1863 adversary can.

### Secret Messages: engine follow-ups

The engine half is built (`labs/secret-messages/`). Still open:
- **Autokey attack.** Plaintext autokey survives everything today. Friedman's *Military Cryptanalysis, Part III* (1939) describes a published attack.
  - **Done when:** a sourced implementation recovers the telegram under three primers and isn't available before its verified publication year.
- **Pad at the edge.** The app has to generate one-time pad letters (uniformly random, outside the engine) and keep the history of used pads. A learner never types a pad, because a weak pad like `AAAA…` would still be recognized as a one-time pad.
  - **Done when:** a second message gets a fresh pad, and resubmitting the first pad returns the reuse error.
- **Long key periods.** Stacked keywords with coprime lengths can exceed the 16,384-letter probe budget.
  - **Done when:** such a stack reports its period, or says plainly that it couldn't measure it.
- **Phone timing.** The hardest crack takes about 190 ms on an M4 laptop.
  - **Done when:** it stays under one second on the oldest phone we'll demo on.
- **Dates marked `verify`** in `labs/secret-messages/history.ts`: Al-Kindi is cut off at 899, but he died around 873, so his death is the tighter bound.
  - **Done when:** each date cites a primary source or a scholarly edition, and nothing is marked `verify`.

## Serving at the judging table

- **What:** a production server for the TanStack Start build, run on the MacBook.
- **Done when:**
  - `bun run build` and the server run on the MacBook on battery with Wi-Fi off;
  - the phone and iPad reach it through a LAN-only router;
  - if the router fails, the MacBook alone runs the whole demo.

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
