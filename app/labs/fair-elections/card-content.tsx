import { Lightbulb } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Draft, VotingRule } from "@/labs/fair-elections"
import { Baseball, BaseballAnswer } from "./baseball"
import { CardHeading, ComposeRule, SentenceForm } from "./compose-rule"
import { HintSentence } from "./hint-sentence"
import { HistoryReveal } from "./history-view"
import { EarlierGroups, ObjectionVerdict, VotingObjection } from "./objections"
import { MissingDetail, ReadBack, Readings } from "./read-back"
import { draftFromDetail } from "./reading-state"
import { change, reading } from "./script"
import type { DinnerCard, Writing } from "./trail"
import type { useDinnerTrail } from "./use-dinner-trail"

type Actions = ReturnType<typeof useDinnerTrail>

function failedMessage(card: Extract<DinnerCard, { kind: "could-not-read" }>) {
    switch (card.reason) {
        case "stuck":
            return reading.stuckFallback
        case "offline":
            return reading.offline
        case "no-model":
            return reading.noModel
        case "named-method":
            return reading.namedMethod
        case "unsupported":
            return card.draft?.parts[0]?.kind === "one-on-one"
                ? reading.partial
                : reading.unsupported
        case "timeout":
            return reading.failed
        default:
            return reading.noModel
    }
}

export function CardContent({
    card,
    after,
    actions,
    hasGroup
}: {
    card: DinnerCard
    after?: DinnerCard
    actions?: Actions
    hasGroup: boolean
}) {
    const edit = (writing: Writing, way: Writing["way"], draft = writing.draft) =>
        actions?.append({ kind: "editor", writing: { ...writing, way, draft } })
    const read = (writing: Writing, text: string) =>
        actions?.append({ kind: "reading", writing: { ...writing, way: "words", text } })
    switch (card.kind) {
        case "problem":
        case "editor":
        case "change":
            return (
                <ComposeRule
                    kind={card.kind}
                    writing={card.writing}
                    hasGroup={hasGroup}
                    onText={
                        actions &&
                        ((text: string) =>
                            actions.revise({ ...card, writing: { ...card.writing, text } }))
                    }
                    onDraft={
                        actions &&
                        ((draft: Draft) =>
                            actions.revise({ ...card, writing: { ...card.writing, draft } }))
                    }
                    onRead={actions && ((text: string) => read(card.writing, text))}
                    onHand={actions && (() => edit(card.writing, "steps"))}
                    onWords={actions && (() => edit(card.writing, "words"))}
                    onHint={
                        actions &&
                        (() =>
                            actions.append({
                                kind: "could-not-read",
                                reason: "stuck",
                                writing: card.writing,
                                sentence: card.writing.text.trim(),
                                help: { kind: "pending" }
                            }))
                    }
                    onRun={
                        actions &&
                        ((rule: VotingRule) =>
                            actions.append({ kind: "read-back", rule, writing: card.writing }))
                    }
                />
            )
        case "reading":
            return (
                <>
                    <div aria-live="polite">
                        <CardHeading mood="thinking">{reading.working}</CardHeading>
                    </div>
                    {actions ? (
                        <Button
                            tone="quiet"
                            className="justify-self-start"
                            onClick={() =>
                                edit(card.writing, "steps", draftFromDetail(card.detail))
                            }
                        >
                            {reading.fallback}
                        </Button>
                    ) : null}
                </>
            )
        case "detail": {
            const { writing, detail } = card
            const submitted =
                after?.kind === "could-not-read"
                    ? after.sentence
                    : after && "writing" in after
                      ? after.writing.text
                      : undefined
            const answer = submitted?.startsWith(`${writing.text}\n`)
                ? submitted.slice(writing.text.length + 1)
                : undefined
            return (
                <MissingDetail
                    detail={detail}
                    text={writing.text}
                    answer={actions ? card.answer : answer}
                    onInput={actions && ((answer) => actions.revise({ ...card, answer }))}
                    onEdit={actions && (() => edit(writing, "words"))}
                    onHand={actions && (() => edit(writing, "steps", draftFromDetail(detail)))}
                    onAnswer={
                        actions &&
                        ((value) =>
                            actions.append({
                                kind: "reading",
                                detail,
                                writing: { ...writing, text: `${writing.text}\n${value}` }
                            }))
                    }
                />
            )
        }
        case "compare":
            return (
                <Readings
                    rules={card.rules}
                    picked={after?.kind === "read-back" ? after.rule : undefined}
                    onPick={
                        actions &&
                        ((rule) =>
                            actions.append({ kind: "read-back", rule, writing: card.writing }))
                    }
                />
            )
        case "could-not-read":
            return (
                <>
                    <CardHeading>
                        {card.reason === "stuck" ? reading.stuck : reading.unreadable}
                    </CardHeading>
                    {card.reason !== "stuck" ? <p>{failedMessage(card)}</p> : null}
                    <div aria-live="polite" className="dinner-hint">
                        <Lightbulb size={18} aria-hidden="true" />
                        <p>{card.help?.kind === "hint" ? card.help.hint : reading.stuckFallback}</p>
                    </div>
                    {!actions || card.help?.kind === "hint" ? (
                        <HintSentence sentence={card.sentence} help={card.help} />
                    ) : null}
                    {actions ? (
                        <SentenceForm
                            text={card.writing.text}
                            label={reading.edit}
                            submit={reading.retry}
                            handLabel={reading.fallback}
                            prioritizeHand={card.reason !== "stuck"}
                            onText={(text) =>
                                actions.revise({ ...card, writing: { ...card.writing, text } })
                            }
                            onRead={(text) => read(card.writing, text)}
                            onHand={() => edit(card.writing, "steps", card.draft)}
                        />
                    ) : null}
                </>
            )
        case "read-back":
            return (
                <ReadBack
                    rule={card.rule}
                    byHand={card.writing.way === "steps"}
                    sentence={card.writing.text}
                    onConfirm={actions && (() => actions.confirm(card))}
                    onEdit={actions && (() => actions.change(card))}
                />
            )
        case "objection":
            return (
                <VotingObjection
                    card={card}
                    onJudge={
                        actions &&
                        ((answer) => actions.append({ kind: "verdict", answer, vote: card.vote }))
                    }
                />
            )
        case "verdict":
            return (
                <ObjectionVerdict
                    vote={card.vote}
                    answer={card.answer}
                    onChange={actions && (() => actions.change())}
                    onKeep={actions?.reveal}
                />
            )
        case "earlier-groups":
            return (
                <EarlierGroups
                    rule={card.rule}
                    votes={card.votes}
                    onTest={actions && (() => actions.test(card.rule))}
                />
            )
        case "no-new-group":
            return (
                <>
                    <CardHeading mood={card.result === "held" ? "impressed" : "thinking"} speaks>
                        {change[card.result]}
                    </CardHeading>
                    {actions ? (
                        <Button className="justify-self-start" onClick={actions.reveal}>
                            {change.history}
                        </Button>
                    ) : null}
                </>
            )
        case "history":
            return (
                <HistoryReveal {...card} onContinue={actions && (() => actions.baseball(card))} />
            )
        case "baseball":
            return (
                <Baseball
                    {...card}
                    hasGroup={hasGroup}
                    onAnswer={
                        actions &&
                        ((answer) => {
                            actions.append({ kind: "baseball-answer", answer })
                            actions.complete()
                        })
                    }
                />
            )
        case "baseball-answer":
            return <BaseballAnswer active={!!actions} answer={card.answer} />
    }
}
