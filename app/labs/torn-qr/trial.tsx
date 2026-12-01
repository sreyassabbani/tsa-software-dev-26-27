import { Check, X } from "lucide-react"
import { useEffect, useState } from "react"
import { namesMethod } from "@/app/translator/hint-labs"
import { Snag, SnagBubble } from "@/components/stage/snag"
import { TrailHeading } from "@/components/stage/trail"
import { Button } from "@/components/ui/button"
import { runSmudge, type Smudge, sampleMessage, smudgeKey } from "@/labs/torn-qr/smudge"
import { ReadEvidence } from "./read-evidence"
import { hand, rerun, run, snag } from "./script"
import { type Authored, type Card, type Earlier, makeInvention } from "./trail"

export function YourSteps({ author }: { author: Authored }) {
    return (
        <div className="grid gap-1 text-sm">
            <p>{author.rule.starts === "message" ? hand.originalOnly : hand.extraOnly}</p>
            <ul className="grid gap-1 empty:hidden">
                {author.rule.steps.map((step, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: the order is part of the method
                    <li key={index}>{hand.describe(step)}</li>
                ))}
            </ul>
        </div>
    )
}

export function TryStrip({
    card,
    revised,
    onToggle,
    onNext,
    onChange
}: {
    card: Extract<Card, { kind: "run" }>
    revised: boolean
    onToggle?: (spot: number) => void
    onNext?: () => void
    onChange?: () => void
}) {
    const example = { message: sampleMessage, spots: card.spots }
    return (
        <>
            <TrailHeading>{run.title}</TrailHeading>
            {card.author.via === "words" && !namesMethod("torn-qr", card.author.sentence) ? (
                <q className="qr-learner-quote break-words">{card.author.sentence}</q>
            ) : null}
            <ReadEvidence
                example={example}
                result={runSmudge(makeInvention(card.author), example)}
                onToggle={onToggle}
            />
            <details>
                <summary className="min-h-11 cursor-pointer py-2 font-semibold">{run.how}</summary>
                <YourSteps author={card.author} />
            </details>
            {onNext ? (
                <div className="qr-actions grid gap-2">
                    <Button type="button" onClick={onNext}>
                        {revised ? run.revisit : run.more}
                    </Button>
                    {onChange ? (
                        <Button type="button" tone="quiet" onClick={onChange}>
                            {run.edit}
                        </Button>
                    ) : null}
                </div>
            ) : null}
        </>
    )
}

function AttackPlayback({
    author,
    example,
    active
}: {
    author: Authored
    example: Smudge
    active: boolean
}) {
    const [shown, setShown] = useState(0)
    const [skipped, setSkipped] = useState(false)
    useEffect(() => {
        if (!active || matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setSkipped(true)
            return
        }
        if (skipped || shown >= example.spots.length) return
        const timer = setTimeout(() => setShown((n) => n + 1), 850)
        return () => clearTimeout(timer)
    }, [active, example.spots.length, shown, skipped])
    const playing = active && !skipped && shown < example.spots.length
    const frame = { ...example, spots: playing ? example.spots.slice(0, shown) : example.spots }
    return (
        <>
            <ReadEvidence
                example={frame}
                result={runSmudge(makeInvention(author), frame)}
                waiting={playing}
            />
            {playing ? (
                <Button type="button" tone="quiet" onClick={() => setSkipped(true)}>
                    {snag.skip}
                </Button>
            ) : null}
        </>
    )
}

export function SnagBreak({
    card,
    onChange,
    onReveal
}: {
    card: Extract<Card, { kind: "snag" }>
    onChange?: () => void
    onReveal?: () => void
}) {
    const { result } = card
    const broken = result.kind === "broken"
    const reviseFirst = broken && result.scope === "one-square-broke"
    let line = snag.held
    if (broken) {
        if (result.contrast === "same-smudge") line = snag.same
        else if (!reviseFirst) line = result.contrast ? snag.doubleAgain : snag.double
        else if (result.contrast === "different-result") line = snag.different
        else if (result.contrast) line = snag.next
        else line = snag.single
    }
    return (
        <>
            <TrailHeading>{broken ? snag.title : snag.heldTitle}</TrailHeading>
            <div className="flex items-center gap-2">
                <Snag mood={broken ? "found" : "impressed"} size={48} />
                <SnagBubble>{line}</SnagBubble>
            </div>
            {broken ? (
                <AttackPlayback author={card.author} example={result.example} active={!!onChange} />
            ) : null}
            {onChange && reviseFirst ? (
                <Button type="button" onClick={onChange}>
                    {snag.first}
                </Button>
            ) : null}
            {onReveal ? (
                <Button type="button" tone={reviseFirst ? "quiet" : "primary"} onClick={onReveal}>
                    {snag.reveal}
                </Button>
            ) : null}
            {onChange && !reviseFirst ? (
                <Button type="button" tone="quiet" onClick={onChange}>
                    {snag.first}
                </Button>
            ) : null}
        </>
    )
}

export function Rerun({
    before,
    after,
    cases,
    onNext
}: {
    before: Authored
    after: Authored
    cases: readonly Earlier[]
    onNext?: () => void
}) {
    const old = makeInvention(before)
    const current = makeInvention(after)
    return (
        <>
            <TrailHeading>{rerun.title}</TrailHeading>
            <ul className="grid gap-2.5">
                {cases.map(({ kind, example }) => {
                    const prev = runSmudge(old, example)
                    const next = runSmudge(current, example)
                    const label =
                        kind === "original"
                            ? rerun.original
                            : kind === "own"
                              ? rerun.own
                              : rerun.snag
                    const status = next.correct
                        ? prev.correct
                            ? rerun.stillWorks
                            : rerun.fixed
                        : prev.correct
                          ? rerun.regressed
                          : rerun.stillBroken
                    const Icon = next.correct ? Check : X
                    return (
                        <li
                            key={smudgeKey(example)}
                            className="rounded-tile bg-paper-deep px-3 py-2"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-1">
                                <strong>{label}</strong>
                                <span
                                    className={`inline-flex items-center gap-1 text-sm font-semibold ${next.correct ? "text-green-800" : "text-red-800"}`}
                                >
                                    <Icon size={16} aria-hidden="true" />
                                    {status}
                                </span>
                            </div>
                            <p className="flex flex-wrap gap-x-2 text-xs">
                                <span className="font-mono">{example.message.join(" ")}</span>
                                {example.spots.length ? (
                                    <span>{rerun.spots(example.spots)}</span>
                                ) : null}
                            </p>
                            <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                <p>
                                    {rerun.before}{" "}
                                    <strong className="block">{rerun.read(prev)}</strong>
                                </p>
                                <p>
                                    {rerun.now}{" "}
                                    <strong className="block">{rerun.read(next)}</strong>
                                </p>
                            </div>
                            <details>
                                <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-semibold">
                                    {rerun.evidence}
                                </summary>
                                <ReadEvidence example={example} result={next} />
                            </details>
                        </li>
                    )
                })}
            </ul>
            {onNext ? (
                <Button type="button" onClick={onNext}>
                    {rerun.more}
                </Button>
            ) : null}
        </>
    )
}
