/** Where the learner says how they'd scramble the note: in words, or by hand. */
import { ChevronDown, StickyNote } from "lucide-react"
import { useId } from "react"
import { BlankPageHint } from "@/app/labs/shared/blank-page-hint"
import { Snag } from "@/components/stage/snag"
import { type Choice, Choices } from "./parts"
import { hand, note } from "./script"
import {
    editPair,
    hasWords,
    openingWords,
    removePair,
    sentenceLimit,
    type Writing
} from "./writing"

/** The note itself, folded: the first line shows, and a tap opens the rest. */
export function FoldedNote() {
    const first = `${note.text.split(" ").slice(0, 9).join(" ")}…`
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
            <div>
                <h1 data-card-heading tabIndex={-1} className="editorial-title">
                    {note.title}
                </h1>
                <p className="mt-1 max-w-prose text-ink-soft">{note.subtitle}</p>
            </div>
            <div className="dinner-snag-heading">
                <Snag mood="thinking" size={48} />
                <p className="snag-bubble dinner-speech">{note.snag}</p>
            </div>
            <FoldedNote />
            <p className="max-w-prose font-semibold">{note.prompt}</p>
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
            <blockquote className="note-quote">
                {said.map((line) => (
                    <q key={line}>{line}</q>
                ))}
            </blockquote>
        ) : null
    }
    const [submit, ...rest] = choices
    return (
        <form
            className="grid max-w-xl gap-3"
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

function Field({
    label,
    value,
    onChange,
    limit = sentenceLimit
}: {
    label: string
    value: string
    onChange?: (value: string) => void
    limit?: number
}) {
    const id = useId()
    return (
        <div className="grid gap-1">
            <label htmlFor={id} className="text-ink-soft text-sm">
                {label}
            </label>
            <input
                id={id}
                className="field font-mono uppercase"
                value={value}
                readOnly={!onChange}
                maxLength={limit}
                autoCapitalize="characters"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                onChange={(event) => onChange?.(event.target.value)}
            />
        </div>
    )
}

export function HandForm({
    writing,
    onChange,
    choices
}: {
    writing: Writing
    onChange?: (writing: Writing) => void
    /** The first one checks the examples. */
    choices: readonly Choice[]
}) {
    const given = openingWords(writing.words)
    const [submit, ...rest] = choices
    return (
        <form
            className="grid max-w-xl gap-4"
            onSubmit={(event) => {
                event.preventDefault()
                if (hasWords(writing)) submit?.onClick()
            }}
        >
            <div className="grid gap-1">
                <p className="text-ink-soft text-sm">{hand.given}</p>
                <p className="paper-tape break-words uppercase" data-given>
                    {given}
                </p>
            </div>
            <Field
                label={hand.becomes}
                value={writing.example}
                onChange={onChange && ((example) => onChange({ ...writing, example }))}
            />
            {writing.pairs.map((pair, at) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: a pair is its place in the list
                <fieldset key={at} className="paper-slip grid gap-2">
                    <Field
                        label={hand.pairGiven}
                        value={pair.given}
                        limit={80}
                        onChange={
                            onChange &&
                            ((given) => onChange(editPair(writing, at, { ...pair, given })))
                        }
                    />
                    <Field
                        label={hand.pairBecomes}
                        value={pair.becomes}
                        limit={80}
                        onChange={
                            onChange &&
                            ((becomes) => onChange(editPair(writing, at, { ...pair, becomes })))
                        }
                    />
                    {onChange ? (
                        <Choices
                            choices={[
                                {
                                    label: hand.removePair,
                                    quiet: true,
                                    onClick: () => onChange(removePair(writing, at))
                                }
                            ]}
                        />
                    ) : null}
                </fieldset>
            ))}
            {onChange ? (
                <>
                    <BlankPageHint
                        blank={!hasWords(writing)}
                        text={note.nudge}
                        className="snag-bubble dinner-speech"
                    />
                    <Choices
                        choices={[submit && { ...submit, disabled: !hasWords(writing) }, ...rest]}
                    />
                </>
            ) : null}
        </form>
    )
}
