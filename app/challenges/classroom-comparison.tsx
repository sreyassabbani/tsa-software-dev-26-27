import { useState } from "react"
import { availableComparisons, type ClassroomSubmission } from "@/app/lib/classroom-comparison"
import { ClassroomResults } from "./classroom-results"

export function ClassroomComparison({
    submissions,
    onRemove
}: {
    submissions: readonly ClassroomSubmission[]
    onRemove: (number: number) => void
}) {
    const [selected, setSelected] = useState("")
    const { cases, pairs } = availableComparisons(submissions)
    const activePair = pairs.find(({ id }) => id === selected)
    const activeCase = activePair
        ? undefined
        : (cases.find(({ id }) => id === selected) ?? cases[0])
    const active = activePair ?? activeCase
    if (!active) return null

    return (
        <>
            <label className="mt-4 grid max-w-lg gap-2 font-semibold">
                Case or pair to compare
                <select
                    className="field font-normal"
                    value={active.id}
                    onChange={(event) => setSelected(event.target.value)}
                >
                    <optgroup label="One case across records">
                        {cases.map(({ id, title }) => (
                            <option key={id} value={id}>
                                {title}
                            </option>
                        ))}
                    </optgroup>
                    {pairs.length > 0 && (
                        <optgroup label="Two cases within each record">
                            {pairs.map(({ id, title }) => (
                                <option key={id} value={id}>
                                    {title}
                                </option>
                            ))}
                        </optgroup>
                    )}
                </select>
            </label>
            {activePair && <p className="mt-3 max-w-prose text-ink-soft">{activePair.prompt}</p>}
            <ClassroomResults
                submissions={submissions}
                onRemove={onRemove}
                view={
                    activePair
                        ? { kind: "pair", cases: activePair.cases }
                        : { kind: "case", id: active.id }
                }
            />
        </>
    )
}
