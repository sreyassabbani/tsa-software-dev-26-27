import type { LabId } from "../../engine/translation"
import type { Ask } from "./chain"
import { type HintReply, noHint, readHint } from "./hint"
import { hintLabs } from "./hint-labs"
import { hintRequest } from "./hint-prompt"

export type AskHint = (lab: LabId, text: string, signal?: AbortSignal) => Promise<HintReply>

export function createHintService(ask: Ask): AskHint {
    return async (lab, text, signal) => {
        const answer = await ask(
            hintRequest(hintLabs[lab].notes, text),
            // A rejected hint ends this request. A second model might disclose the same thing.
            (raw) => readHint(lab, raw, text),
            signal,
            1
        )
        return answer.kind === "answered" ? answer.value : noHint
    }
}
