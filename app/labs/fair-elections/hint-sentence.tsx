import { type HintReply, hintSpans } from "@/app/translator/hint"
import { reading } from "./script"

export function HintSentence({
    sentence,
    help
}: {
    sentence: string
    help?: HintReply | { readonly kind: "pending" }
}) {
    if (!sentence) return null
    const spans = help && help.kind !== "pending" ? hintSpans(help, sentence) : []
    return (
        <blockquote className="max-w-prose whitespace-pre-wrap break-words border-rule border-l-2 pl-3">
            <q>
                {spans.map(({ kind, start, end }, index) => (
                    <span key={start}>
                        {sentence.slice(spans[index - 1]?.end ?? 0, start)}
                        <mark
                            className={
                                kind === "unclear"
                                    ? "rounded bg-[color:var(--color-snag)]/15 text-inherit underline decoration-[color:var(--color-snag)] decoration-dashed underline-offset-4"
                                    : "rounded bg-[color:var(--color-you)]/10 text-inherit"
                            }
                        >
                            <span className="sr-only">{reading[kind]} </span>
                            {sentence.slice(start, end)}
                        </mark>
                    </span>
                ))}
                {sentence.slice(spans.at(-1)?.end ?? 0)}
            </q>
        </blockquote>
    )
}
