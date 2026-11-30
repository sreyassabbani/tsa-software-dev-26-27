import type { learningRecord } from "@/app/lib/learning-record"

export type LearningRow = ReturnType<typeof learningRecord>[number]

export function ReasonCard({
    row,
    title = row.title,
    heading: Heading = "h3",
    context
}: {
    row: LearningRow
    title?: string
    heading?: "h3" | "h4"
    context?: string
}) {
    return (
        <>
            <Heading className="font-semibold">{title}</Heading>
            {context && <p className="text-sm text-ink-soft">{context}</p>}
            <p>{row.decision}</p>
            {row.marks.length > 0 && (
                <ul aria-label="Marked evidence" className="flex flex-wrap gap-2">
                    {row.marks.map((mark) => (
                        <li
                            key={mark}
                            className="rounded border border-rule bg-paper px-2 py-1 text-sm"
                        >
                            {mark}
                        </li>
                    ))}
                </ul>
            )}
            <blockquote className="whitespace-pre-wrap border-rule border-l-2 pl-3">
                {row.reason}
            </blockquote>
        </>
    )
}
