import { Snag, SnagBubble } from "./snag"

export { Snag as AdversaryMark }

/**
 * What the adversary says: one short line in its era. It says what it found.
 * It never cheers, never taunts and never explains; the attack itself does the
 * explaining.
 */
export function AdversaryLine({
    era,
    line,
    knows
}: {
    /** How the era reads on screen: "1586". */
    era: string
    line: string
    /** What it can do in this era: "letter counting". */
    knows?: string
}) {
    return (
        <div className="flex items-start gap-3">
            <Snag mood="found" />
            <div className="min-w-0">
                <p className="font-mono text-ink-soft text-xs uppercase tracking-wider">
                    {era}
                    {knows ? ` · knows ${knows}` : ""}
                </p>
                <SnagBubble className="mt-1">{line}</SnagBubble>
            </div>
        </div>
    )
}
