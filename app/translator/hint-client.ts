import type { LabId } from "../../engine/translation"
import { type HintReply, noHint, readHint } from "./hint"
import { readRequest } from "./request"

export async function askHint(lab: LabId, text: string, signal: AbortSignal): Promise<HintReply> {
    const request = readRequest({ intent: "hint", lab, text })
    if (request.kind !== "valid") return noHint
    try {
        const reply = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ intent: "hint", lab, text: request.text }),
            signal: AbortSignal.any([signal, AbortSignal.timeout(9_000)])
        })
        return reply.ok ? readHint(lab, await reply.json(), request.text) : noHint
    } catch {
        return noHint
    }
}
