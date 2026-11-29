/** Several readings of what the learner said or wrote, side by side. */
import { Button } from "@/components/ui/button"
import { formatBits, mergeQrReadings, type QrRule, type Word4 } from "@/labs/torn-qr"
import { SentBits } from "./bits"
import { tellingWord } from "./invent-state"

const spelled = ["", "", "two", "three", "four", "five", "six"]

export function Choosing({
    rules,
    word,
    byHand,
    onChoose,
    onWrite
}: {
    rules: readonly QrRule[]
    word: Word4
    byHand: boolean
    onChoose: (rule: QrRule) => void
    /** Present when another message can be written out to settle it. */
    onWrite?: () => void
}) {
    const readings = mergeQrReadings(rules)
    const shown = tellingWord(rules, word)
    return (
        <section>
            <h2 className="editorial-sub" tabIndex={-1} data-reading>
                Your friend could read this {spelled[readings.length] ?? readings.length} ways
            </h2>
            <p className="mt-2 text-ink-soft text-[length:var(--text-mono-data)]">
                Compare what each one sends for {formatBits(shown)}. Which did you mean?
            </p>
            <ol className="mt-4 grid grid-cols-2 gap-3">
                {readings.map(({ rule, description, friend }, index) => (
                    <li
                        key={JSON.stringify(rule)}
                        className="flex min-w-0 flex-col gap-3 border-ink border-t-2 pt-3"
                    >
                        <p className="section-label">Way {index + 1}</p>
                        <ol className="flex flex-col gap-1.5 text-[length:var(--text-mono-data)] leading-snug">
                            {description.map((sentence, line) => (
                                // biome-ignore lint/suspicious/noArrayIndexKey: steps may repeat
                                <li key={line}>{sentence}</li>
                            ))}
                        </ol>
                        <div className="mt-auto">
                            <SentBits rule={rule} word={shown} />
                        </div>
                        {friend.kind === "collision" ? (
                            <p className="text-fail text-[length:var(--text-mono-data)]">
                                ✗ Your friend can’t tell some messages apart.
                            </p>
                        ) : null}
                        <Button
                            tone="quiet"
                            width="full"
                            aria-label={`I meant way ${index + 1}`}
                            onClick={() => onChoose(rule)}
                        >
                            I meant this
                        </Button>
                    </li>
                ))}
            </ol>
            {byHand && onWrite ? (
                <Button tone="bare" className="mt-2 px-0" onClick={onWrite}>
                    Write one more message instead
                </Button>
            ) : (
                <p className="mt-3 text-ink-soft text-[length:var(--text-mono-data)]">
                    Neither one? Change your words and read them back again.
                </p>
            )}
        </section>
    )
}
