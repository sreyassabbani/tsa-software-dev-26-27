import type { learningRecord } from "@/app/lib/learning-record"

export type LearningRow = ReturnType<typeof learningRecord>[number]

export function ReasonCard({ row, title = row.title }: { row: LearningRow; title?: string }) {
    return (
        <>
            <h3 className="font-semibold">{title}</h3>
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
