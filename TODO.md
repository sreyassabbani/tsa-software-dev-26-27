# TODO

Known gaps, each with the test that proves it's done.

## Secret Messages, the first lab

- **What:** `labs/secret-messages/` on the `Lab` contract: the cipher blocks, behavior measurement, the crackers (letter counting with hill-climbing; Kasiski and the index of coincidence), families (Caesar, substitution, Bellaso, autokey), the Zimmermann telegram with its source, and the three beats.
- **Done when:**
  - on a phone, a learner goes from the open beat to the life step;
  - engine tests crack the telegram under three known keys for each family;
  - the 1586 adversary can't break Bellaso's cipher, and the 1863 adversary can.

## Serving at the judging table

- **What:** a production server for the TanStack Start build, run on the MacBook.
- **Done when:**
  - `bun run build` and the server run on the MacBook on battery with Wi-Fi off;
  - the phone and iPad reach it through a LAN-only router;
  - if the router fails, the MacBook alone runs the whole demo.

## Offline install

- **What:** the app installs to a phone's home screen and works with no network.
- **Done when:** it's hosted over HTTPS, installed on an iPhone, and in airplane mode the app opens and a lab runs end to end.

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
