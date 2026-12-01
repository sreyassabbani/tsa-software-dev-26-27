import { History } from "lucide-react"
import { RealWorldCard } from "@/components/stage/real-world-card"
import { RuleReveal } from "@/components/stage/rule-evidence"
import type { Rule } from "@/labs/secret-messages/rule"
import { type ChoiceList, Choices, Letters, More, Opening, Sources } from "./parts"
import { outsideExample } from "./sample"
import { elsewhere, history, type RevealId, reveals } from "./script"
import { splitOpening } from "./sentences"
import { type Writing, yourWords } from "./writing"

export function HistoryCard({
    writing,
    family,
    unknownLine,
    choices
}: {
    writing: Writing
    family?: RevealId
    unknownLine: string
    choices?: ChoiceList
}) {
    const yours = yourWords(writing)
    if (!family) {
        return (
            <>
                <Opening>{history.noMatch}</Opening>
                <p>{unknownLine}</p>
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
    const [first, rest] = reveal.say ? splitOpening(reveal.say) : ["", ""]
    return (
        <>
            <Opening>{family === "caesar" ? history.exact : history.related}</Opening>
            {first ? <p>{first}</p> : null}
            {rest ? (
                <More label={elsewhere.how}>
                    <p>{rest}</p>
                </More>
            ) : null}
            <h3 className="note-method">
                <History size={20} aria-hidden="true" />
                {reveal.name}
            </h3>
            <RuleReveal
                yours={
                    <div className="note-reveal-side rounded-tile bg-you-soft p-2 sm:p-3">
                        <p className="section-label">
                            {writing.way === "hand" ? history.youHand : history.you}
                        </p>
                        <ul className="note-quote break-words">
                            {yours.map((line, index) => (
                                <li key={`${index}-${line}`}>
                                    {writing.way === "hand" ? line : <q>{line}</q>}
                                </li>
                            ))}
                        </ul>
                    </div>
                }
                theirs={
                    <div className="note-reveal-side rounded-tile bg-gold-soft p-2 sm:p-3">
                        <p className="section-label">{reveal.who}</p>
                        {reveal.passage ? (
                            <blockquote className="note-quote">
                                <q>{reveal.passage.text}</q>
                                {reveal.passage.translator ? (
                                    <span className="text-ink-soft text-sm">
                                        {history.translated(reveal.passage.translator)}
                                    </span>
                                ) : null}
                            </blockquote>
                        ) : null}
                        <Sources links={[reveal.source]} />
                    </div>
                }
            />
            <Choices choices={choices} />
        </>
    )
}

export function ElsewhereCard({
    rule,
    family,
    read,
    onRead,
    onRestart
}: {
    rule: Rule
    family?: RevealId
    read: boolean
    onRead?: () => void
    onRestart?: () => void
}) {
    const example = outsideExample(rule, family)
    const restart = onRestart && { label: elsewhere.restart, onClick: onRestart }
    if (!example) {
        return (
            <RealWorldCard
                title={elsewhere.tls.body}
                source={{ href: elsewhere.tls.source.url, label: elsewhere.tls.source.label }}
            >
                {(sourceLink) => (
                    <>
                        <p>{elsewhere.tls.more}</p>
                        <More label={history.source}>{sourceLink}</More>
                        <Choices choices={[restart]} />
                    </>
                )}
            </RealWorldCard>
        )
    }
    const { place, sample } = example
    return (
        <RealWorldCard
            title={elsewhere.opening}
            source={{ href: place.source.url, label: place.source.label }}
        >
            {(sourceLink) => (
                <>
                    <p>{place.body}</p>
                    <More label={elsewhere.how}>
                        <p>{place.more}</p>
                        {sourceLink}
                    </More>
                    <div className="grid gap-2">
                        <Letters label={place.label} text={place.sample} />
                        <Letters label={elsewhere.yours} text={sample.scrambled} />
                        {place === elsewhere.geocache ? (
                            <Letters
                                label={elsewhere.geocache.theirs}
                                text={elsewhere.geocache.scrambled}
                            />
                        ) : null}
                    </div>
                    {read ? (
                        <output
                            className="font-semibold"
                            tabIndex={-1}
                            ref={(node) => {
                                if (onRead) node?.focus({ preventScroll: true })
                            }}
                        >
                            {elsewhere.readBack(sample.back)}
                        </output>
                    ) : null}
                    <Choices
                        choices={[
                            !read && onRead && { label: place.read, onClick: onRead },
                            read && restart
                        ]}
                    />
                </>
            )}
        </RealWorldCard>
    )
}
