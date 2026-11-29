import { useState } from "react"
import {
    type MessageResult,
    minimumLetters,
    telegram,
    telegramSource
} from "@/labs/secret-messages"

/** The real message being sent: the 1917 telegram, or one the learner writes. */
export function MessageSlip({
    text,
    parsed,
    onChange
}: {
    text: string
    parsed: MessageResult
    onChange: (text: string) => void
}) {
    const [writing, setWriting] = useState(false)
    const own = writing || text.trim() !== telegram.text.trim()
    return (
        <section aria-labelledby="message">
            <div className="flex flex-wrap items-center justify-between gap-x-2">
                <h2 id="message" className="section-label">
                    Your message
                </h2>
                <button
                    type="button"
                    onClick={() => {
                        if (own) onChange(telegram.text)
                        setWriting(!own)
                    }}
                    className="min-h-[var(--control-min-height)] px-1 text-ink-soft text-[length:var(--text-label)] underline underline-offset-4 hover:text-ink"
                >
                    {own ? "Use the 1917 telegram" : "Write your own"}
                </button>
            </div>
            {own ? (
                <>
                    <textarea
                        rows={3}
                        aria-label="Your message"
                        value={text}
                        onChange={(event) => onChange(event.target.value)}
                        placeholder={`Write at least ${minimumLetters} letters…`}
                        className="field font-mono leading-relaxed"
                    />
                    <p className="mt-1 font-mono text-ink-soft text-[length:var(--text-label)]">
                        {parsed.kind === "valid"
                            ? `${parsed.message.letters.length} letters ready`
                            : `${parsed.count} of ${parsed.minimum} letters needed`}
                    </p>
                </>
            ) : (
                <>
                    <div className="paper-tape">
                        <p className="line-clamp-3 leading-relaxed">{text}</p>
                    </div>
                    <p className="mt-1 text-ink-soft text-[length:var(--text-label)]">
                        The start of the{" "}
                        <a
                            href={telegramSource.url}
                            target="_blank"
                            rel="noreferrer"
                            className="underline underline-offset-2"
                        >
                            Zimmermann telegram
                        </a>
                        , a secret German cable from 1917.
                    </p>
                </>
            )}
        </section>
    )
}
