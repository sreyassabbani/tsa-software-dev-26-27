/** Cracking by hand: one guess at a time about what a symbol stands for. */
import type { DuelChallenge, Guesses } from "@/labs/versus/duel"

export function GuessBoard({
    counts,
    guesses,
    onChange
}: {
    counts: DuelChallenge["counts"]
    guesses: Guesses
    onChange: (guesses: Guesses) => void
}) {
    return (
        <ul className="guess-board">
            {counts.map(({ label, count }) => (
                <li key={label}>
                    <label className="flex flex-col items-center gap-1">
                        <span className="font-mono">{label}</span>
                        <input
                            aria-label={`${label}, sent ${count} times, stands for`}
                            value={guesses[label] ?? ""}
                            onChange={(event) => {
                                // The newest letter typed replaces the old one.
                                const typed = event.target.value.replace(/[^a-zA-Z]/g, "")
                                onChange({ ...guesses, [label]: typed.slice(-1).toUpperCase() })
                            }}
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                            className="field px-0 text-center font-mono uppercase"
                        />
                        <span className="font-mono text-ink-soft text-[length:var(--text-label)]">
                            {count}×
                        </span>
                    </label>
                </li>
            ))}
        </ul>
    )
}
