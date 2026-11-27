import { describe, expect, it } from "bun:test"
import {
    clearAllDeviceProgress,
    hasDeviceProgress,
    loadProgress,
    markLabCompleted,
    restoreDeviceProgress,
    saveSecretMessagesDraft,
    USED_PADS_KEY
} from "./progress"

function memoryStorage(): Storage {
    const map = new Map<string, string>()
    return {
        get length() {
            return map.size
        },
        clear() {
            map.clear()
        },
        getItem(key: string) {
            return map.get(key) ?? null
        },
        key(index: number) {
            return [...map.keys()][index] ?? null
        },
        removeItem(key: string) {
            map.delete(key)
        },
        setItem(key: string, value: string) {
            map.set(key, value)
        }
    }
}

describe("device progress and Start fresh with Undo", () => {
    it("clears both lab progress and used pads, and restores both on Undo", () => {
        const storage = memoryStorage()
        expect(hasDeviceProgress(storage)).toBe(false)

        saveSecretMessagesDraft(
            {
                stage: "inventing",
                era: 1586,
                attempts: 1,
                steps: [{ kind: "shift", by: 5 }]
            },
            storage
        )
        storage.setItem(USED_PADS_KEY, JSON.stringify(["SECRETKEY"]))
        expect(hasDeviceProgress(storage)).toBe(true)

        const backup = clearAllDeviceProgress(storage)
        expect(hasDeviceProgress(storage)).toBe(false)
        expect(loadProgress(storage)).toEqual({ completedLabs: [] })
        expect(storage.getItem(USED_PADS_KEY)).toBeNull()

        restoreDeviceProgress(backup, storage)
        expect(hasDeviceProgress(storage)).toBe(true)
        expect(loadProgress(storage).secretMessages?.steps).toEqual([{ kind: "shift", by: 5 }])
        expect(storage.getItem(USED_PADS_KEY)).toBe(JSON.stringify(["SECRETKEY"]))
    })

    it("clears the active draft and records completion when a lab finishes", () => {
        const storage = memoryStorage()
        saveSecretMessagesDraft({ stage: "applying", era: 1586, attempts: 1, steps: [] }, storage)
        markLabCompleted("secret-messages", storage)
        const loaded = loadProgress(storage)
        expect(loaded.secretMessages).toBeUndefined()
        expect(loaded.completedLabs).toEqual(["secret-messages"])
    })
})
