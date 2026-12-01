import { hintSpans } from "@/app/translator/hint"
import { SnagBubble } from "@/components/stage/snag"
import { WordsForm } from "./compose"
import { More, Opening } from "./parts"
import { unreadable } from "./script"
import type { NoteCard, Unreadable } from "./trail"
import type { Writing } from "./writing"

function unreadableLine(reason: Unreadable): string {
    switch (reason.kind) {
        case "named-method":
            return unreadable.namedMethod
        case "not-a-cipher":
            return unreadable.notACipher[reason.what] ?? unreadable.unsupported
        case "unsupported":
            return unreadable.unsupported
        case "offline":
            return unreadable.offline
        case "unavailable":
            return unreadable.unavailable
    }
}

type Card = Extract<NoteCard, { kind: "unreadable" }>

export function UnreadableCard({
    card,
    edit,
    read,
    byHand,
    hint
}: {
    card: Card
    edit?: (writing: Writing) => void
    read?: () => void
    byHand?: () => void
    hint?: () => void
}) {
    const { help, reason, writing } = card
    const sentence = writing.sentence.trim()
    const spans = help && help.kind !== "pending" ? hintSpans(help, sentence) : []
    const question =
        help?.kind === "hint" && help.hint.trim().split(/\s+/).length <= 12
            ? help.hint
            : unreadable.hintFallback
    return (
        <>
            <Opening title={unreadable.title} mood="thinking">
                {unreadableLine(reason)}
            </Opening>
            <div aria-live="polite">
                {help ? (
                    <SnagBubble>
                        {help.kind === "pending" ? unreadable.pending : question}
                    </SnagBubble>
                ) : null}
            </div>
            {spans.length ? (
                <More label={unreadable.box}>
                    <q className="break-words">
                        {spans.map(({ kind, start, end }, index) => (
                            <span key={start}>
                                {sentence.slice(spans[index - 1]?.end ?? 0, start)}
                                <mark
                                    className={
                                        kind === "unclear" ? "note-unclear" : "note-understood"
                                    }
                                >
                                    <span className="sr-only">{unreadable[kind]} </span>
                                    {sentence.slice(start, end)}
                                </mark>
                            </span>
                        ))}
                        {sentence.slice(spans.at(-1)?.end ?? 0)}
                    </q>
                </More>
            ) : null}
            <WordsForm
                writing={writing}
                label={unreadable.box}
                onChange={edit}
                choices={
                    read && byHand
                        ? [
                              { label: unreadable.retry, onClick: read },
                              { label: unreadable.byHand, quiet: true, onClick: byHand },
                              ...(!help && hint && sentence
                                  ? [{ label: unreadable.askHint, quiet: true, onClick: hint }]
                                  : [])
                          ]
                        : []
                }
            />
        </>
    )
}
