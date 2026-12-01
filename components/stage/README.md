# Shared lab components

- **Trail** displays an ordered, nonempty list. A new card arrives, receives focus
  and scrolls into view. Older cards fold to summaries and reopen on tap. Below
  64rem, the summaries sit under a single button. Use `Screen width="lab"` to
  give them a side rail on desktop and `TrailHeading` for focus.
- **RevealCard** puts the learner’s final words or visual beside the inventor’s
  words, year and source. Supply a translation credit with the source when known.
- **RealWorldCard** frames the learner’s method on sourced real data. Pass the
  visual as children. For a custom layout, pass a function that places the link.
- **Snag** and **SnagBubble** share the character, expressions and bubble. Use
  `reading` for read-back, `found` for evidence, `impressed` when the method
  holds, and `thinking` while waiting. Keep Snag’s line to 12 words or fewer.

```tsx
type Card = { kind: "writing"; sentence: string } | { kind: "found"; example: string }
const [cards, setCards] = useState<readonly [Card, ...Card[]]>([
    { kind: "writing", sentence: "Count the marks." }
])

<Trail
    cards={cards}
    pastLabel={(count) => `Your steps (${count})`}
    describe={(card) => card.kind === "writing"
        ? { owner: "you", summary: { Icon: PenLine, value: card.sentence } }
        : { owner: "snag", summary: { Icon: Search, value: card.example } }}
    renderCard={(card, _, mode) => card.kind === "writing" ? (
        <>
            <TrailHeading>{card.sentence}</TrailHeading>
            {mode === "active" && <button onClick={() =>
                setCards((past) => [...past, { kind: "found", example: "Two marks each." }])
            }>Where would it get stuck?</button>}
        </>
    ) : <TrailHeading>{card.example}</TrailHeading>}
/>
```

Call `labProgress({ labId, runId, step, day })` from `app/lib/lab-progress.ts`
at a committed learner moment. Use a unique run ID, reuse it on resume, and
derive the day with `localDay(new Date())`. For example:

```ts
const events = labProgress({ labId, runId, step, day })
recordLabEvents([events.snagBroke("the last two marks")])
```

Import `recordLabEvents` from `app/lib/progress.ts`. Record method written,
changed, broken or held, inventor met, and question finished as they happen.
`labId` is the last segment of the lab's route (`/labs/torn-qr` → `"torn-qr"`); the field map uses it to mark the question done. Reuse the same step and optional key
for a replay so it does not award XP twice.

Keep your tagged union, transitions, visuals, copy, evidence and sources in the
lab. Append a card when the learner changes their method. Keep reopened cards
read-only. Use the kit for folds, motion, owner colors, focus, event construction,
ending layouts and Snag so the experience stays consistent across labs.
