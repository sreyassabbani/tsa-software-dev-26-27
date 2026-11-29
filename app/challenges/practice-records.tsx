import { Check, Clock3, FileText } from "lucide-react"
import type { ReactNode } from "react"
import {
    type PracticeChallenge,
    pickupRecords,
    type RecordSlot,
    recordSlots
} from "@/labs/mixed-challenges/challenges"

export function PracticeRecords({
    challenge,
    marked,
    onToggle
}: {
    challenge: PracticeChallenge
    marked: readonly RecordSlot[]
    onToggle: (slot: RecordSlot) => void
}) {
    return (
        <ul
            className={
                challenge.kind === "pickup"
                    ? "relative grid gap-2 border-rule border-l-2 pl-4"
                    : "grid gap-2"
            }
        >
            {recordSlots.map((slot) => (
                <li key={slot}>
                    <button
                        type="button"
                        aria-pressed={marked.includes(slot)}
                        className="sheet flex w-full min-w-0 items-center gap-3 text-left hover:border-accent aria-pressed:border-accent"
                        onClick={() => onToggle(slot)}
                    >
                        <RecordContent challenge={challenge} slot={slot} />
                        <span
                            aria-hidden="true"
                            className="ml-auto grid size-5 shrink-0 place-items-center rounded border border-current text-accent"
                        >
                            {marked.includes(slot) && <Check className="size-3.5" />}
                        </span>
                    </button>
                </li>
            ))}
        </ul>
    )
}

function RecordContent({
    challenge,
    slot
}: {
    challenge: PracticeChallenge
    slot: RecordSlot
}): ReactNode {
    if (challenge.kind === "pickup") {
        const { label, time } = pickupRecords[slot]
        return (
            <>
                <Clock3 aria-hidden="true" className="size-5 shrink-0 text-ink-soft" />
                <span>
                    <span className="block font-mono font-semibold">{time}</span>
                    <span className="block text-ink-soft">{label}</span>
                </span>
            </>
        )
    }

    if (challenge.kind === "checkout") {
        const record = challenge.records[slot]
        return (
            <>
                <span className="grid min-w-11 shrink-0 place-items-center rounded border border-rule bg-paper p-1 font-mono leading-tight">
                    <span className="text-xs">Bin</span>
                    <strong className="text-lg">{record.bin}</strong>
                </span>
                <span className="min-w-0">
                    <span className="block font-semibold">{record.name}</span>
                    <span className="block text-sm text-ink-soft">{record.origin}</span>
                </span>
            </>
        )
    }

    const ballot = challenge.ballots[slot]
    return (
        <>
            <FileText aria-hidden="true" className="size-5 shrink-0 text-ink-soft" />
            <span className="min-w-0">
                <span className="block font-semibold">{ballot.count} students</span>
                <span className="mt-1 flex flex-wrap gap-1">
                    {ballot.ranking.map((trip, index) => (
                        <span
                            key={trip}
                            className="rounded border border-rule bg-paper px-1.5 text-sm"
                        >
                            <span className="mr-1 font-mono text-ink-soft">{index + 1}</span>
                            {trip}
                        </span>
                    ))}
                </span>
            </span>
        </>
    )
}
