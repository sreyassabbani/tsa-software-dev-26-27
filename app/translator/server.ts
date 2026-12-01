/** The translator as the server runs it. Server only: it starts programs and reads keys. */
import { createHash } from "node:crypto"
import { adaptersFrom } from "./adapters"
import { createReplyCache } from "./cache"
import { fileStore } from "./cache-file"
import { createChain } from "./chain"
import { createHandler } from "./handler"
import { createHintService } from "./hint-service"
import { labTranslators } from "./labs"
import { systemPrompt } from "./prompt"
import { createRateLimit } from "./rate-limit"
import { createService } from "./service"

// Changes whenever a prompt or a schema does.
const version = createHash("sha256")
    .update(
        JSON.stringify(
            Object.values(labTranslators).map((lab) => [
                systemPrompt(lab.promptNotes),
                lab.replySchema
            ])
        )
    )
    .digest("hex")
    .slice(0, 16)

const ask = createChain(adaptersFrom(process.env), {
    now: Date.now,
    onFailure: (adapter, error) =>
        console.warn(`[translator] ${adapter}: ${String(error).slice(0, 500)}`)
})

export const serveTranslate = createHandler({
    hint: createHintService(ask),
    translate: createService({
        ask,
        cache: createReplyCache(fileStore(".translator-cache/replies.json", version))
    }),
    // A judging table may share one address behind a proxy. Use the direct peer address.
    allow: createRateLimit(Number(process.env.TRANSLATOR_PER_MINUTE) || 30, Date.now)
})
