/** The learner can act on the latest card. Earlier cards are for reading back. */
import { AuthoringCard } from "./authoring-card"
import { FinishCard } from "./finish-card"
import { familyOf, unknownLine } from "./found"
import { Choices, Opening } from "./parts"
import { ReadingResult } from "./reading-result"
import { ElsewhereCard, HistoryCard } from "./reveal-cards"
import { change, history, maya, steps } from "./script"
import { type Results, reachedEra } from "./snag-progress"
import { SnagResult } from "./snag-result"
import { MayaCard, mayaCanRead, StepsCard } from "./steps-card"
import { type NoteTrail, tries } from "./trail"
import type { NoteActions } from "./use-note-trail"

export type CardProps = {
    trail: NoteTrail
    at: number
    results: Results
    refused: Readonly<Record<number, string>>
    actions?: NoteActions
}

export function CardContent(props: CardProps) {
    const { trail, at, results, actions } = props
    const card = trail[at]
    if (!card) return null

    switch (card.kind) {
        case "note":
        case "words":
        case "hand":
        case "reading":
        case "unreadable":
        case "change":
            return <AuthoringCard card={card} actions={actions} />
        case "detail":
        case "compare":
        case "unseen":
            return (
                <ReadingResult trail={trail} card={card} after={trail[at + 1]} actions={actions} />
            )
        case "attack":
        case "retry":
            return <SnagResult {...props} card={card} />
        case "steps":
            return (
                <StepsCard
                    rule={card.rule}
                    writing={card.writing}
                    choices={
                        actions && [
                            {
                                label: steps.maya,
                                onClick: () =>
                                    actions.append({
                                        kind: "maya",
                                        writing: card.writing,
                                        rule: card.rule
                                    })
                            },
                            {
                                label: steps.change,
                                quiet: true,
                                onClick: () => actions.change(card.writing)
                            }
                        ]
                    }
                />
            )
        case "same":
            return (
                <>
                    <Opening mood="thinking" speaks>
                        {change.same}
                    </Opening>
                    <Choices
                        choices={
                            actions && [
                                { label: change.again, onClick: () => actions.change(card.writing) }
                            ]
                        }
                    />
                </>
            )
        case "maya": {
            const readable = mayaCanRead(card.rule)
            const again = tries(trail).length > 0
            return (
                <MayaCard
                    rule={card.rule}
                    choices={
                        actions && [
                            readable &&
                                (again
                                    ? {
                                          label: maya.again,
                                          disabled: !actions.retry,
                                          onClick: () => actions.retry?.(card.rule)
                                      }
                                    : {
                                          label: maya.someoneElse,
                                          onClick: () => actions.attack(card.rule)
                                      }),
                            {
                                label: maya.change,
                                quiet: readable,
                                onClick: () => actions.change(card.writing)
                            }
                        ]
                    }
                />
            )
        }
        case "history": {
            const last = tries(trail)
                .filter(({ at: place }) => place < at)
                .at(-1)
            const judged = last && results[last.at]
            return (
                <HistoryCard
                    writing={card.writing}
                    rule={card.rule}
                    family={familyOf(card.rule)}
                    unknownLine={
                        last && judged
                            ? unknownLine(reachedEra(last.card, judged.outcome), judged.outcome)
                            : undefined
                    }
                    choices={
                        actions && [
                            {
                                label: history.elsewhere,
                                onClick: () =>
                                    actions.append({
                                        kind: "elsewhere",
                                        rule: card.rule
                                    })
                            }
                        ]
                    }
                />
            )
        }
        case "elsewhere":
            return (
                <ElsewhereCard
                    rule={card.rule}
                    family={familyOf(card.rule)}
                    onRead={actions && (() => actions.finish(card.rule))}
                />
            )
        case "finished":
            return <FinishCard rule={card.rule} active={!!actions} />
    }
}
