import { History } from "lucide-react"
import { RealWorldCard } from "@/components/stage/real-world-card"
import { RevealCard } from "@/components/stage/reveal-card"
import type { Rule } from "@/labs/secret-messages/rule"
import { fixedDistance } from "./found"
import { type ChoiceList, Choices, Letters, More, Opening } from "./parts"
import { outsideExample } from "./sample"
import { elsewhere, history, type RevealId, reveals } from "./script"
import { splitOpening } from "./sentences"
import { type Writing, yourWords } from "./writing"

export function HistoryCard({
    writing,
    rule,
    family,
    unknownLine,
    choices
}: {
    writing: Writing
    rule: Rule
    family?: RevealId
    unknownLine?: string
    choices?: ChoiceList
}) {
    const yours = yourWords(writing)
    if (!family) {
        return (
            <>
                <Opening>{history.noMatch}</Opening>
                {unknownLine ? <p>{unknownLine}</p> : null}
                <More label={writing.way === "hand" ? history.youHand : history.you}>
                    <blockquote className="break-words">{yours.join(" ")}</blockquote>
                </More>
                <Choices choices={choices} />
            </>
        )
    }
    const reveal: (typeof reveals)[RevealId] & {
        say?: string
        passage?: { text: string; translator?: string }
    } = reveals[family]
    const distance = family === "caesar" ? fixedDistance(rule) : undefined
    const connection = distance === undefined ? reveal.say : history.distance(distance)
    const [first, rest] = connection ? splitOpening(connection) : ["", ""]
    return (
        <>
            <Opening>{family === "caesar" ? history.exact : history.related}</Opening>
            <h3 className="note-method">
                <History size={20} aria-hidden="true" />
                {reveal.name}
            </h3>
            <RevealCard
                yoursLabel={writing.way === "hand" ? history.youHand : history.you}
                yours={
                    writing.way === "words" ? (
                        yours.join("\n")
                    ) : (
                        <ul className="note-quote break-words">
                            {yours.map((line) => (
                                <li key={line}>{line}</li>
                            ))}
                        </ul>
                    )
                }
                inventor={{ label: reveal.who, words: reveal.passage?.text }}
                source={{
                    href: reveal.source.url,
                    label: history.source,
                    translationCredit:
                        reveal.passage?.translator && history.translated(reveal.passage.translator)
                }}
            />
            {first ? <p className="max-w-prose">{first}</p> : null}
            {rest ? (
                <More label={elsewhere.how}>
                    <p>{rest}</p>
                </More>
            ) : null}
            <Choices choices={choices} />
        </>
    )
}

export function ElsewhereCard({
    rule,
    family,
    onRead
}: {
    rule: Rule
    family?: RevealId
    onRead?: () => void
}) {
    const example = outsideExample(rule, family)
    const place = example?.place ?? elsewhere.tls
    return (
        <RealWorldCard
            title={elsewhere.opening}
            source={{ href: place.source.url, label: place.source.label }}
        >
            {(sourceLink) => (
                <>
                    <p className="max-w-prose">{place.body}</p>
                    <More label={history.source}>{sourceLink}</More>
                    {example ? (
                        <div className="grid gap-2">
                            <Letters label={example.place.label} text={example.place.sample} />
                            <Letters label={elsewhere.yours} text={example.sample.scrambled} />
                        </div>
                    ) : null}
                    <Choices
                        choices={[
                            onRead && {
                                label: example?.place.read ?? elsewhere.readOn,
                                onClick: onRead
                            }
                        ]}
                    />
                </>
            )}
        </RealWorldCard>
    )
}
