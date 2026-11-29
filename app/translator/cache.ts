/** The same sentence always gets the same reply, so replies are kept by sentence. */
import type { LabId } from "../../engine/translation"
import { normalizeSentence } from "./request"

export type CacheEntries = Readonly<Record<string, unknown>>

export type CacheStore = {
    readonly load: () => Promise<CacheEntries>
    readonly save: (entries: CacheEntries) => Promise<void>
}

export type ReplyCache = {
    readonly get: (lab: LabId, sentence: string) => Promise<unknown>
    readonly set: (lab: LabId, sentence: string, reply: unknown) => Promise<void>
}

export function createReplyCache(store?: CacheStore, limit = 2000): ReplyCache {
    let entries: Promise<Map<string, unknown>> | undefined
    let saving = Promise.resolve()
    const load = () => {
        entries ??= (store?.load() ?? Promise.resolve({}))
            // A missing or damaged file only means starting empty.
            .catch(() => ({}))
            .then((saved) => new Map(Object.entries(saved)))
        return entries
    }
    const key = (lab: LabId, sentence: string) => `${lab}\n${normalizeSentence(sentence)}`
    return {
        async get(lab, sentence) {
            return (await load()).get(key(lab, sentence))
        },
        async set(lab, sentence, reply) {
            const map = await load()
            map.set(key(lab, sentence), reply)
            for (const oldest of map.keys()) {
                if (map.size <= limit) break
                map.delete(oldest)
            }
            if (!store) return
            // One write at a time; a failed write keeps the memory copy.
            saving = saving.then(() => store.save(Object.fromEntries(map))).catch(() => {})
            await saving
        }
    }
}
