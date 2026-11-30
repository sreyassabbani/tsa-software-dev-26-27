/** One card of the trail. Only the newest card gets `actions`; the rest are read-only. */
import { useNavigate } from "@tanstack/react-router"
import { arsenal } from "@/labs/secret-messages"
import { HandForm, NoteIntro, WordsForm } from "./compose"
import { familyOf, unknownLine } from "./found"
import { Choices, Opening } from "./parts"
import { CompareCard, DetailCard, UnseenCard, unreadableLine } from "./reading-cards"
import { earlierFrom, replayEnding, replayRows } from "./replay"
import { ElsewhereCard, HistoryCard } from "./reveal-cards"
import {
    attack,
    change,
    compare,
    hand,
    history,
    maya,
    note,
    reading,
    steps,
    unreadable
} from "./script"
import { chosen } from "./settle"
import { MayaCard, mayaCanRead, StepsCard } from "./steps-card"
import { type NoteCard, type NoteTrail, tries } from "./trail"
import { AttackCard, RetryCard } from "./try-card"
import type { NoteActions, Results } from "./use-note-trail"
import { addPair, answer, openingWords, type Writing } from "./writing"

const handOpening = (writing: Writing, opening: Extract<NoteCard, { kind: "hand" }>["opening"]) => {
    switch (opening) {
        case "first":
            return hand.first
        case "another":
            return hand.anotherOpening
        case "next":
            return compare.next
        case "more":
            return hand.needsMore(openingWords(writing.words - 1))
        case "mismatch":
            return hand.mismatch(openingWords(writing.words))
    }
}

const knownAt = (era: number) => arsenal.knownAt(era).map(({ id }) => id)

/** What Snag found on every try before this place on the trail, once all are judged. */
function earlier(trail: NoteTrail, results: Results, before: number) {
    const done = tries(trail).filter(({ at }) => at < before)
    const found = done.flatMap(({ at, card }) => {
        const judged = results[at]
        return judged ? [earlierFrom(card.era, judged.outcome)] : []
    })
    return found.length === done.length ? found : undefined
}

export function CardContent({
    trail,
    at,
    results,
    refused,
    actions
}: {
    trail: NoteTrail
    at: number
    results: Results
    /** Why the engine wouldn't run this try, if it wouldn't. */
    refused?: string
    actions?: NoteActions
}) {
    const navigate = useNavigate()
    const card = trail[at] as NoteCard
    const after = trail[at + 1]
    const revise = (next: NoteCard) => actions?.revise(next)
    const words = (writing: Writing) =>
        actions?.append({ kind: "words", writing: { ...writing, way: "words" }, opening: "switch" })
    const byHand = (writing: Writing) =>
        actions?.append({ kind: "hand", writing: { ...writing, way: "hand" }, opening: "first" })
    const handChoices = (writing: Writing) =>
        actions && [
            { label: hand.submit, onClick: () => actions.check(writing) },
            {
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
                    <Opening>{card.opening === "edit" ? compare.edited : hand.toWords}</Opening>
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
                    <Opening>{handOpening(card.writing, card.opening)}</Opening>
                    <HandForm
                        writing={card.writing}
                        onChange={actions && ((writing) => revise({ ...card, writing }))}
                        choices={handChoices(card.writing) ?? []}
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
        case "detail":
            return (
                <DetailCard
                    writing={card.writing}
                    question={card.detail}
                    answer={card.answer}
                    onAnswer={actions && ((text) => revise({ ...card, answer: text }))}
                    onSubmit={() => actions?.read(answer(card.writing, card.detail, card.answer))}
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
        case "unreadable":
            return (
                <>
                    <Opening>{unreadableLine(card.reason, card.writing.sentence.trim())}</Opening>
                    <WordsForm
                        writing={card.writing}
                        label={unreadable.box}
                        onChange={actions && ((writing) => revise({ ...card, writing }))}
                        choices={
                            actions
                                ? [
                                      {
                                          label: unreadable.retry,
                                          onClick: () => actions.read(card.writing)
                                      },
                                      {
                                          label: unreadable.byHand,
                                          quiet: true,
                                          onClick: () => byHand(card.writing)
                                      }
                                  ]
                                : []
                        }
                    />
                </>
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
        case "attack":
        case "retry": {
            if (refused) {
                return (
                    <>
                        <Opening>{refused}</Opening>
                        <Choices
                            choices={
                                actions && [
                                    { label: attack.change, onClick: () => actions.change() }
                                ]
                            }
                        />
                    </>
                )
            }
            const judged = results[at]
            const outcome = judged?.outcome
            const next = outcome?.kind === "survived" ? outcome.nextThreat?.year : undefined
            const choices = actions && [
                next !== undefined && {
                    label: attack.next(next),
                    onClick: () => actions.attack(card.rule, next)
                },
                outcome?.kind === "broken" && {
                    label: attack.change,
                    onClick: () => actions.change()
                },
                {
                    label: attack.who,
                    quiet: next !== undefined || outcome?.kind === "broken",
                    onClick: actions.history
                }
            ]
            if (card.kind === "attack") {
                const first = tries(trail)[0]?.at === at
                return (
                    <AttackCard
                        rule={card.rule}
                        era={card.era}
                        first={first}
                        judged={judged}
                        choices={choices}
                    />
                )
            }
            const before = earlier(trail, results, at)
            return (
                <RetryCard
                    rule={card.rule}
                    judged={judged}
                    rows={before && judged && replayRows(before, judged.broke ?? [], knownAt)}
                    ending={before && judged && replayEnding(before, judged.outcome)}
                    choices={choices}
                />
            )
        }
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
                    onRead={actions && (() => revise({ ...card, read: true }))}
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
