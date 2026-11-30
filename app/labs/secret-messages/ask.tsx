/** The two ways in: say it in words, or work the first few words by hand. */
import { BlankPageHint } from "@/app/labs/shared/blank-page-hint"
import { Button } from "@/components/ui/button"
import type { Message } from "@/labs/secret-messages"
import {
    addExtraExample,
    editExtraExample,
    type InventDraft,
    openingWords,
    removeExtraExample,
    sentenceLimit,
    writeSentence
} from "./invent-state"

export function Ask({
    draft,
    message,
    reading,
    onChange,
    onRead,
    onCancel,
    onCheck
}: {
    draft: InventDraft
    /** Absent while the learner's own message is still too short. */
    message: Message | undefined
    /** True while the translator is working on the sentence. */
    reading: boolean
    onChange: (draft: InventDraft) => void
    onRead: () => void
    onCancel: () => void
    onCheck: (given: string) => void
}) {
    const switchTo = (way: InventDraft["way"]) => {
        onCancel()
        onChange({ ...draft, way })
    }
    const blank = draft.shown.kind === "asking" && !draft.sentence && !draft.example
    const read = draft.shown.kind === "asking" ? "primary" : "quiet"

    if (draft.way === "words") {
        return (
            <div className="ask">
                <label className="block">
                    <span className="section-label">Tell your friend what to do</span>
                    <textarea
                        rows={4}
                        value={draft.sentence}
                        maxLength={sentenceLimit}
                        readOnly={reading}
                        onChange={(event) => onChange(writeSentence(draft, event.target.value))}
                        placeholder="Say it the way you’d say it to them."
                        className="field mt-1 leading-relaxed"
                    />
                </label>
                {draft.answers.length > 0 ? (
                    <p className="text-ink-soft text-sm">
                        You added: {draft.answers.map(({ text }) => text).join("; ")}
                    </p>
                ) : null}
                <BlankPageHint blank={blank} text="What would you do to one letter?" />
                <Button
                    tone={read}
                    width="full"
                    disabled={reading || !message || !draft.sentence.trim()}
                    onClick={onRead}
                >
                    {reading ? "Reading your words…" : "Read it back"}
                </Button>
                {reading ? (
                    <Button tone="bare" onClick={onCancel}>
                        Stop reading
                    </Button>
                ) : (
                    <Button tone="bare" onClick={() => switchTo("hand")}>
                        Or scramble the first few words yourself
                    </Button>
                )}
            </div>
        )
    }

    const given = message ? openingWords(message, draft.words) : ""
    const extras = draft.extraExamples ?? []
    const canSubmit =
        draft.example.trim().length > 0 ||
        extras.some((ex) => ex.given.trim().length > 0 && ex.becomes.trim().length > 0)
    return (
        <form
            className="ask"
            onSubmit={(event) => {
                event.preventDefault()
                if (given && canSubmit) onCheck(given)
            }}
        >
            <div>
                <p className="section-label">Scramble these words your way</p>
                <p className="paper-tape mt-1 break-words uppercase" data-given>
                    {given}
                </p>
            </div>
            <label className="block">
                <span className="section-label">Your scrambled version</span>
                <textarea
                    rows={2}
                    value={draft.example}
                    maxLength={sentenceLimit}
                    onChange={(event) => onChange({ ...draft, example: event.target.value })}
                    autoCapitalize="characters"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className="field mt-1 font-mono uppercase leading-relaxed"
                />
            </label>
            {extras.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                    {extras.map((extra, index) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: ordered example slots up to 3
                        <div key={index} className="paper-slip flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="section-label">Example {index + 2}</span>
                                <Button
                                    tone="bare"
                                    onClick={() => onChange(removeExtraExample(draft, index))}
                                >
                                    Remove
                                </Button>
                            </div>
                            <label className="block">
                                <span className="text-ink-soft text-xs">Plain words</span>
                                <input
                                    value={extra.given}
                                    maxLength={80}
                                    onChange={(event) =>
                                        onChange(
                                            editExtraExample(draft, index, {
                                                ...extra,
                                                given: event.target.value
                                            })
                                        )
                                    }
                                    placeholder="e.g. intend"
                                    className="field mt-1 block font-mono uppercase"
                                />
                            </label>
                            <label className="block">
                                <span className="text-ink-soft text-xs">Scrambled version</span>
                                <input
                                    value={extra.becomes}
                                    maxLength={80}
                                    onChange={(event) =>
                                        onChange(
                                            editExtraExample(draft, index, {
                                                ...extra,
                                                becomes: event.target.value
                                            })
                                        )
                                    }
                                    placeholder="e.g. JPWISJ"
                                    className="field mt-1 block font-mono uppercase"
                                />
                            </label>
                        </div>
                    ))}
                </div>
            ) : null}
            {extras.length < 3 ? (
                <Button tone="bare" onClick={() => onChange(addExtraExample(draft))}>
                    + Add another example
                </Button>
            ) : null}
            <BlankPageHint blank={blank} text="What would you do to one letter?" />
            <Button type="submit" tone={read} width="full" disabled={!canSubmit}>
                Check my words
            </Button>
            <Button tone="bare" onClick={() => switchTo("words")}>
                Or describe it in words
            </Button>
        </form>
    )
}
