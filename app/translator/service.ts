/** One sentence in, validated readings out: from a kept reply if possible, else from a model. */
import type { LabId, Translation } from "../../engine/translation"
import type { ReplyCache } from "./cache"
import type { Ask } from "./chain"
import type { Unavailable } from "./client"
import { demoReply } from "./demo"
import { type LabTranslators, labTranslator, labTranslators } from "./labs"
import { systemPrompt, userPrompt } from "./prompt"

export type Translate = (
    lab: LabId,
    text: string,
    signal?: AbortSignal
) => Promise<Translation<unknown> | Unavailable>

export function createService(options: {
    readonly ask: Ask
    readonly cache: ReplyCache
    readonly labs?: LabTranslators
}): Translate {
    return async (id, text, signal) => {
        const lab = labTranslator(id, options.labs ?? labTranslators)
        if (!lab) return { kind: "unavailable", reason: "no-model" }
        for (const kept of [demoReply(id, text), await options.cache.get(id, text)]) {
            const value = kept === undefined ? undefined : lab.validate(kept, text)
            if (value) return value
        }
        const answer = await options.ask(
            {
                system: systemPrompt(lab.promptNotes),
                prompt: userPrompt(text),
                schema: lab.replySchema
            },
            (raw) => {
                const value = lab.validate(raw, text)
                return value && { value, kind: (raw as { kind?: unknown }).kind }
            },
            signal
        )
        if (answer.kind === "none") return { kind: "unavailable", reason: answer.reason }
        const { value, kind } = answer.value
        // If the checks turned the model's readings into something else, ask again next time.
        if (value.kind === kind) await options.cache.set(id, text, answer.raw)
        return value
    }
}
