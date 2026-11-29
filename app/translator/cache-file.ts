/** Keeps replies between restarts. Server only. */
import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import { dirname } from "node:path"
import type { CacheStore } from "./cache"

/** `version` changes with the prompts, so replies to old instructions are forgotten. */
export function fileStore(path: string, version: string): CacheStore {
    return {
        async load() {
            const saved = JSON.parse(await readFile(path, "utf8"))
            return saved.version === version ? saved.entries : {}
        },
        async save(entries) {
            await mkdir(dirname(path), { recursive: true })
            // Written aside and renamed, so a stopped server can't leave half a file.
            await writeFile(`${path}.tmp`, JSON.stringify({ version, entries }))
            await rename(`${path}.tmp`, path)
        }
    }
}
