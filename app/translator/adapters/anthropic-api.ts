/** The Claude API, used when the machine serving the app has a key. The key stays there. */
import type { Adapter } from "../chain"

export function anthropicApi(options: {
    readonly apiKey: string | undefined
    readonly model: string
    readonly timeoutMs: number
    readonly fetch?: (url: string, init: RequestInit) => Promise<Response>
}): Adapter {
    const { apiKey, model, fetch: send = fetch } = options
    return {
        id: "api",
        timeoutMs: options.timeoutMs,
        available: () => Boolean(apiKey),
        async run({ system, prompt, schema }, signal) {
            const response = await send("https://api.anthropic.com/v1/messages", {
                method: "POST",
                headers: {
                    "content-type": "application/json",
                    "x-api-key": apiKey ?? "",
                    "anthropic-version": "2023-06-01"
                },
                body: JSON.stringify({
                    model,
                    max_tokens: 4096,
                    // Reading one sentence needs no long thought, and thought takes time.
                    thinking: { type: "disabled" },
                    output_config: { effort: "low", format: { type: "json_schema", schema } },
                    system,
                    messages: [{ role: "user", content: prompt }]
                }),
                signal
            })
            if (!response.ok) {
                const detail = (await response.text()).slice(0, 300)
                throw new Error(`The API answered ${response.status}: ${detail}`)
            }
            const message = (await response.json()) as {
                stop_reason?: string
                content?: { type: string; text?: string }[]
            }
            // A refusal or a cut-off answer is not the JSON that was asked for.
            if (message.stop_reason !== "end_turn") {
                throw new Error(`The API stopped early: ${message.stop_reason}`)
            }
            const text = message.content?.find((block) => block.type === "text")?.text
            return JSON.parse(text ?? "")
        }
    }
}
