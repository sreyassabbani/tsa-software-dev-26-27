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

export function PinnedChecks({
    checks
}: {
    checks: readonly { id: string; label: string; passed: boolean; evidence: ReactNode }[]
}) {
    const passed = checks.filter((check) => check.passed).length
    return (
        <section
            aria-label="Pinned checks"
            className="rounded-tile border border-rule bg-surface p-3 sm:p-4"
        >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-semibold">Pinned checks</h2>
                <span className="font-mono text-xs text-ink-soft">
                    {passed} of {checks.length} passed
                </span>
            </div>
            <ul className="mt-2 divide-y divide-rule">
                {checks.map((check) => (
                    <li key={check.id} className="py-2 last:pb-0">
                        <p
                            className={
                                check.passed ? "font-semibold text-pass" : "font-semibold text-fail"
                            }
                        >
                            {check.passed ? "✓ Pass" : "✗ Fail"}
                            <span className="ml-2 font-medium text-ink">{check.label}</span>
                        </p>
                        <div className="mt-1 text-sm text-ink-soft">{check.evidence}</div>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export function SideBySide({ left, right }: { left: ReactNode; right: ReactNode }) {
    return (
        <div className="grid grid-cols-2 gap-3 sm:gap-6">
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
