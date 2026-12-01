import type { ReactNode } from "react"

export function Objection({
    children,
    judgment,
    evidence
}: {
    children: ReactNode
    judgment: ReactNode
    evidence?: ReactNode
}) {
    return (
        <section className="grid gap-4" aria-label="A new set of ballots">
            {children}
            {judgment}
            {evidence}
        </section>
    )
}

const checkStatus = {
    same: { label: "✓ Picks the same place", color: "text-pass" },
    different: { label: "✗ Picks a different place", color: "text-fail" },
    irrelevant: { label: "The comparison changed", color: "text-ink-soft" }
} as const

export function PinnedChecks({
    checks
}: {
    checks: readonly {
        id: string
        label: string
        status: keyof typeof checkStatus
        evidence: ReactNode
        votes?: ReactNode
    }[]
}) {
    const matched = checks.filter((check) => check.status === "same").length
    return (
        <section
            aria-label="Votes you’ve already tried"
            className="rounded-tile border border-rule bg-surface p-3 sm:p-4"
        >
            <h2 className="font-semibold">Votes you’ve already tried</h2>
            <p className="mt-1 text-sm text-ink-soft">
                Your rule agrees with the friends’ comparison on {matched} of {checks.length}{" "}
                {checks.length === 1 ? "vote" : "votes"}.
            </p>
            <ul className="mt-2 divide-y divide-rule" aria-label="Earlier votes">
                {checks.map((check) => {
                    const status = checkStatus[check.status]
                    return (
                        <li key={check.id} className="grid gap-2 py-3 last:pb-0">
                            <h3 className="font-semibold">{check.label}</h3>
                            <p className={`text-sm font-semibold ${status.color}`}>
                                {status.label}
                            </p>
                            <div className="text-sm text-ink-soft">{check.evidence}</div>
                            {check.votes ? (
                                <details>
                                    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">
                                        See these votes
                                    </summary>
                                    {check.votes}
                                </details>
                            ) : null}
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}

export function SideBySide({ left, right }: { left: ReactNode; right: ReactNode }) {
    return (
        <div className="stage-compare grid grid-cols-2 gap-3 sm:gap-6">
            <div className="min-w-0 border-rule border-t-2 pt-3">{left}</div>
            <div className="min-w-0 border-rule border-t-2 pt-3">{right}</div>
        </div>
    )
}

export function RuleReveal({ yours, theirs }: { yours: ReactNode; theirs: ReactNode }) {
    return <SideBySide left={yours} right={theirs} />
}

export function RuleTransfer({
    yours,
    official,
    children
}: {
    yours: ReactNode
    official: ReactNode
    children: ReactNode
}) {
    return (
        <div className="grid gap-4">
            <SideBySide left={yours} right={official} />
            {children}
        </div>
    )
}
