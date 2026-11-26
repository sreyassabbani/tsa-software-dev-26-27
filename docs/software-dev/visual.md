# Visual directions

Nothing on the rating form scores looks (see the [judging overview](README.md)). Visuals earn points by making the demo readable in five seconds, making the engine *visible* so judges can score its complexity, and keeping the flow "constant and logical". The general taste rules are in [principles](../principles.md). This page covers specific spots in [the spec](spec.md).

## The setting

- **Phone first, held vertically, one hand.** Every control sits in the bottom half of the screen. Tap targets are at least 44px.
- **The same build at the judging table** on an iPad, and on a laptop for code questions.
- **A light theme for the demo,** because glare is worst on dark screens.

## Specific spots

- **The attack is a show, not a spinner.** For Secret Messages:
  1. the letters of your encrypted message rise into a bar chart, and your most common symbol lights up;
  2. it's matched to E;
  3. the plaintext resolves word by word.

  Bits flip one at a time, and ballots tally into rounds. Each attack lasts about 2–4 seconds, then holds still on the smallest failure so a judge can ask about it.
- **The smallest failure is concrete:** two messages your code turns into the same signal, one bit your scheme missed, a set of 5 ballots where your rule picks the wrong winner. Never just "insecure" or "wrong."
- **The predecessor card is the climax:** "You just invented" in small type, then the name and year large, then your invention and theirs side by side. Wherever they differ, the difference is highlighted.
- **The adversary:**
  - one mark, drawn by a teammate; until then, the plain geometric placeholder in `components/stage/adversary.tsx`;
  - it appears during attacks with its era ("1586 · knows letter counting") and one short line;
  - its line states what it found and nothing else: no cheering and no taunting.
- **Cinematic beats** (`components/stage/scene-player.tsx`):
  - full screen and vertical, with progress segments like a phone story, and captions always on since many people watch muted;
  - tap or Space pauses; Next or → jumps a scene; Skip or Escape leaves;
  - archival images (public domain), plus scenes built from the learner's own invention;
  - no AI-generated faces or voices of real people.
- **The open beat** runs up to 10 seconds: one image, one line of stakes, one question. It never includes the solution.
- **The crux beat** runs up to 8 seconds, the moment the adversary breaks you: your own message collapsing into a letter count, the bit it slipped past your scheme. Then it holds on the smallest failure.
- **The reveal beat** runs up to 75 seconds: the inventor's story, with your invention beside theirs.
- **The empty Toolkit** shows the outline of the first card with the words "Your first invention goes here".
- **Resetting a lab,** or **Start fresh** for the whole device, offers Undo, not "Are you sure?"

## Components

- **Start from what the screen has to do, not from a catalog.** Write the screen's one job first ("change the cipher and see it re-encrypt"), then pick the smallest control that does it.
- **No catalog imports.** Don't pull in a component library or registry wholesale. A third-party component comes in only when a lab screen needs it, and it's restyled to these rules.
- **Watch for costume-swapping:** a component dropped into a lab because it exists (a signature pad, a Kanban board) instead of because the lab's mechanism calls for it.

## Type and color

- Mono for every cipher, code, bit and tally. One sans for the interface.
- One accent color, used only on what the learner is touching or what the attack just found. Red and green always come with ✗ and ✓ shapes. Check every screen in grayscale.

## Out

- No confetti, streaks or level-up pop-ups. Getting cracked and repairing is the reward loop.
- No character reacting to mistakes beyond the adversary's one line.
- No welcome slides: the first open beat *is* the onboarding.
- No card inside a card.
