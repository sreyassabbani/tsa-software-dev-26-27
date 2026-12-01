import type { CardProps } from "./card-content"
import { NoteIntro, WordsForm } from "./compose"
import { HandForm } from "./hand-form"
import { Choices, Opening } from "./parts"
import { change, compare, hand, note, reading } from "./script"
import type { NoteCard } from "./trail"
import { UnreadableCard } from "./unreadable-card"
import { addPair, maxPairs, openingWords, type Writing } from "./writing"

const handOpening = (opening: Extract<NoteCard, { kind: "hand" }>["opening"]) => {
    switch (opening) {
        case "first":
            return hand.firstTitle
        case "another":
            return hand.anotherOpening
        case "next":
            return compare.next
        case "more":
            return hand.moreTitle
        case "mismatch":
            return hand.mismatchTitle
    }
}

type Editor = Extract<
    NoteCard,
    { kind: "note" | "words" | "hand" | "reading" | "unreadable" | "change" }
>

export function AuthoringCard({ card, actions }: Pick<CardProps, "actions"> & { card: Editor }) {
    const revise = (next: NoteCard) => actions?.revise(next)
    const words = (writing: Writing) =>
        actions?.append({ kind: "words", writing: { ...writing, way: "words" }, opening: "switch" })
    const byHand = (writing: Writing) =>
        actions?.append({ kind: "hand", writing: { ...writing, way: "hand" }, opening: "first" })
    const handChoices = (writing: Writing) =>
        actions && [
            { label: hand.submit, onClick: () => actions.check(writing) },
            writing.pairs.length < maxPairs && {
                label: hand.another,
                quiet: true,
                onClick: () =>
                    actions.append({ kind: "hand", writing: addPair(writing), opening: "another" })
            },
            { label: hand.words, quiet: true, onClick: () => words(writing) }
        ]
    const wordChoices = (writing: Writing) =>
        actions
            ? [
                  { label: note.submit, onClick: () => actions.read(writing) },
                  { label: note.byHand, quiet: true, onClick: () => byHand(writing) }
              ]
            : []

    switch (card.kind) {
        case "note":
            return (
                <>
                    <NoteIntro />
                    <WordsForm
                        writing={card.writing}
                        label={note.box}
                        onChange={actions && ((writing) => revise({ ...card, writing }))}
                        choices={wordChoices(card.writing)}
                    />
                </>
            )
        case "words":
            return (
                <>
                    <Opening>{card.opening === "edit" ? compare.edited : hand.wordsTitle}</Opening>
                    <WordsForm
                        writing={card.writing}
                        label={note.box}
                        onChange={actions && ((writing) => revise({ ...card, writing }))}
                        choices={wordChoices(card.writing)}
                    />
                </>
            )
        case "hand":
            return (
                <>
                    <Opening>{handOpening(card.opening)}</Opening>
                    {card.opening === "more" || card.opening === "next" ? (
                        <p>
                            {hand.nextWord}{" "}
                            <strong>{openingWords(card.writing.words).split(" ").at(-1)}</strong>
                        </p>
                    ) : null}
                    {card.opening === "mismatch" ? <p>{hand.retryExample}</p> : null}
                    <HandForm
                        writing={card.writing}
                        onChange={actions && ((writing) => revise({ ...card, writing }))}
                        choices={
                            handChoices(card.writing)?.filter((choice) => choice !== false) ?? []
                        }
                    />
                </>
            )
        case "reading":
            return (
                <div aria-live="polite" className="grid gap-3">
                    <Opening mood="thinking" speaks>
                        {reading.working}
                    </Opening>
                    <Choices
                        choices={
                            actions && [{ label: reading.stop, quiet: true, onClick: actions.stop }]
                        }
                    />
                </div>
            )
        case "unreadable":
            return (
                <UnreadableCard
                    card={card}
                    edit={actions && ((writing) => revise({ ...card, writing, help: undefined }))}
                    read={actions && (() => actions.read(card.writing))}
                    byHand={actions && (() => byHand(card.writing))}
                    hint={actions && (() => revise({ ...card, help: { kind: "pending" } }))}
                />
            )
        case "change":
            return (
                <>
                    <Opening>{change.opening}</Opening>
                    <p>{change.body}</p>
                    {card.writing.way === "words" ? (
                        <WordsForm
                            writing={card.writing}
                            label={note.box}
                            onChange={actions && ((writing) => revise({ ...card, writing }))}
                            choices={
                                actions
                                    ? [
                                          {
                                              label: change.submit,
                                              onClick: () => actions.read(card.writing)
                                          },
                                          {
                                              label: note.byHand,
                                              quiet: true,
                                              onClick: () =>
                                                  revise({
                                                      ...card,
                                                      writing: { ...card.writing, way: "hand" }
                                                  })
                                          }
                                      ]
                                    : []
                            }
                        />
                    ) : (
                        <HandForm
                            writing={card.writing}
                            onChange={actions && ((writing) => revise({ ...card, writing }))}
                            choices={
                                actions
                                    ? [
                                          {
                                              label: change.submit,
                                              onClick: () => actions.check(card.writing)
                                          },
                                          {
                                              label: hand.words,
                                              quiet: true,
                                              onClick: () =>
                                                  revise({
                                                      ...card,
                                                      writing: { ...card.writing, way: "words" }
                                                  })
                                          }
                                      ]
                                    : []
                            }
                        />
                    )}
                </>
            )
    }
}
