/** Card 6: who else had the learner's idea. Card 7: somewhere else it works. */
import { History } from "lucide-react"
import type { Rule } from "@/labs/secret-messages/rule"
import { type ChoiceList, Choices, Letters, More, Opening, Sources } from "./parts"
import { runSample } from "./sample"
import { elsewhere, history, type RevealId, reveals } from "./script"
import { type Writing, yourWords } from "./writing"

/** The first sentence shows; the rest waits behind a tap. */
function splitSay(say: string): readonly [string, string] {
    const end = say.search(/\.\s/)
    return end === -1 ? [say, ""] : [say.slice(0, end + 1), say.slice(end + 2)]
}

export function HistoryCard({
    writing,
    family,
    unknownLine,
    choices
}: {
    writing: Writing
    family?: RevealId
    /** For an idea with no match: one sentence about what happened to the note. */
    unknownLine: string
    choices?: ChoiceList
}) {
    const yours = yourWords(writing)
    if (!family) {
        return (
            <>
                <Opening>{history.none(yours[0] ?? "")}</Opening>
                <p>{unknownLine}</p>
                <Choices choices={choices} />
            </>
        )
    }
    const reveal: (typeof reveals)[RevealId] & {
        say?: string
        passage?: { text: string; translator?: string }
        table?: { heading: string; rows: readonly string[] }
    } = reveals[family]
    const [first, rest] = reveal.say ? splitSay(reveal.say) : ["", ""]
    return (
        <>
            <Opening>{history.exact}</Opening>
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
            <div className="note-compare">
                <section>
                    <h4 className="section-label">
                        {writing.way === "hand" ? history.youHand : history.you}
                    </h4>
                    <ul className="note-quote">
                        {yours.map((line) => (
                            <li key={line}>{writing.way === "hand" ? line : <q>{line}</q>}</li>
                        ))}
                    </ul>
                </section>
                <section>
                    <h4 className="section-label">{reveal.who}</h4>
                    {reveal.passage ? (
                        <blockquote className="note-quote">
                            <q>{reveal.passage.text}</q>
                            {reveal.passage.translator ? (
                                <span className="text-ink-soft text-sm">
                                    {" "}
                                    · {history.translated(reveal.passage.translator)}
                                </span>
                            ) : null}
                        </blockquote>
                    ) : null}
                    {reveal.table ? (
                        <figure className="note-letters">
                            <figcaption>“{reveal.table.heading}”</figcaption>
                            {reveal.table.rows.map((row) => (
                                <p key={row} className="font-mono">
                                    {row}
                                </p>
                            ))}
                        </figure>
                    ) : null}
                    <Sources links={[reveal.source]} />
                </section>
            </div>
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
    const place =
        family === "caesar"
            ? elsewhere.geocache
            : family === "substitution"
              ? elsewhere.goldBug
              : undefined
    const sample = place && runSample(rule, place.sample)
    const restart = onRestart && [{ label: elsewhere.restart, onClick: onRestart }]
    if (!place || sample?.kind !== "round-trip") {
        return (
            <>
                <Opening>{elsewhere.none}</Opening>
                <p>{elsewhere.tls.body}</p>
                <More label={elsewhere.how}>
                    <p>{elsewhere.tls.more}</p>
                    <Sources links={[elsewhere.tls.source]} />
                </More>
                <Choices choices={restart} />
            </>
        )
    }
    return (
        <>
            <Opening>{elsewhere.opening}</Opening>
            <p>{place.body}</p>
            <More label={elsewhere.how}>
                <p>{place.more}</p>
                <Sources links={[place.source]} />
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
                <p className="font-semibold" aria-live="polite">
                    {elsewhere.readBack(sample.back)}
                </p>
            ) : null}
            <Choices
                choices={[
                    !read && onRead && { label: place.read, onClick: onRead },
                    ...(read ? (restart ?? []) : [])
                ]}
            />
        </>
    )
}
