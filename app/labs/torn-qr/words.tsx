import type { TranslateResult } from "@/app/translator/client"
import { namesMethod } from "@/app/translator/hint-labs"
import { TrailHeading } from "@/components/stage/trail"
import { Button } from "@/components/ui/button"
import { type QrRule, traceWord } from "@/labs/torn-qr"
import { sampleMessage } from "@/labs/torn-qr/smudge"
import { Opening } from "./opening"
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

type WordsCard = Extract<Card, { kind: "stuck" }> | ({ kind: "opening" | "words" } & Input)

export function Words({ card, actions }: { card: WordsCard; actions?: WordActions }) {
    const start = card.kind === "opening"
    const problem = card.kind === "stuck" ? card.problem : undefined
    const guidance = problem && problemText(problem)
    return (
        <>
            {start ? (
                <Opening />
            ) : guidance ? (
                <div className="grid gap-2" aria-live="polite">
                    <TrailHeading>{guidance.title}</TrailHeading>
                    {guidance.body ? <p>{guidance.body}</p> : null}
                </div>
            ) : (
                <TrailHeading>{writing.title}</TrailHeading>
            )}
            {actions ? (
                <SentenceBox
                    sentence={card.sentence}
                    label={start ? opening.ask : writing.sentence}
                    help={start ? opening.help : undefined}
                    submit={opening.submit}
                    setSentence={actions.edit}
                    onRead={actions.read}
                    onHand={actions.hand}
                    hintFor={problem ? card.sentence : undefined}
                    localHint={problem?.kind === "unavailable"}
                />
            ) : null}
        </>
    )
}

function problemText(problem: Extract<Card, { kind: "stuck" }>["problem"]) {
    switch (problem.kind) {
        case "collision":
            return {
                title: reading.collision,
                body: reading.collisionFor(problem.first, problem.second, problem.sent)
            }
        case "same":
            return { title: reading.same }
        case "unavailable":
            return { title: reading.unavailable, body: reading.errors[problem.reason] }
        case "needs-detail":
            return { title: reading.details[problem.detail] }
        case "named-method":
            return { title: reading.named, body: reading.ownWords }
        default:
            return { title: reading.stuck, body: reading.noMeaning }
    }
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
            <TrailHeading>{reading.ambiguous}</TrailHeading>
            {namesMethod("torn-qr", card.sentence) ? null : (
                <q className="break-words text-sm text-ink-soft">{card.sentence}</q>
            )}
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
