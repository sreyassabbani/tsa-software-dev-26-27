import {
    type ClassroomPair,
    type ClassroomSubmission,
    caseTitle,
    contrastDetail
} from "@/app/lib/classroom-comparison"
import { Button } from "@/components/ui/button"
import { ReasonCard } from "./reason-card"

type View =
    | { readonly kind: "case"; readonly id: string }
    | { readonly kind: "pair"; readonly cases: ClassroomPair["cases"] }

function Pair({
    submission,
    cases
}: {
    submission: ClassroomSubmission
    cases: ClassroomPair["cases"]
}) {
    return (
        <>
            <h3 className="font-semibold">Record {submission.number}</h3>
            <div className="grid gap-3 md:grid-cols-2">
                {cases.map((id) => {
                    const row = submission.rows.find((candidate) => candidate.id === id)
                    return (
                        <section
                            key={id}
                            className="min-w-0 space-y-2 rounded border border-rule bg-paper p-3"
                        >
                            {row ? (
                                <ReasonCard row={row} heading="h4" context={contrastDetail(id)} />
                            ) : (
                                <>
                                    <h4 className="font-semibold">{caseTitle(id)}</h4>
                                    <p className="text-ink-soft">
                                        This record has no response for this case.
                                    </p>
                                </>
                            )}
                        </section>
                    )
                })}
            </div>
        </>
    )
}

export function ClassroomResults({
    submissions,
    onRemove,
    view
}: {
    submissions: readonly ClassroomSubmission[]
    onRemove: (number: number) => void
    view: View
}) {
    return (
        <ul className={view.kind === "pair" ? "mt-4 grid gap-3" : "mt-4 grid gap-3 md:grid-cols-2"}>
            {submissions.map((submission) => {
                const { number, rows } = submission
                const row = view.kind === "case" ? rows.find(({ id }) => id === view.id) : undefined
                return (
                    <li
                        key={number}
                        className={
                            view.kind === "pair"
                                ? "min-w-0 space-y-2 break-words border-rule border-t pt-3"
                                : "sheet min-w-0 space-y-2 break-words"
                        }
                    >
                        {view.kind === "pair" ? (
                            <Pair submission={submission} cases={view.cases} />
                        ) : row ? (
                            <ReasonCard row={row} title={`Record ${number}`} />
                        ) : (
                            <>
                                <h3 className="font-semibold">Record {number}</h3>
                                <p className="text-ink-soft">
                                    This record has no response for this case.
                                </p>
                            </>
                        )}
                        <Button
                            tone="bare"
                            type="button"
                            aria-label={`Remove record ${number}`}
                            onClick={() => onRemove(number)}
                        >
                            Remove
                        </Button>
                    </li>
                )
            })}
        </ul>
    )
}
