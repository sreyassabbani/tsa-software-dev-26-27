/** `POST /api/translate`, from request to response. */
import type { Unavailable } from "./client"
import { noHint } from "./hint"
import type { AskHint } from "./hint-service"
import { readRequest } from "./request"
import type { Translate } from "./service"

// Room for 400 characters in any script, plus the rest of the object.
const maxBodyBytes = 4096

const respond = (body: unknown, status = 200) =>
    Response.json(body, { status, headers: { "Cache-Control": "no-store" } })

const refused: Unavailable = { kind: "unavailable", reason: "error" }

/** Reads no more than the limit, whatever length the sender claims. */
async function readBody(request: Request): Promise<string | undefined> {
    const reader = request.body?.getReader()
    if (!reader) return ""
    const decoder = new TextDecoder()
    let text = ""
    let size = 0
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
        size += part.value.byteLength
        if (size > maxBodyBytes) {
            await reader.cancel()
            return
        }
        text += decoder.decode(part.value, { stream: true })
    }
    return text + decoder.decode()
}

export function createHandler(options: {
    readonly translate: Translate
    readonly hint?: AskHint
    readonly allow: (client: string) => boolean
}) {
    return async (request: Request, client: string): Promise<Response> => {
        // Another website can't send this type without permission the browser won't get.
        if (!request.headers.get("content-type")?.startsWith("application/json")) {
            return respond(refused, 415)
        }
        if (!options.allow(client)) return respond(refused, 429)
        const text = await readBody(request)
        if (text === undefined) return respond(refused, 413)
        let body: unknown
        try {
            body = JSON.parse(text)
        } catch {
            return respond(refused, 400)
        }
        const checked = readRequest(body)
        if (checked.kind !== "valid") {
            return respond(refused, checked.kind === "too-long" ? 413 : 400)
        }
        try {
            if (checked.intent === "hint") {
                return respond(
                    (await options.hint?.(checked.lab, checked.text, request.signal)) ?? noHint
                )
            }
            return respond(await options.translate(checked.lab, checked.text, request.signal))
        } catch (error) {
            console.error("[translator]", error)
            return respond(refused, 500)
        }
    }
}
