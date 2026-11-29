import { Fragment } from "react"

export type FailureRow = { readonly label: string; readonly value: string }

/**
 * The smallest concrete failure the adversary found, in a form a judge can
 * check by eye: two messages that look the same, the bit that was missed, the
 * five ballots that pick the wrong winner. Never just "insecure".
 */
export function FailurePanel({
    technique,
    rows,
    explanation
}: {
    technique: { readonly name: string; readonly by: string; readonly when: string }
    rows: readonly FailureRow[]
    explanation: string
}) {
    return (
        <section aria-label="What broke" className="rounded-tile border border-fail/40 p-4">
            <p className="font-mono text-fail text-xs uppercase tracking-wider">
                ✗ Broken by {technique.name} · {technique.by}, {technique.when}
            </p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                {rows.map((row) => (
                    <Fragment key={row.label}>
                        <dt className="text-ink-soft text-sm">{row.label}</dt>
                        <dd className="font-mono text-sm [overflow-wrap:anywhere]">{row.value}</dd>
                    </Fragment>
                ))}
            </dl>
            <p className="mt-3 text-[15px] leading-snug">{explanation}</p>
        </section>
    )
}
