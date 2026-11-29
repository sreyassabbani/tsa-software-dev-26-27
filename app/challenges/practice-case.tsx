import { useState } from "react"
import { Button } from "@/components/ui/button"
import { type PracticeAttempt, practiceEntryLimit } from "@/labs/mixed-challenges/attempts"
import { type PracticeChallenge, pickup } from "@/labs/mixed-challenges/challenges"

function CaseRecords({ challenge }: { challenge: PracticeChallenge }) {
    if (challenge.kind === "pickup") {
        return (
            <dl className="sheet grid gap-3">
                <div>
                    <dt className="font-semibold">Pickup desk closes</dt>
                    <dd>{pickup.deskCloses}</dd>
                </div>
                <div>
                    <dt className="font-semibold">Bus arrives</dt>
                    <dd>{pickup.busArrives}</dd>
                </div>
                <div>
                    <dt className="font-semibold">Caretaker can hand out kits until</dt>
                    <dd>{pickup.caretakerLeaves}</dd>
                </div>
            </dl>
        )
    }
    if (challenge.kind === "checkout") {
        return (
            <ul className="grid gap-2">
                {challenge.records.map(({ name, bin, origin }) => (
                    <li key={name} className="sheet">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                            <strong>{name}</strong>
                            <span className="font-mono">Bin {bin}</span>
                        </div>
                        <p className="mt-1 text-ink-soft">{origin}</p>
                    </li>
                ))}
            </ul>
        )
    }
    return (
        <ul className="grid gap-2" aria-label="Ranked ballots">
            {challenge.ballots.map(({ count, ranking }) => (
                <li key={ranking[0]} className="sheet flex flex-wrap justify-between gap-x-4">
                    <span className="font-semibold">{count} students</span>
                    <span>{ranking.join(" → ")}</span>
                </li>
            ))}
        </ul>
    )
}

export function PracticeCase({
    challenge,
    last,
    onSubmit
}: {
    challenge: PracticeChallenge
    last: boolean
    onSubmit: (attempt: PracticeAttempt) => void
}) {
    const [action, setAction] = useState("")
    const [reason, setReason] = useState("")
    const ready = Boolean(action.trim() && reason.trim())

    return (
        <div className="mt-4 grid items-start gap-6 md:grid-cols-2">
            <section aria-labelledby="case-records">
                <p className="max-w-prose">{challenge.prompt}</p>
                <h2 id="case-records" className="mb-2 mt-4 font-semibold">
                    Records
                </h2>
                <CaseRecords challenge={challenge} />
            </section>
            <form
                className="grid gap-4"
                onSubmit={(event) => {
                    event.preventDefault()
                    if (ready)
                        onSubmit({ id: challenge.id, action: action.trim(), reason: reason.trim() })
                }}
            >
                <label className="grid gap-2 font-semibold">
                    {challenge.question}
                    <input
                        className="field min-h-11 font-normal"
                        value={action}
                        maxLength={practiceEntryLimit}
                        required
                        onChange={(event) => setAction(event.target.value)}
                    />
                </label>
                <label className="grid gap-2 font-semibold">
                    What in the records made you decide?
                    <textarea
                        className="field font-normal"
                        rows={3}
                        value={reason}
                        maxLength={practiceEntryLimit}
                        required
                        onChange={(event) => setReason(event.target.value)}
                    />
                </label>
                <Button type="submit" width="full" disabled={!ready}>
                    {last ? "See the comparison" : "Save decision and continue"}
                </Button>
            </form>
        </div>
    )
}
