import { ChevronDown, StickyNote } from "lucide-react"
import { useId } from "react"
import { BlankPageHint } from "@/app/labs/shared/blank-page-hint"
import { Snag } from "@/components/stage/snag"
import { type Choice, Choices } from "./parts"
import { note } from "./script"
import { sentenceLimit, type Writing } from "./writing"

/** The note itself, folded: the first line shows, and a tap opens the rest. */
export function FoldedNote() {
    const first = `${note.text.split(" ").slice(0, 8).join(" ")}…`
    return (
        <details className="note-slip">
            <summary>
                <span className="note-slip-label">
                    <StickyNote size={15} aria-hidden="true" />
                    {note.sample}
                </span>
                <span className="note-slip-first">{first}</span>
                <span className="note-slip-open">
                    {note.open}
                    <ChevronDown size={15} aria-hidden="true" className="dinner-chevron" />
                </span>
            </summary>
            <p>{note.text}</p>
        </details>
    )
}

export function NoteIntro() {
    return (
        <>
            <div className="note-intro">
                <h1 data-card-heading tabIndex={-1} className="editorial-title">
                    {note.title}
                </h1>
                <p className="mt-1 max-w-prose text-ink-soft">{note.subtitle}</p>
            </div>
            <div className="note-opening-evidence">
                <div className="dinner-snag-heading">
                    <Snag mood="thinking" size={48} />
                    <p className="snag-bubble dinner-speech">{note.snag}</p>
                </div>
                <FoldedNote />
            </div>
        </>
    )
}

export function WordsForm({
    writing,
    label,
    onChange,
    choices
}: {
    writing: Writing
    label: string
    onChange?: (writing: Writing) => void
    /** The first one submits the sentence. */
    choices: readonly Choice[]
}) {
    const id = useId()
    const said = [writing.sentence.trim(), ...writing.answers.map(({ text }) => text)]
    if (!onChange) {
        return said[0] ? (
            <blockquote className="note-quote break-words border-rule border-l-2 pl-3">
                {said.map((line, index) => (
                    <q key={`${index}-${line}`}>{line}</q>
                ))}
            </blockquote>
        ) : null
    }
    const [submit, ...rest] = choices
    return (
        <form
            className="note-words grid max-w-xl gap-3"
            onSubmit={(event) => {
                event.preventDefault()
                if (writing.sentence.trim()) submit?.onClick()
            }}
        >
            <label htmlFor={id} className="font-semibold">
                {label}
            </label>
            <textarea
                id={id}
                className="field min-h-24"
                value={writing.sentence}
                maxLength={sentenceLimit}
                onChange={(event) =>
                    onChange({ ...writing, sentence: event.target.value, answers: [] })
                }
            />
            <BlankPageHint
                blank={!writing.sentence.trim()}
                text={note.nudge}
                className="snag-bubble dinner-speech"
            />
            <Choices
                choices={[submit && { ...submit, disabled: !writing.sentence.trim() }, ...rest]}
            />
        </form>
    )
}
