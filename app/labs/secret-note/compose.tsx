import { ChevronDown, PenLine, StickyNote } from "lucide-react"
import { useId } from "react"
import { BlankPageHint } from "@/app/labs/shared/blank-page-hint"
import { NoteArt } from "./note-art"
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
                    <ChevronDown size={15} aria-hidden="true" />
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
                <p>{note.subtitle}</p>
            </div>
            <div className="note-opening-evidence">
                <NoteArt />
                <FoldedNote />
            </div>
        </>
    )
}

export function WordsForm({
    writing,
    label,
    onChange,
    choices,
    hint = true
}: {
    writing: Writing
    label: string
    onChange?: (writing: Writing) => void
    /** The first one submits the sentence. */
    choices: readonly Choice[]
    hint?: boolean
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
            <label htmlFor={id}>
                <PenLine size={18} aria-hidden="true" />
                {label}
            </label>
            <textarea
                id={id}
                className="field min-h-24"
                placeholder={note.placeholder}
                value={writing.sentence}
                maxLength={sentenceLimit}
                onChange={(event) =>
                    onChange({ ...writing, sentence: event.target.value, answers: [] })
                }
            />
            {hint ? (
                <BlankPageHint
                    blank={!writing.sentence.trim()}
                    text={note.nudge}
                    className="note-nudge"
                />
            ) : null}
            <Choices
                choices={[submit && { ...submit, disabled: !writing.sentence.trim() }, ...rest]}
                submitFirst
            />
        </form>
    )
}
