/** Run from the repo with Bun. JSON lines make interrupted runs easy to inspect. */
import { opencode } from "../adapters/opencode"
import { runWithin } from "../chain"
import { dinnerHintNotes } from "../fair-elections-hint-notes"
import { readHint } from "../hint"
import { namesMethod } from "../hint-labs"
import { hintRequest } from "../hint-prompt"
import sentences from "./fair-elections.json"

const model = process.argv[2] ?? "openai/gpt-6.1-terra"
const variant = process.argv[3] ?? "low"
const adapter = opencode({ model, variant, timeoutMs: 20_000 })
try {
    for (const [index, sentence] of sentences.entries()) {
        const start = performance.now()
        try {
            const reply = await runWithin(adapter, hintRequest(dinnerHintNotes, sentence))
            const ms = performance.now() - start
            const checked = readHint("fair-elections", reply, sentence)
            const hint = (reply as { hint?: unknown } | null)?.hint
            const named = typeof hint === "string" && namesMethod("fair-elections", hint)
            console.log(JSON.stringify({ model, variant, index, ms, reply, checked, named }))
        } catch {
            console.log(
                JSON.stringify({
                    model,
                    variant,
                    index,
                    ms: performance.now() - start,
                    error: true
                })
            )
        }
    }
} finally {
    adapter.close?.()
}
