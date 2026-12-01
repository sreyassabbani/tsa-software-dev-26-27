/** Small pieces every card uses: its opening line, its buttons and a sourced tap. */
import { BookOpen, ExternalLink } from "lucide-react"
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
        <SnagBubble className="dinner-speech min-w-0">
            <span data-card-heading tabIndex={-1}>
                {first}
            </span>
        </SnagBubble>
    ) : (
        <TrailHeading className="stage-trail-card-heading break-words">{first}</TrailHeading>
    )
    const opening = mood ? (
        <div className="dinner-snag-heading">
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

export function Choices({ choices }: { choices?: ChoiceList }) {
    const shown = choices?.filter((choice): choice is Choice => !!choice) ?? []
    if (!shown.length) return null
    return (
        <div className="flex flex-wrap gap-2">
            {shown.map(({ label, onClick, quiet, disabled }) => (
                <Button
                    key={label}
                    type="button"
                    tone={quiet ? "bare" : "primary"}
                    disabled={disabled}
                    onClick={onClick}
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
                <BookOpen size={15} aria-hidden="true" />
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
