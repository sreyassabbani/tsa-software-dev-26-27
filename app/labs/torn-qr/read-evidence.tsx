import { Check, CircleHelp, ScanLine, Smartphone, X } from "lucide-react"
import type { Smudge, SmudgeRun } from "@/labs/torn-qr/smudge"
import { run } from "./script"
import { Strip } from "./strip"

export const messageCells = (message: readonly (0 | 1)[]) =>
    message.map((bit) => ({ bit, added: false }))

export function PossibleSquares({ spots }: { spots: readonly number[] }) {
    return (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span>{run.possible}</span>
            <ul aria-label={run.possible} className="flex flex-wrap gap-1">
                {spots.map((spot) => (
                    <li
                        key={spot}
                        className="grid size-6 place-items-center rounded border border-gold bg-gold-soft font-mono font-semibold text-ink"
                    >
                        {spot + 1}
                    </li>
                ))}
            </ul>
        </div>
    )
}

export function ReadResult({ result, message }: { result: SmudgeRun; message: Smudge["message"] }) {
    const { decoded, outcome, located, possibleSpots } = result
    const ambiguous = decoded.kind === "ambiguous"
    const Icon = result.correct ? Check : ambiguous ? CircleHelp : X
    const status = {
        clean: run.right,
        fixed: located === undefined ? run.fixed : run.fixedAt(located),
        missed: run.missed,
        misread: run.misread,
        noticed: possibleSpots.length ? run.noticed : run.noticedMany,
        unclear: run.uncertain
    }[outcome]
    return (
        <div className="qr-read-result grid gap-2" aria-live="polite">
            <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-1">
                    <span className="text-sm font-semibold">{run.comparedTo}</span>
                    <strong className="font-mono">{message.join(" ")}</strong>
                </div>
                <div className="grid gap-1">
                    <span className="flex items-center gap-1.5 text-sm font-semibold">
                        <Smartphone size={16} aria-hidden="true" />
                        {decoded.kind === "decoded" ? run.result : run.noResult}
                    </span>
                    {decoded.kind === "decoded" ? (
                        <strong className="font-mono">{run.resultFor(result)}</strong>
                    ) : null}
                </div>
            </div>
            <div
                className={`flex items-center gap-1.5 text-sm font-semibold ${result.correct ? "text-green-800" : ambiguous ? "text-amber-900" : "text-red-800"}`}
            >
                <Icon size={17} aria-hidden="true" className="shrink-0" />
                {status}
            </div>
            {possibleSpots.length ? (
                <PossibleSquares spots={possibleSpots} />
            ) : ambiguous ? (
                <p className="text-sm text-ink-soft">
                    {run.closestCount(result.candidates.length, decoded.distance)}
                </p>
            ) : null}
        </div>
    )
}

export function Candidates({ result }: { result: SmudgeRun }) {
    return (
        <ul aria-label={run.candidates} className="grid gap-3">
            {result.candidates.map(({ word, strip, differences }) => {
                const label = run.candidate(word.join(" "), result.decoded.distance)
                return (
                    <li key={word.join("")} className="grid gap-1">
                        <strong className="text-sm">{label}</strong>
                        <Strip label={label} cells={strip} scratches={differences} />
                    </li>
                )
            })}
        </ul>
    )
}

export function ReadEvidence({
    example,
    result,
    onToggle,
    waiting = false
}: {
    example: Smudge
    result: SmudgeRun
    onToggle?: (i: number) => void
    waiting?: boolean
}) {
    return (
        <div className="qr-read-evidence grid gap-3">
            <div className="qr-strip-panel grid gap-1.5">
                <p className="text-sm font-semibold text-you-edge">{run.sent}</p>
                <Strip label={run.sent} cells={result.sent} />
            </div>
            <div className="qr-strip-panel grid gap-1.5">
                <p className="text-sm font-semibold">{run.received}</p>
                <Strip
                    label={run.received}
                    cells={result.seen}
                    scratches={example.spots}
                    onToggle={onToggle}
                />
                {onToggle ? <p className="text-sm text-ink-soft">{run.action}</p> : null}
                {result.blank ? <p className="text-sm">{run.blank(result.blank)}</p> : null}
            </div>
            {waiting ? (
                <output className="qr-scan-status">
                    <ScanLine size={20} aria-hidden="true" />
                    {run.scanning}
                </output>
            ) : (
                <>
                    <ReadResult result={result} message={example.message} />
                    {result.decoded.distance > 0 ? (
                        <details>
                            <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                                {run.closest}
                            </summary>
                            <Candidates result={result} />
                        </details>
                    ) : null}
                </>
            )}
        </div>
    )
}
