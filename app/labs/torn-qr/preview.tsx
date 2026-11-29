import { Kicker } from "@/components/stage/screen"
import { type Bit, flipBits, type QrRule, traceWord, type Word4 } from "@/labs/torn-qr"
import { SentBits } from "./bits"

/** The learner's own 4 bits to tap, and what their rule sends for them. */
export function Preview({
    word,
    rule,
    onChange
}: {
    word: Word4
    /** Absent until the learner has one rule in front of them. */
    rule: QrRule | undefined
    onChange: (word: Word4) => void
}) {
    return (
        <section aria-labelledby="qr-preview" className="paper-slip">
            <Kicker id="qr-preview">Tap a bit to change your message</Kicker>
            <div className="mt-3 flex flex-wrap gap-2">
                {word.map((bit, index) => (
                    <button
                        // biome-ignore lint/suspicious/noArrayIndexKey: fixed 4-bit positions
                        key={index}
                        type="button"
                        aria-label={`Message bit ${index + 1}: ${bit}`}
                        onClick={() => onChange(flipBits(word, [index]) as unknown as Word4)}
                        className="flex min-h-11 min-w-14 flex-col items-center justify-center rounded-tile border border-control font-mono text-[length:var(--text-body)] hover:bg-paper-deep"
                    >
                        <span>{bit satisfies Bit}</span>
                        <span className="text-[length:var(--text-label)] text-ink-soft">
                            bit {index + 1}
                        </span>
                    </button>
                ))}
            </div>
            {rule ? (
                <div className="mt-4 flex flex-col gap-2">
                    <p className="text-ink-soft text-[length:var(--text-mono-data)]">
                        What gets sent
                    </p>
                    <SentBits rule={rule} word={word} />
                    <p className="font-mono text-ink-soft text-[length:var(--text-label)]">
                        {traceWord(word, rule).length} bits sent for your 4. Blue marks what you
                        added.
                    </p>
                </div>
            ) : null}
        </section>
    )
}
