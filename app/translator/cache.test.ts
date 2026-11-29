import { expect, test } from "bun:test"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createReplyCache } from "./cache"
import { fileStore } from "./cache-file"

test("finds a sentence however it is typed, separately for each lab", async () => {
    const cache = createReplyCache()
    await cache.set("secret-messages", "Reverse  it", { kind: "unsupported" })
    expect(await cache.get("secret-messages", " reverse it ")).toEqual({ kind: "unsupported" })
    expect(await cache.get("torn-qr", "reverse it")).toBeUndefined()
})

test("drops the oldest reply past its limit", async () => {
    const cache = createReplyCache(undefined, 2)
    for (const word of ["one", "two", "three"]) await cache.set("secret-messages", word, word)
    expect(await cache.get("secret-messages", "one")).toBeUndefined()
    expect(await cache.get("secret-messages", "three")).toBe("three")
})

test("survives restarts, damage and new instructions", async () => {
    const folder = await mkdtemp(join(tmpdir(), "translator-test-"))
    const path = join(folder, "deep", "replies.json")
    try {
        const first = createReplyCache(fileStore(path, "v1"))
        await Promise.all([
            first.set("secret-messages", "a", 1),
            first.set("secret-messages", "b", 2)
        ])
        expect(JSON.parse(await readFile(path, "utf8")).version).toBe("v1")
        const again = createReplyCache(fileStore(path, "v1"))
        expect(await again.get("secret-messages", "b")).toBe(2)
        const newer = createReplyCache(fileStore(path, "v2"))
        expect(await newer.get("secret-messages", "b")).toBeUndefined()
        await writeFile(path, "not json")
        const damaged = createReplyCache(fileStore(path, "v1"))
        expect(await damaged.get("secret-messages", "a")).toBeUndefined()
    } finally {
        await rm(folder, { recursive: true, force: true })
    }
})
