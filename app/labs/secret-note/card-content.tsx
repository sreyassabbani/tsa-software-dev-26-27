/** The learner can act on the latest card. Earlier cards are for reading back. */
import { useNavigate } from "@tanstack/react-router"
import { AuthoringCard } from "./authoring-card"
import { familyOf, unknownLine } from "./found"
import { Choices, Opening } from "./parts"
import { ReadingResult } from "./reading-result"
import { ElsewhereCard, HistoryCard } from "./reveal-cards"
import { change, history, maya, steps } from "./script"
import { SnagResult } from "./snag-result"
import { MayaCard, mayaCanRead, StepsCard } from "./steps-card"
import { type NoteTrail, tries } from "./trail"
import type { NoteActions, Results } from "./use-note-trail"

export type CardProps = {
    trail: NoteTrail
    at: number
    results: Results
    refused: Readonly<Record<number, string>>
    actions?: NoteActions
}

export function CardContent(props: CardProps) {
    const navigate = useNavigate()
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
                                    ? { label: maya.again, onClick: () => actions.retry(card.rule) }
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
                    family={familyOf(card.rule)}
                    unknownLine={unknownLine(
                        judged && last && { era: last.card.era, outcome: judged.outcome }
                    )}
                    choices={
                        actions && [
                            {
                                label: history.elsewhere,
                                onClick: () =>
                                    actions.append({
                                        kind: "elsewhere",
                                        rule: card.rule,
                                        read: false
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
                    read={card.read}
                    onRead={actions && (() => actions.revise({ ...card, read: true }))}
                    onRestart={
                        actions &&
                        (() => {
                            actions.finish()
                            void navigate({ to: "/" })
                        })
                    }
                />
            )
    }
}
