# Visual directions

Nothing on the rating form scores looks (see the [judging overview](README.md)). Visuals earn points by making the demo readable in five seconds, making the engine *visible* so judges can score its complexity, and keeping the flow "constant and logical". The general taste rules are in [principles](../principles.md). This page covers specific spots in [the spec](spec.md).

## The setting

- **Phone first, held vertically, one hand.** Every control sits in the bottom half of the screen. Tap targets are at least 44px.
- **The same build at the judging table** on an iPad, and on a laptop for code questions.
- **A light theme for the demo,** because glare is worst on dark screens.

## The visual language (2026-11-30)

The approved reference is the start page: Snag, one headline, one button, a strip of questions. Three pieces of text above the fold.

- **Less text, more showing.** A heading is 8 words or fewer, a card body is one sentence, Snag says 12 words or fewer. The ballots, counts and crossings-out do the explaining. Anything longer sits behind a tap.
- **Color says whose it is.** Blue `#2f5bea` is the learner's: their sentence, their rule, their buttons. Coral `#ff6a45` is Snag's: what it found. Gold `#f4b52f` is history: the inventor and the year. Green and red mean only "fixed" and "still broken". Everything else is ink on warm paper `#fbf8f2`.
- **Tactile buttons.** Solid fill with a darker 4–5 px bottom edge (`#1d3db8` under blue, `#d1452a` under coral). On press, the button sinks by the edge's height in 90 ms. Quiet buttons are white with a 2 px warm border and the same edge. Minimum 44 px tall.
- **Cards** are white, 18 px corners, a soft shadow, and a 2 px border in their owner's color, so you can tell yours, Snag's and history's apart at a glance.
- **Type.** Host Grotesk for everything, bundled through Fontsource so it works offline: weight 800 with tight tracking for headings, regular for text. Snag's bubbles use the `--font-snag` token (Host Grotesk for now). Chosen 2026-11-30 to move away from the overused Inter and Bricolage pairing.
- **Motion.** Presses take 90 ms. A new card arrives in about 220 ms with a small overshoot. Tallies tick up and strike-throughs draw across. With reduced motion turned on, everything appears without movement.
- **Icons before words.** Wherever an icon can carry the meaning, use it, and keep the word only as a short label or an `aria-label`. The library is [Lucide](https://lucide.dev) (`lucide-react`, already installed). When Lucide has nothing that fits, draw our own in `components/icons/` so it can't be told apart from Lucide: a 24×24 grid with 2 px of padding, `stroke="currentColor"`, `stroke-width` 2, round caps and joins, no fills, simple geometry. Every custom icon gets a `/dev` gallery entry next to the Lucide icons it sits beside. Icons take their owner's color (blue for yours, coral for Snag's, gold for history), never a new color.
- **Illustrations** tell a question's story at a glance, in one style: flat vector scenes with soft vertical gradients (sky, light), layered rounded shapes with a few flat facets for depth, no outlines, and our palette (warm paper, blue, coral, gold) plus soft greens and lilacs for scenery. People are simple rounded characters in the same family as Snag, never realistic faces or likenesses of real people. Snag may appear as a small cameo. Illustrations are hand-written inline SVG in `components/art/`, so they stay crisp and work offline.
- **Snag**, the character who reads your idea back and then tries to break it:
  - a coral tile with one folded, torn corner (the snag), two eyes and a mouth; its own shape, never a copy of another product's mascot;
  - moods: reading, found it, impressed, thinking; it changes mood at the moment the lab changes state;
  - it speaks in coral bubbles, with dry wit at most once per card, never inside an instruction, and never mocking the learner; it always reads the idea back fairly before attacking it;
  - a family can join later: same shape, different color and markings, one per kind of attack or era.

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
  - it is Snag (see the visual language above); its line states what it found, with at most one dry line per card and never mocking the learner.
- **Cinematic beats** (`components/stage/scene-player.tsx`):
  - full screen and vertical, with progress segments like a phone story, and captions always on since many people watch muted;
  - tap or Space pauses; Next or → jumps a scene; Skip or Escape leaves;
  - archival images (public domain), plus scenes built from the learner's own invention;
  - no AI-generated faces or voices of real people.
- **The open beat** runs up to 10 seconds: one image, one line of stakes, one question. It never includes the solution.
- **The crux beat** runs up to 8 seconds, the moment the adversary breaks you: your own message collapsing into a letter count, the bit it slipped past your scheme. Then it holds on the smallest failure.
- **The reveal beat** runs up to 75 seconds: the inventor's story, with your invention beside theirs.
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
