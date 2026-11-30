# Demo day

Everything we need to do and know to run the demo at the judging table. The seven-minute script is in [presentation.md](presentation.md) and the rules behind it are in the [judging overview](README.md); this page is the checklist. Anything marked **not built yet** is a gap in [TODO.md](../../TODO.md), not something to promise a judge.

## Network and fallback

- Run the main judging path from the installed offline app once it passes rehearsal on the actual devices. Keep the battery-powered laptop ready with the same build and the code open. Print the unlabeled decision so both judges can see it during a fallback.
- Typing a rule in words needs the MacBook's translator, reached over our own hotspot or travel router. With no network, the judge scrambles a few words by hand and the engine works out the rule; rehearse both. The rehearsed Secret Messages, Torn QR, and Fair Elections sentences are cached in the build.
- The LAN command `bun run serve` and the phone command use the built router, including the translator endpoint. Rehearsed sentences work without credentials. To enable a live model on the judging network, set `TRANSLATOR_ADAPTERS` to the configured adapter on the MacBook. Keep the secret on that machine.
- Use a network during installation and updates. The venue provides no Wi-Fi. If a hotspot is used, prepare an alternate presentation plan (guide p. 326 D). Keep one timed airplane-mode rehearsal in the final prep.

## Devices

| Device | Role | Ready when |
| --- | --- | --- |
| iPhone | primary judge interaction | installed from the Home Screen icon, staged on the Telegram workbench |
| iPad | second view or device fallback | same build, ready on Fair Elections or Telegram |
| MacBook, on battery | serves the app; has the code open for questions; runs the whole demo alone if every phone fails | `bun run build` done, code tour files open in the editor |
| Second phone, if we have one | two judges at once | same as the iPhone |

Also on the table: two printed QR codes to scribble on (for Torn QR Codes; see [the QR prop](#the-torn-qr-prop)), and the printed binder: Plan of Work Log, signed Copyright Checklist, architecture diagram, test report. Everything fits in 2'×2'×2'. Measure it at home.

## The Torn QR prop

A judge scribbles on a real printed QR code, scans it, and it still reads. The page is a presenter tool linked from nowhere in the app.

1. Run the app (`bun run dev`, or the installed build) and open `/print/torn-qr`.
2. Print one page at 100% scale, black ink on white paper (Print button, or Ctrl/Cmd+P). It holds two copies, one per judge.
3. Check it the night before: scan an unmarked copy with a phone camera, in airplane mode. It must show "Still readable. You scribbled on this, and it still read." Then scribble over about a tenth of one copy and scan again. Bring a spare print and two pens.

The code is a static SVG at error-correction level H (restores up to about 30%; source: [qrcode.com standards](https://www.qrcode.com/en/about/standards.html)) with the text inside it, so it needs no network. To regenerate it, see `app/print/README.md`.

## Installing the app on a phone

1. On the MacBook: `devenv shell -- bun run phone`. It prints an `https://…ts.net:8443/` address. The phone has to be signed in to our Tailscale network.
2. On the phone, open that address in Safari, then **Share → Add to Home Screen**, with **Open as Web App** on.
3. Open it once from the new icon while online, so it saves itself for offline use.
4. Test it: force-quit it, turn on airplane mode, open it from the icon, and play the lab to the end.

Reinstall after every change we want in the demo. An update reaches an installed app on its next launch after it has been online, never in the middle of a lab.

## Phone settings, the night before

- **Auto-Lock: Never**, so the screen doesn't sleep while a judge reads.
- **Low Power Mode: off.** It slows the processor, and the attack runs on the phone.
- **Do Not Disturb on**, so no notification covers the screen.
- **Brightness up and True Tone on.** The app is light-themed because of glare.
- **Guided Access** (Settings → Accessibility) keeps a judge from swiping out of the app. Triple-click the side button to start it.
- Charge every device to full, and bring a battery pack and cables.

## Between judges and between rounds

- Use **Start fresh** on the judging device between panels. Prepare the meetup notes and supporting labs again. Confirm both printed recap editions are ready.
- **Rehearsed cached sentences** (in `app/translator/demo-cache.json`, no API credentials needed; see [lab-track.md](lab-track.md) for the full scripted walkthroughs):
  - **Telegram (`/labs/telegram`):** `"move every letter one forward"` (1 reading; Al-Kindi breaks in 873); `"shift each letter by its place"` (2 readings to compare side by side); `"use the word lemon. each of its letters says how far to shift (a=0), and repeat the word"` (survives 1586, falls in 1863).
  - **Torn QR (`/labs/torn-qr`):** `"send it three times"` (2 readings: repeat each bit vs. resend whole message; survives 1 bit flip in 1947, breaks on 2 flips in 1960); `"add one more bit so the total number of 1s is always even"` (1 reading, 5-bit even parity).
  - **Fair Elections (`/labs/fair-elections`):** `"first place is worth 2, second place worth 1, nothing else, ties by alphabet"` (1 reading; picks Andy Montroll in reconstructed Burlington and breaks on a searched counterexample).
  - **Shorter Messages (`/labs/shorter-messages`):** no translator needed; enter per-letter bit codes directly (for example `E=0`, `T=1`, `A=00` to trigger a 1953 collision).

## The path a judge takes

The run of show is in the [presentation plan](presentation.md#live-judging-rehearsal-target-615). Start with the meetup evidence, then let the judge decide what they would share in the two recaps. If a judge declines, a presenter makes the decisions live.

## If something goes wrong

| Problem | What to do |
| --- | --- |
| The network drops | Nothing changes: the installed app doesn't need it. Keep going. |
| The phone app won't open or freezes | Close it and reopen it from the icon. If that fails, hand over the iPad. |
| Every phone fails | Run the demo on the MacBook in the browser, at phone width. |
| A judge taps something unexpected | Let it play out. The adversary attacks whatever they made, which is the point. |
| Running late | Use the [three-minute version](presentation.md#live-judging-rehearsal-target-615). |

## Rules that cost points

- 7 minutes of presentation plus 3 of questions, timed. At most 3 presenters, and each answers at least one question.
- Required headings: design process, end-user applications, a demonstration, and information on the design (p. 326 G).
- At least one question about our code. Judges pick from all the code we submitted, so run the cold-pick drill weekly ([presentation.md](presentation.md#code-questions-30-points)).
- The laptop runs on battery only. The setup fits in 2'×2'×2'.
- TSA competition attire. A rule violation costs 20% (32 points) or disqualification (pp. 328–329).

## Dates

- **Georgia State freeze:** Feb 12, 2027, 9:00 PM. State is Mar 17–20, 2027, in Athens (*verify in myGATSA*).
- **Rehearsal:** at least ten full timed runs before the freeze, recorded and watched back, including one in airplane mode and one where the judge won't play.

## Before we can demo, still missing

- Verify the installed build handles a first-attempt cipher that survives and a judge who prefers that the team drive.
- Verify the Fair Elections counterexample path within its allotted time and label the Burlington profile accurately before using it.
- Rehearse the implemented festival shortlist as a second transfer example. Print the scenario if the table needs a paper fallback.
- Testing the install and airplane mode on a real iPhone.
- Timing the slowest crack on the oldest phone we'll bring.
