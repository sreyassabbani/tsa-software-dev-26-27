/** The two ways in: say it in words, or write out what gets sent for a few messages. */
import { BlankPageHint } from "@/app/labs/shared/blank-page-hint"
import { Button } from "@/components/ui/button"
import {
    askedMessage,
    type InventDraft,
    sentenceLimit,
    writeAnother,
    writeSentence
} from "./invent-state"

type AskProps = {
    draft: InventDraft
    /** True while the translator is working on the sentence. */
    reading: boolean
    onChange: (draft: InventDraft) => void
    onRead: () => void
    onCancel: () => void
    onWrite: () => void
    onRemove: (message: string) => void
}

export function Ask(props: AskProps) {
    return props.draft.way === "words" ? <InWords {...props} /> : <ByHand {...props} />
}

function InWords({ draft, reading, onChange, onRead, onCancel }: AskProps) {
    const primary = draft.shown.kind === "asking" ? "primary" : "quiet"
    return (
        <div className="flex flex-col gap-3">
            <label className="block">
                <span className="section-label">Tell your friend what you’ll send</span>
                <textarea
                    rows={4}
                    value={draft.sentence}
                    maxLength={sentenceLimit}
                    readOnly={reading}
                    onChange={(event) => onChange(writeSentence(draft, event.target.value))}
                    placeholder="Say it the way you’d say it to them."
                    className="field mt-1 block"
                />
            </label>
            {draft.answers.length > 0 ? (
                <p className="text-ink-soft text-[length:var(--text-mono-data)]">
                    You added: {draft.answers.map(({ text }) => text).join("; ")}
                </p>
            ) : null}
            <BlankPageHint
                blank={draft.shown.kind === "asking" && !draft.sentence}
                text="What would you send for 1011?"
                className="text-ink-soft text-[length:var(--text-mono-data)]"
            />
            <Button
                tone={primary}
                width="full"
                disabled={reading || !draft.sentence.trim()}
                onClick={onRead}
            >
                {reading ? "Reading your words…" : "Read it back"}
            </Button>
            {reading ? (
                <Button tone="bare" onClick={onCancel}>
                    Stop reading
                </Button>
            ) : (
                <Button tone="bare" onClick={() => onChange(writeAnother(draft))}>
                    Or write what you’d send for a few messages
                </Button>
            )}
        </div>
    )
}

function ByHand({ draft, onChange, onWrite, onRemove }: AskProps) {
    const message = askedMessage(draft)
    return (
        <div className="flex flex-col gap-3">
            {draft.examples.length > 0 ? (
                <ul aria-label="What you wrote" className="border-rule border-t">
                    {draft.examples.map((example) => (
                        <li
                            key={example.message}
                            className="flex items-center justify-between gap-3 border-rule border-b"
                        >
                            <p className="min-w-0 py-2 text-[length:var(--text-mono-data)]">
                                For <span className="font-mono">{example.message}</span> you send{" "}
                                <span className="break-all font-mono">{example.sent}</span>
                            </p>
                            <Button
                                tone="bare"
                                aria-label={`Remove ${example.message}`}
                                onClick={() => onRemove(example.message)}
                            >
                                Remove
                            </Button>
                        </li>
                    ))}
                </ul>
            ) : null}
            {draft.shown.kind === "asking" && message ? (
                <form
                    className="flex flex-col gap-3"
                    onSubmit={(event) => {
                        event.preventDefault()
                        onWrite()
                    }}
                >
                    <label className="block">
                        <span className="section-label">
                            Write what you’d send for the message {message}
                        </span>
                        <input
                            value={draft.entry}
                            onChange={(event) => onChange({ ...draft, entry: event.target.value })}
                            inputMode="numeric"
                            maxLength={40}
                            autoComplete="off"
                            enterKeyHint="done"
                            placeholder="Only 1s and 0s"
                            className="field mt-1 block font-mono"
                        />
                    </label>
                    <BlankPageHint
                        blank={draft.examples.length === 0 && !draft.entry}
                        text="What would you send for 1011?"
                        className="text-ink-soft text-[length:var(--text-mono-data)]"
                    />
                    <Button type="submit" width="full" disabled={!draft.entry.trim()}>
                        Check it
                    </Button>
                </form>
            ) : null}
            <Button tone="bare" onClick={() => onChange({ ...draft, way: "words" })}>
                Or describe it in words
            </Button>
        </div>
    )
}
