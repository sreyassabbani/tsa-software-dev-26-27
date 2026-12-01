import { History, Lightbulb, PenLine, ScanLine, Search, Spade } from "lucide-react"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Trail, type TrailOwner, type TrailSummary } from "@/components/stage/trail"
import { draftFor } from "./draft"
import { CardFlip, QrReveal } from "./ending"
import { HandEditor } from "./hand-editor"
import { hand, history, life, opening, reading, rerun, run, snag, trail, writing } from "./script"
import { Searching } from "./searching"
import { type Card, earlierAuthors, earlierCases } from "./trail"
import { Rerun, SnagBreak, TryStrip } from "./trial"
import { useQrTrail } from "./use-qr-trail"
import { Choices, Words } from "./words"

function describe(card: Card): { owner: TrailOwner; summary: TrailSummary } {
    switch (card.kind) {
        case "opening":
            return { owner: "you", summary: { Icon: ScanLine, value: opening.title } }
        case "words":
            return { owner: "you", summary: { Icon: PenLine, value: writing.title } }
        case "hand":
            return { owner: "you", summary: { Icon: PenLine, value: hand.title } }
        case "stuck":
            return { owner: "snag", summary: { Icon: Lightbulb, value: reading.stuck } }
        case "choices":
            return {
                owner: "snag",
                summary: { Icon: Lightbulb, value: reading.ambiguous(card.rules.length) }
            }
        case "run":
            return {
                owner: "you",
                summary: { Icon: ScanLine, value: run.sent, result: run.damage(card.spots.length) }
            }
        case "rerun":
            return { owner: "you", summary: { Icon: ScanLine, value: rerun.title } }
        case "search":
            return { owner: "snag", summary: { Icon: Search, value: snag.searching } }
        case "snag":
            return {
                owner: "snag",
                summary: {
                    Icon: Search,
                    value: card.result.kind === "held" ? snag.heldTitle : snag.title
                }
            }
        case "history":
            return { owner: "history", summary: { Icon: History, value: history.title } }
        case "life":
            return { owner: "you", summary: { Icon: Spade, value: life.title } }
    }
}

function Content({
    card,
    index,
    cards,
    actions
}: {
    card: Card
    index: number
    cards: readonly Card[]
    actions?: ReturnType<typeof useQrTrail>
}) {
    switch (card.kind) {
        case "opening":
        case "words":
            return <Words card={{ ...card, kind: card.kind }} actions={actions?.wordActions} />
        case "stuck":
            return <Words card={card} actions={actions?.wordActions} />
        case "choices":
            return <Choices card={card} actions={actions?.wordActions} />
        case "hand":
            return (
                <HandEditor
                    draft={card.draft ?? draftFor(card.rule)}
                    onEdit={actions?.editHand}
                    onSubmit={actions?.handAccept}
                    onWords={actions?.wordActions.words}
                />
            )
        case "run":
            return (
                <TryStrip
                    card={card}
                    onToggle={actions?.scratch}
                    onKeep={actions?.keep}
                    onNext={
                        actions
                            ? () =>
                                  actions.runCount > 1
                                      ? actions.rerun(card.author)
                                      : actions.search(card.author)
                            : undefined
                    }
                    onChange={
                        actions?.runCount === 1 ? () => actions.change(card.author) : undefined
                    }
                />
            )
        case "rerun": {
            const before = cards.slice(0, index)
            const previous = earlierAuthors(before).at(-2)
            const lastRun = before.findLastIndex(({ kind }) => kind === "run")
            return previous ? (
                <Rerun
                    before={previous}
                    after={card.author}
                    cases={earlierCases(before.slice(0, lastRun))}
                    onNext={actions ? () => actions.search(card.author) : undefined}
                />
            ) : null
        }
        case "search":
            return (
                <Searching
                    rule={card.author.rule}
                    onFound={actions ? (result) => actions.found(card.author, result) : undefined}
                />
            )
        case "snag": {
            const canReveal =
                card.result.kind === "held" ||
                card.result.example.spots.length === 2 ||
                earlierAuthors(cards.slice(0, index)).length > 1
            return (
                <SnagBreak
                    card={card}
                    onChange={actions ? () => actions.change(card.author) : undefined}
                    onReveal={actions && canReveal ? () => actions.reveal(card.author) : undefined}
                />
            )
        }
        case "history":
            return (
                <QrReveal
                    author={card.author}
                    onNext={actions ? () => actions.life(card.author) : undefined}
                />
            )
        case "life":
            return (
                <CardFlip
                    author={card.author}
                    onDone={actions ? () => actions.finish(card.author) : undefined}
                />
            )
    }
}

export function TornQrLab() {
    const actions = useQrTrail()
    return (
        <Screen className="qr-lab" top={<LabTopBar title={opening.title} />}>
            <Trail
                cards={actions.cards}
                describe={describe}
                pastLabel={trail}
                ready={actions.ready}
                renderCard={(card, index, mode) => (
                    <Content
                        card={card}
                        index={index}
                        cards={actions.cards}
                        actions={mode === "active" && actions.ready ? actions : undefined}
                    />
                )}
            />
        </Screen>
    )
}
