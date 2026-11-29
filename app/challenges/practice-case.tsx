import { useState } from "react"
import { Button } from "@/components/ui/button"
import { type PracticeAttempt, practiceEntryLimit } from "@/labs/mixed-challenges/attempts"
import type { PracticeChallenge, RecordSlot } from "@/labs/mixed-challenges/challenges"
import { PracticeRecords } from "./practice-records"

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
    const [marked, setMarked] = useState<readonly RecordSlot[]>([])

    function toggleRecord(slot: RecordSlot) {
        setMarked((current) =>
            current.includes(slot) ? current.filter((item) => item !== slot) : [...current, slot]
        )
    }
    const ready = Boolean(action.trim() && reason.trim())

    return (
        <div className="mt-4 grid items-start gap-6 md:grid-cols-2">
            <section aria-labelledby="case-records">
                <p className="max-w-prose">{challenge.prompt}</p>
                <h2 id="case-records" className="mb-2 mt-4 font-semibold">
                    Records
                </h2>
                <p className="mb-2 text-sm text-ink-soft">Mark any records you used.</p>
                <PracticeRecords challenge={challenge} marked={marked} onToggle={toggleRecord} />
            </section>
            <form
                className="grid gap-4"
                onSubmit={(event) => {
                    event.preventDefault()
                    if (ready)
                        onSubmit({
                            id: challenge.id,
                            action: action.trim(),
                            reason: reason.trim(),
                            marked
                        })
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
                        rows={2}
                        placeholder="One sentence is enough."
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
