/**
 * Asks a model through the local OpenCode server: one throwaway session per sentence,
 * with every tool denied. Nothing here enforces the schema, so the lab's checks do.
 */
import type { Adapter } from "../chain"
import { type OpencodeHost, opencodeHost } from "./opencode-server"

type Send = (url: string, init: RequestInit) => Promise<Response>

type Message = { type: string; content?: { type: string; text?: string }[] }

/** The JSON in a model's answer, with or without a code fence around it. */
export function parseAnswer(text: string): unknown {
    const fenced = text.trim().match(/^```(?:json)?\s*([\s\S]*?)\s*```$/)
    return JSON.parse(fenced?.[1] ?? text)
}

export function opencode(options: {
    /** `provider/model`, as OpenCode names them. */
    readonly model: string
    readonly variant: string
    readonly timeoutMs: number
    readonly host?: OpencodeHost
    readonly fetch?: Send
}): Adapter {
    const { model, variant, host = opencodeHost(), fetch: send = fetch } = options
    const [providerID = "", ...id] = model.split("/")
    return {
        id: "opencode",
        timeoutMs: options.timeoutMs,
        available: () => true,
        close: host.stop,
        async run({ system, prompt, schema }, signal) {
            const server = await host.start()
            const call = async (path: string, init: RequestInit) => {
                const response = await send(`${server.url}${path}`, {
                    ...init,
                    headers: {
                        authorization: server.authorization,
                        "content-type": "application/json"
                    }
                })
                if (!response.ok) throw new Error(`OpenCode answered ${response.status}`)
                return response.status === 204 ? undefined : response.json()
            }
            const post = (path: string, body?: unknown) =>
                call(path, { method: "POST", body: JSON.stringify(body), signal })
            try {
                const session = await post("/api/session", {
                    model: { providerID, id: id.join("/"), variant },
                    location: { directory: server.directory },
                    permissions: [{ action: "*", resource: "*", effect: "deny" }]
                })
                const path = `/api/session/${session.data.id}`
                try {
                    await post(`${path}/prompt`, {
                        text: `${system}\n\nThe JSON schema:\n${JSON.stringify(schema)}\n\n${prompt}`
                    })
                    await post(`/api/experimental/session/${session.data.id}/wait`)
                    const messages = await call(`${path}/message`, { signal })
                    // Newest first.
                    const answer = (messages.data as Message[]).find((m) => m.type === "assistant")
                    const text = answer?.content?.findLast((part) => part.type === "text")?.text
                    if (!text) throw new Error("OpenCode gave no answer")
                    try {
                        return parseAnswer(text)
                    } catch {
                        throw new Error("OpenCode gave invalid JSON")
                    }
                } finally {
                    // Not waited on, and not stopped with the request: this also ends a slow one.
                    call(path, { method: "DELETE" }).catch(() => {})
                }
            } catch (error) {
                // A server that can't be reached is started afresh next time.
                if (!signal.aborted && error instanceof TypeError) host.stop()
                throw error
            }
        }
    }
}
