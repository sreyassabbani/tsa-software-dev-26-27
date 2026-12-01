/** Small pieces every card uses: its opening line, its buttons and a sourced tap. */
import { ChevronDown, ExternalLink } from "lucide-react"
import type { ReactNode } from "react"
import { Snag, SnagBubble, type SnagMood } from "@/components/stage/snag"
import { TrailHeading } from "@/components/stage/trail"
import { Button } from "@/components/ui/button"
import type { Link } from "./script"
import { splitOpening } from "./sentences"

/** The card's first sentence, which answers the button that opened it. */
export function Opening({
    children,
    mood,
    speaks = false,
    title
}: {
    children: string
    /** Snag's face when Snag says it. */
    mood?: SnagMood
    speaks?: boolean
    title?: string
}) {
    // Snag's lines stay whole in the bubble; a long opening keeps one sentence as its heading.
    const [first, rest] = title
        ? [title, children]
        : speaks
          ? [children, ""]
          : splitOpening(children)
    const heading = speaks ? (
        <SnagBubble as={TrailHeading} className="note-speech min-w-0">
            {first}
        </SnagBubble>
    ) : (
        <TrailHeading className="stage-trail-card-heading break-words">{first}</TrailHeading>
    )
    const opening = mood ? (
        <div className="note-snag-heading">
            <Snag mood={mood} size={48} />
            {heading}
        </div>
    ) : (
        heading
    )
    return rest ? (
        <>
            {opening}
            <p>{rest}</p>
        </>
    ) : (
        opening
    )
}

export type Choice = {
    readonly label: string
    readonly onClick: () => void
    readonly quiet?: boolean
    readonly disabled?: boolean
}

/** The learner's next questions. A finished card shows none. */
export type ChoiceList = readonly (Choice | false | undefined)[]

export function Choices({
    choices,
    submitFirst = false
}: {
    choices?: ChoiceList
    submitFirst?: boolean
}) {
    const shown = choices?.filter((choice): choice is Choice => !!choice) ?? []
    if (!shown.length) return null
    return (
        <div className="note-actions">
            {shown.map(({ label, onClick, quiet, disabled }, at) => (
                <Button
                    key={label}
                    type={submitFirst && at === 0 ? "submit" : "button"}
                    tone={quiet ? "bare" : "primary"}
                    disabled={disabled}
                    onClick={submitFirst && at === 0 ? undefined : onClick}
                >
                    {label}
                </Button>
            ))}
        </div>
    )
}

export function Sources({ links }: { links: readonly Link[] }) {
    return (
        <ul className="note-sources">
            {links.map(({ label, url }) => (
                <li key={url}>
                    <a href={url} target="_blank" rel="noreferrer">
                        <ExternalLink size={13} aria-hidden="true" />
                        {label}
                    </a>
                </li>
            ))}
        </ul>
    )
}

/** Anything past the card's one sentence waits behind a tap. */
export function More({ label, children }: { label: string; children: ReactNode }) {
    return (
        <details className="note-more">
            <summary>
                <ChevronDown size={15} aria-hidden="true" />
                {label}
            </summary>
            <div className="note-more-body">{children}</div>
        </details>
    )
}

/** Letters in a strip, the way the note is written: a mono line that wraps. */
export function Letters({ label, text }: { label: string; text: string }) {
    return (
        <figure className="note-letters">
            <figcaption>{label}</figcaption>
            <p className="paper-tape break-words">{text}</p>
        </figure>
    )
}
