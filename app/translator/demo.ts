/**
 * Replies to the sentences we rehearse for demonstrations, built into the app so
 * they work with no network. `demo-cache.json` says which sentences these are.
 */
import type { LabId } from "../../engine/translation"
import demoCache from "./demo-cache.json"
import { normalizeSentence } from "./request"

const replies: Partial<Record<LabId, Readonly<Record<string, unknown>>>> = demoCache

export function demoReply(lab: LabId, text: string): unknown {
    const sentences = replies[lab]
    const sentence = normalizeSentence(text)
    return sentences && Object.hasOwn(sentences, sentence) ? sentences[sentence] : undefined
}
