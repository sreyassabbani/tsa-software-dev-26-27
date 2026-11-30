# Demo day

Everything we need to do and know to run the demo at the judging table. The seven-minute script is in [presentation.md](presentation.md) and the rules behind it are in the [judging overview](README.md); this page is the checklist. Anything marked **not built yet** is a gap in [TODO.md](../../TODO.md), not something to promise a judge.

## Network and fallback

- Run the main judging path from the installed offline app once it passes rehearsal on the actual devices. Keep the battery-powered laptop ready with the same build and the code open. Print the unlabeled decision so both judges can see it during a fallback.
- The app checks bundled rehearsed Secret Messages, Torn QR, and Fair Elections sentences locally, including offline. Other typed rules need the MacBook's translator, reached over our own hotspot or travel router. Without a connection or a reading, the judge can scramble a few words by hand and the engine works out the rule; rehearse both paths.
- The LAN command `devenv shell -- bun run serve` (built app on `0.0.0.0:3000`) and `devenv shell -- bun run phone` both serve the built router and `POST /api/translate` together. With no model enabled (`TRANSLATOR_ADAPTERS=""`, default in production preview), the server can still return a checked persistent cached reading; an uncached sentence returns `unavailable` and opens the by-hand path. To enable live translation on the judging network, set `TRANSLATOR_ADAPTERS` on the MacBook (for example `TRANSLATOR_ADAPTERS=opencode,claude-cli`) and keep credentials only on that machine. Rate limiting (`TRANSLATOR_PER_MINUTE`, default 30) keys by direct peer IP so clients cannot spoof `X-Forwarded-For` on the LAN. For a public deployment, `TRANSLATOR_TRUST_PROXY=1` is safe only when a trusted proxy overwrites `X-Forwarded-For` and direct access to the app is blocked. A configured API adapter also needs its credentials, such as `TRANSLATOR_ADAPTERS=anthropic-api` and `ANTHROPIC_API_KEY`.
- Use a network during installation and updates. The venue provides no Wi-Fi. If a hotspot is used, prepare an alternate presentation plan (guide p. 326 D). Keep one timed airplane-mode rehearsal in the final prep.

## Devices

| Device | Role | Ready when |
| --- | --- | --- |
| iPhone | primary judge interaction | installed from the Home Screen icon, open on **Seven friends, one dinner** with an empty trail |
| iPad | second view or device fallback | same build, open on the same screen |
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

- **Rehearsed cached sentences** (in `app/translator/demo-cache.json`, no API credentials needed; see [lab-track.md](lab-track.md) for the full scripted walkthroughs):
  - **The dinner lab (`/labs/fair-elections`), the main demo:** `"whichever place gets the most first choices"` (picks Pizza; the objection shows Tacos beating Pizza 4–3); `"give 2 points for first, 1 for second"` (picks Thai 9–6–6; fixes the first group); `"drop the place with the fewest first choices and repeat"`; `"the place that beats every other place head to head"` (asks what happens when nobody does); `"pick the place nobody hates, ties by alphabet"` (two readings side by side); `"Go wherever the fewest people put it last"`. The offline check walks all six. The script is in [presentation.md](presentation.md#040340--the-demo-b-with-the-judge).
  - **Telegram (`/labs/telegram`):** `"move every letter one forward"` (1 reading; Al-Kindi breaks in 873); `"shift each letter by its place"` (2 readings to compare side by side); `"use the word lemon. each of its letters says how far to shift (a=0), and repeat the word"` (survives 1586, falls in 1863).
  - **Torn QR (`/labs/torn-qr`):** `"send it three times"` (2 readings: repeat each bit vs. resend whole message; survives 1 bit flip in 1947, breaks on 2 flips in 1960); `"add one more bit so the total number of 1s is always even"` (1 reading, 5-bit even parity).
  - **Shorter Messages (`/labs/shorter-messages`):** no translator needed; enter per-letter bit codes directly (for example `E=0`, `T=1`, `A=00` to trigger a 1953 collision).

### By-hand fallback checks

| Lab | Enter by hand | Evidence to show |
| --- | --- | --- |
| Telegram | For `WE INTEND TO`, enter `ZH LQWHQG WR` and choose **Check my words**. | The reader moves each letter three places forward. **Send it** shows the count that gave the message away. |
| Torn QR | For `1011` enter `10111011`. For `0110` enter `01100110`. | The reader shows two copies. A single flipped bit leaves the friend unable to tell what was sent. |
| Dinner lab | Tap **I'd rather work it out step by step**, give points by choice with 2 for 1st and 1 for 2nd, and choose **Earlier in the alphabet wins** for ties. | The rule picks Thai on the seven votes. Then a group of five where it picks Tacos although 3 of 5 prefer Pizza. |

**Reset between judges: not built yet.** The dinner trail is saved on the device, so the next judge would see the last judge's cards. The profile page's Start over button is in progress (see [plan.md](../plan.md)). Until it ships, the reset is to remove the Home Screen app and install it again, or on the MacBook to use a fresh private window. Check the reset before every panel.

## Record the physical rehearsal

Run this on the judging MacBook and install on the oldest demo iPhone and the iPad. Record the exact commit with `git rev-parse HEAD`, the OS versions, and which device ran each step. Use the same installation for the connected and airplane-mode checks. Time an attack from pressing **Send it** until its evidence appears.

| Run | Device and connection | Observed result and elapsed time |
| --- | --- | --- |
| Install and cold open from Home Screen | Oldest iPhone, then iPad, on intended network | |
| Send an uncached typed rule with the configured adapter | Phone to MacBook over intended network | |
| Force-quit, switch on airplane mode, reopen and send a rule by hand | Oldest iPhone | |
| Time a first-time guest through the dinner lab, from the home page to the real vote (target about six minutes) | Oldest iPhone, airplane mode | |
| Time the slowest Telegram run | Oldest iPhone, airplane mode | |
| Team drives the complete demo including reset | Actual judging setup | |
| A guest drives the complete demo, then the team resets it | Actual judging setup | |

Record the reset steps actually used, the device fallback that worked, and where the printed fallback copies are packed. Browser recordings can help rehearse the sequence while this log is pending.

## The path a judge takes


## If something goes wrong

| Problem | What to do |
| --- | --- |
| The network drops | Nothing changes: the installed app doesn't need it. Keep going. |
| The phone app won't open or freezes | Close it and reopen it from the icon. If that fails, hand over the iPad. |
| Every phone fails | Run the demo on the MacBook in the browser, at phone width. |
| A judge taps something unexpected | Let it play out. The adversary attacks whatever they made, which is the point. |
| Running late | Use the [three-minute version](presentation.md#the-three-minute-version). |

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

- A way to reset the dinner trail between judges without reinstalling (the Start over button above).
- A timed first-time run of the dinner lab by someone outside the team ([user-tests.md](user-tests.md)).
- Testing the install and airplane mode on a real iPhone.
- Timing the slowest crack on the oldest phone we'll bring.
