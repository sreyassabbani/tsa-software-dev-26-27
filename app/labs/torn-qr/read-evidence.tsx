import { Check, Minus, X } from "lucide-react"
import type { Smudge, SmudgeRun } from "@/labs/torn-qr/smudge"
import { run } from "./script"
import { Strip } from "./strip"

export const messageCells = (message: readonly (0 | 1)[]) =>
    message.map((bit) => ({ bit, added: false }))

export function ReadResult({ result }: { result: SmudgeRun }) {
    const ambiguous = result.decoded.kind === "ambiguous"
    const Icon = result.correct ? Check : ambiguous ? Minus : X
    const status = result.correct ? run.right : ambiguous ? run.uncertain : run.wrong
    return (
        <div className="grid gap-1 rounded-tile bg-paper-deep px-3 py-2" aria-live="polite">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <span className="text-sm font-semibold">{run.result}</span>
                <strong className="font-mono">{run.resultFor(result.decoded)}</strong>
            </div>
            <div
                className={`flex items-center gap-1.5 text-sm font-semibold ${result.correct ? "text-green-800" : "text-red-800"}`}
            >
                <Icon size={17} aria-hidden="true" />
                {status}
            </div>
            {ambiguous ? (
                <p className="text-sm text-ink-soft">
                    {run.closestCount(result.candidates.length, result.decoded.distance)}
                </p>
            ) : null}
        </div>
    )
}

export function Candidates({ result }: { result: SmudgeRun }) {
    return (
        <ul aria-label={run.candidates} className="grid gap-3">
            {result.candidates.map(({ word, strip }) => {
                const label = run.candidate(word.join(" "), result.decoded.distance)
                const differences = strip.flatMap(({ bit }, i) =>
                    bit === result.seen[i]?.bit ? [] : [i]
                )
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
        <div className="grid gap-3">
            <div className="grid gap-1.5">
                <p className="text-sm font-semibold text-you-edge">{run.sent}</p>
                <Strip label={run.sent} cells={result.sent} />
            </div>
            <div className="grid gap-1.5">
                <p className="text-sm font-semibold">{run.received}</p>
                {onToggle ? <p className="text-sm text-ink-soft">{run.action}</p> : null}
                <Strip
                    label={run.received}
                    cells={result.seen}
                    scratches={example.spots}
                    onToggle={onToggle}
                />
                {result.blank ? <p className="text-sm">{run.blank(result.blank)}</p> : null}
            </div>
            {waiting ? null : (
                <>
                    <ReadResult result={result} />
                    {example.spots.length ? (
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
