import { ScanLine } from "lucide-react"
import type { TranslateResult } from "@/app/translator/client"
import { TrailHeading } from "@/components/stage/trail"
import { Button } from "@/components/ui/button"
import { type QrRule, traceWord } from "@/labs/torn-qr"
import { sampleMessage } from "@/labs/torn-qr/smudge"
import { messageCells } from "./read-evidence"
import { hand, opening, reading, writing } from "./script"
import { SentenceBox } from "./sentence-box"
import { Strip } from "./strip"
import type { Authored, Card, Input } from "./trail"

export type WordActions = {
    edit: (text: string) => void
    hand: () => void
    words: () => void
    read: (text: string, result: TranslateResult<"torn-qr">) => void
    accept: (author: Authored) => void
}

function Opening() {
    return (
        <>
            <h1 className="editorial-title">{opening.title}</h1>
            <p>{opening.story}</p>
            <div className="qr-opening-evidence">
                <div className="qr-scan" aria-hidden="true">
                    <div className="qr-scan-code">
                        <img
                            width={116}
                            height={116}
                            src="/print/torn-qr-still-readable.svg"
                            alt=""
                        />
                    </div>
                    <div className="qr-scan-menu flex items-center gap-2 rounded-tile bg-white p-2 font-bold text-sm">
                        <ScanLine className="shrink-0 text-green-800" size={20} />
                        {opening.menu}
                    </div>
                </div>
                <p>{opening.setup}</p>
                <div className="grid gap-1">
                    <p className="font-semibold text-sm">{opening.sample}</p>
                    <Strip label={opening.sample} cells={messageCells(sampleMessage)} />
                </div>
            </div>
        </>
    )
}

type WordsCard = Extract<Card, { kind: "stuck" }> | ({ kind: "opening" | "words" } & Input)

export function Words({ card, actions }: { card: WordsCard; actions?: WordActions }) {
    const start = card.kind === "opening"
    const problem = card.kind === "stuck" ? card.problem : undefined
    const collision = problem?.kind === "collision"
    const issue = collision
        ? reading.collisionFor(problem.first, problem.second, problem.sent)
        : problem?.kind === "unavailable"
          ? reading.errors[problem.reason]
          : problem?.kind === "needs-detail"
            ? reading.details[problem.detail]
            : problem && problem.kind !== "same"
              ? reading.noMeaning
              : undefined
    return (
        <>
            {start ? (
                <Opening />
            ) : (
                <TrailHeading>
                    {collision
                        ? reading.collision
                        : problem?.kind === "same"
                          ? reading.same
                          : problem
                            ? reading.stuck
                            : writing.title}
                </TrailHeading>
            )}
            {issue ? <p>{issue}</p> : null}
            {actions ? (
                <SentenceBox
                    sentence={card.sentence}
                    label={start ? opening.ask : writing.sentence}
                    submit={start ? opening.submit : problem ? writing.retry : writing.rerun}
                    setSentence={actions.edit}
                    onRead={actions.read}
                    onHand={actions.hand}
                    hintFor={problem ? card.sentence : undefined}
                />
            ) : null}
        </>
    )
}

export function Choices({
    card,
    actions
}: {
    card: Extract<Card, { kind: "choices" }>
    actions?: WordActions
}) {
    const options = card.rules.map((rule: QrRule) => {
        return { rule, sent: traceWord(sampleMessage, rule) }
    })
    return (
        <>
            <TrailHeading>{reading.ambiguous(options.length)}</TrailHeading>
            {options.map(({ rule, sent }, index) => (
                <div
                    className="grid gap-2 border-rule border-b pb-3 last:border-b-0"
                    key={JSON.stringify(rule)}
                >
                    <p className="font-semibold">
                        {rule.starts === "message" ? hand.originalOnly : hand.extraOnly}
                    </p>
                    {rule.steps.length ? (
                        <ul className="grid gap-1">
                            {rule.steps.map((step, i) => (
                                // biome-ignore lint/suspicious/noArrayIndexKey: each step has its own position
                                <li className="text-sm" key={i}>
                                    {hand.describe(step)}
                                </li>
                            ))}
                        </ul>
                    ) : null}
                    <Strip label={hand.preview} cells={sent} />
                    {actions ? (
                        <Button
                            type="button"
                            tone="quiet"
                            onClick={() =>
                                actions.accept({ rule, sentence: card.sentence, via: "words" })
                            }
                        >
                            {reading.option(index)}
                        </Button>
                    ) : null}
                </div>
            ))}
            {actions ? (
                <Button type="button" tone="quiet" onClick={actions.words}>
                    {writing.back}
                </Button>
            ) : null}
        </>
    )
}
