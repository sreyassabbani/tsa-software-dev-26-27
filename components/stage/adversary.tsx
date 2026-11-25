/**
 * The adversary's mark. This is a placeholder until a teammate draws the
 * character: geometric on purpose, with no face and nothing generated.
 */
export function AdversaryMark({ size = 40, className }: { size?: number; className?: string }) {
    return (
        <svg
            role="img"
            aria-label="The adversary"
            width={size}
            height={size}
            viewBox="0 0 40 40"
            className={className}
        >
            <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M9 20 H31" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="26" cy="20" r="4.5" fill="currentColor" />
        </svg>
    )
}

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
            <AdversaryMark size={32} className="mt-0.5 shrink-0" />
            <div>
                <p className="font-mono text-ink-soft text-xs uppercase tracking-wider">
                    {era}
                    {knows ? ` · knows ${knows}` : ""}
                </p>
                <p className="text-[17px] leading-snug">{line}</p>
            </div>
        </div>
    )
}
