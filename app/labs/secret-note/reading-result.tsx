import type { CardProps } from "./card-content"
import { CompareCard, DetailCard } from "./reading-cards"
import { compare } from "./script"
import { chosen } from "./settle"
import type { NoteCard } from "./trail"
import { UnseenCard } from "./unseen-card"
import { answer } from "./writing"

type Result = Extract<NoteCard, { kind: "detail" | "compare" | "unseen" }>

export function ReadingResult({
    trail,
    card,
    after,
    actions
}: Pick<CardProps, "trail" | "actions"> & { card: Result; after?: NoteCard }) {
    const revise = (next: NoteCard) => actions?.revise(next)
    switch (card.kind) {
        case "detail":
            return (
                <DetailCard
                    writing={card.writing}
                    question={card.detail}
                    answer={card.answer}
                    onAnswer={actions && ((text) => revise({ ...card, answer: text }))}
                    onSubmit={() => actions?.read(answer(card.writing, card.detail, card.answer))}
                    onEdit={
                        actions &&
                        (() =>
                            actions.append({
                                kind: "words",
                                writing: card.writing,
                                opening: "edit"
                            }))
                    }
                />
            )
        case "compare":
            return (
                <CompareCard
                    writing={card.writing}
                    rules={card.rules}
                    picked={after && "rule" in after ? after.rule : undefined}
                    onPick={
                        actions && ((rule) => actions.append(chosen(trail, card.writing, rule)))
                    }
                    choices={
                        actions && [
                            card.writing.way === "words"
                                ? {
                                      label: compare.changeWords,
                                      quiet: true,
                                      onClick: () =>
                                          actions.append({
                                              kind: "words",
                                              writing: card.writing,
                                              opening: "edit"
                                          })
                                  }
                                : {
                                      label: compare.oneMore,
                                      quiet: true,
                                      onClick: () =>
                                          actions.append({
                                              kind: "hand",
                                              writing: {
                                                  ...card.writing,
                                                  words: card.writing.words + 1
                                              },
                                              opening: "next"
                                          })
                                  }
                        ]
                    }
                />
            )
        case "unseen":
            return (
                <UnseenCard
                    rule={card.rule}
                    unseen={card.unseen}
                    onUse={actions && ((rule) => actions.append(chosen(trail, card.writing, rule)))}
                    onLeave={
                        actions && (() => actions.append(chosen(trail, card.writing, card.rule)))
                    }
                />
            )
    }
}
