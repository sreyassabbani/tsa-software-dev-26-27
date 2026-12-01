import { History, PenLine, Search } from "lucide-react"
import { useState } from "react"
import { RealWorldCard } from "@/components/stage/real-world-card"
import { RevealCard } from "@/components/stage/reveal-card"
import { Snag, SnagBubble } from "@/components/stage/snag"
import { Trail, TrailHeading, type TrailProps } from "@/components/stage/trail"
import { Button } from "@/components/ui/button"

type SampleCard =
    | { kind: "idea"; sentence: string }
    | { kind: "found"; example: string }
    | { kind: "history"; sentence: string }

const initial: [SampleCard] = [{ kind: "idea", sentence: "Count the marks." }]
const describe: TrailProps<SampleCard>["describe"] = (card) => {
    switch (card.kind) {
        case "idea":
            return { owner: "you", summary: { Icon: PenLine, value: card.sentence } }
        case "found":
            return { owner: "snag", summary: { Icon: Search, value: card.example } }
        case "history":
            return { owner: "history", summary: { Icon: History, value: "Who thought of it" } }
    }
}
const sampleSource = { href: "https://example.com", label: "Sample source link" }

export function StageKitGallery() {
    const [cards, setCards] = useState<readonly [SampleCard, ...SampleCard[]]>(initial)
    const append = (card: SampleCard) => setCards((previous) => [...previous, card])
    return (
        <>
            <Trail
                cards={cards}
                describe={describe}
                pastLabel={(count) => `Your steps (${count})`}
                renderCard={(card, _index, mode) => {
                    switch (card.kind) {
                        case "idea":
                            return (
                                <>
                                    <TrailHeading>What did you write?</TrailHeading>
                                    <p>{card.sentence}</p>
                                    {mode === "active" ? (
                                        <Button
                                            onClick={() =>
                                                append({
                                                    kind: "found",
                                                    example: "Two marks each."
                                                })
                                            }
                                        >
                                            Where would it get stuck?
                                        </Button>
                                    ) : null}
                                </>
                            )
                        case "found":
                            return (
                                <>
                                    <TrailHeading>Here’s one case.</TrailHeading>
                                    <Snag mood="found" />
                                    <SnagBubble>{card.example}</SnagBubble>
                                    {mode === "active" ? (
                                        <Button
                                            onClick={() =>
                                                append({
                                                    kind: "history",
                                                    sentence: "Count the marks."
                                                })
                                            }
                                        >
                                            Who had this idea?
                                        </Button>
                                    ) : null}
                                </>
                            )
                        case "history":
                            return (
                                <>
                                    <TrailHeading>Someone had a similar idea.</TrailHeading>
                                    <RevealCard
                                        yours={card.sentence}
                                        inventor={{
                                            name: "Sample inventor",
                                            year: 1900,
                                            words: "Add the marks."
                                        }}
                                        source={{
                                            ...sampleSource,
                                            translationCredit: "Sample translation credit"
                                        }}
                                    />
                                </>
                            )
                    }
                }}
            />
            <div className="owner-card stage-trail-card" data-owner="you">
                <RealWorldCard title="Your idea on sample data" source={sampleSource}>
                    <p>3 marks + 2 marks = 5 marks</p>
                </RealWorldCard>
            </div>
        </>
    )
}
