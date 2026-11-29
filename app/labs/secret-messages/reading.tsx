/** The engine reading a rule back: one to confirm, or several to choose between. */
import { Button } from "@/components/ui/button"
import { encryptRule, type Message, mergeReadings, type Rule } from "@/labs/secret-messages"
import { countText, formatScrambled } from "./rule-view"

const preview = 90
const spelled = ["", "", "two", "three", "four", "five", "six"]

export function WhatGetsSent({ rule, message }: { rule: Rule; message: Message }) {
    const scrambled = encryptRule(rule, message)
    return (
        <div>
            <p className="paper-tape break-words uppercase leading-relaxed">
                {formatScrambled(message.text, scrambled).slice(0, preview)}…
            </p>
            <p className="mt-1 font-mono text-ink-soft text-[length:var(--text-label)]">
                {countText(scrambled)}
            </p>
        </div>
    )
}

export function Choosing({
    rules,
    message,
    onChoose,
    onAddWord
}: {
    rules: readonly Rule[]
    message: Message
    onChoose: (rule: Rule) => void
    /** Present when the rules came from a hand-worked example. */
    onAddWord?: () => void
}) {
    const readings = mergeReadings(rules, message)
    return (
        <>
            <h2 className="editorial-sub" tabIndex={-1} data-reading>
                Your friend could read this {spelled[readings.length] ?? readings.length} ways
            </h2>
            <p className="mt-2 text-ink-soft text-sm">
                Each one scrambles your message differently. Which did you mean?
            </p>
            <ol className="readings">
                {readings.map(({ rule, description, friend }, index) => (
                    <li key={JSON.stringify(rule)} className="reading">
                        <p className="section-label">Way {index + 1}</p>
                        <ol className="flex flex-col gap-1.5 leading-snug">
                            {description.map((sentence) => (
                                <li key={sentence}>{sentence}</li>
                            ))}
                        </ol>
                        <WhatGetsSent rule={rule} message={message} />
                        {friend.kind === "ambiguous" ? (
                            <p className="text-fail text-sm">✗ Your friend can’t undo this one.</p>
                        ) : null}
                        <Button
                            tone="quiet"
                            width="full"
                            aria-label={`I meant way ${index + 1}`}
                            onClick={() => onChoose(rule)}
                        >
                            I meant this one
                        </Button>
                    </li>
                ))}
            </ol>
            {onAddWord ? (
                <Button tone="bare" className="px-0" onClick={onAddWord}>
                    Scramble one more word instead
                </Button>
            ) : (
                <p className="text-ink-soft text-sm">
                    Neither one? Change your words and read them back again.
                </p>
            )}
        </>
    )
}
