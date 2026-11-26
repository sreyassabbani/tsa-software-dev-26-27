# Demo day

Everything we need to do and know to run the demo at the judging table. The seven-minute script is in [presentation.md](presentation.md) and the rules behind it are in the [judging overview](README.md); this page is the checklist. Anything marked **not built yet** is a gap in [TODO.md](../../TODO.md), not something to promise a judge.

## The network: we use Wi-Fi, with offline as the backup

- **Decision (2026-11-26):** the demo runs on a network we bring: a phone hotspot or our own travel router. The venue doesn't provide Wi-Fi (guide p. 326 D).
- **The rule that comes with it:** a hotspot is allowed only with "an alternate presentation plan in case access is unavailable" (p. 326 D). Our alternate plan is the installed app, which runs the whole lab with no network at all. Every rehearsal includes one run in airplane mode.
- **What the network is for:** serving the app from the MacBook to every device, and later the optional AI translator. Nothing in the core demo needs it.
- **Ask the coordinator:** whether a LAN-only travel router counts as a "hotspot". Until we hear back, plan for a phone hotspot.

## Devices

| Device | Role | Ready when |
| --- | --- | --- |
| iPhone | the first judge holds it | installed from the Home Screen icon, open on Secret Messages' opening scene |
| iPad | a second judge, or judge vs. judge | same as the iPhone |
| MacBook, on battery | serves the app; has the code open for questions; runs the whole demo alone if every phone fails | `bun run build` done, code tour files open in the editor |
| Second phone, if we have one | two judges at once | same as the iPhone |

Also on the table: a printed QR code to scribble on (for Torn QR Codes, **not built yet**), and the printed binder: Plan of Work Log, signed Copyright Checklist, architecture diagram, test report. Everything fits in 2'×2'×2'. Measure it at home.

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

- **Start fresh** on each device, so the next judge starts at the opening scene. **Not built yet:** until it is, close the app and reopen it.
- Put each device back on the opening scene before the next judge sits down.

## The path a judge takes (the first 2:20)

1. The opening scene plays: Mary, Queen of Scots, 1586. "Make a cipher nobody can read."
2. The judge picks **Swap letters** and swaps a few pairs, or **Shift letters**, then taps **Send it**.
3. The adversary counts letters live and reads the telegram. Al-Kindi, the 800s.
4. **Repair it.** Most people now try **Repeat a keyword**. It holds in 1586, and the card says "You just invented Bellaso's repeating-key idea, 1553".
5. **Send it to 1863.** Kasiski's repeated chunks break it, with the repeat highlighted.
6. If there's time: **Use a fresh pad** survives every era, and the card names Shannon, 1949.

If a judge won't play, one presenter invents while another narrates. Rehearse that version as often as the main one.

## If something goes wrong

| Problem | What to do |
| --- | --- |
| The network drops | Nothing changes: the installed app doesn't need it. Keep going. |
| The phone app won't open or freezes | Close it and reopen it from the icon. If that fails, hand over the iPad. |
| Every phone fails | Run the demo on the MacBook in the browser, at phone width. |
| A judge taps something unexpected | Let it play out. The adversary attacks whatever they made, which is the point. |
| Running late | The three-minute version: the cipher (0:00–2:20), then one sentence each for the hook, design and architecture. |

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

- Start fresh and Continue on the home screen.
- The full-screen crux beat when the adversary breaks a cipher.
- A teammate confirming the opening scene's captions against their sources in a browser.
- Testing the install and airplane mode on a real iPhone.
- Timing the slowest crack on the oldest phone we'll bring.
