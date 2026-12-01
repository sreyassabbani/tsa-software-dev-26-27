import { useId } from "react"
import { BlankPageHint } from "@/app/labs/shared/blank-page-hint"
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
                        className="note-nudge"
                    />
                    <Choices
                        choices={[submit && { ...submit, disabled: !hasWords(writing) }, ...rest]}
                        submitFirst
                    />
                </>
            ) : null}
        </form>
    )
}
