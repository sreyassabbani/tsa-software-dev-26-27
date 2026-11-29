import { describe, expect, it } from "bun:test"
import { blankDraft } from "@/app/labs/secret-messages/invent-state"
import {
    clearAllDeviceProgress,
    hasDeviceProgress,
    loadProgress,
    markLabCompleted,
    recordToolkitEntry,
    restoreDeviceProgress,
    saveMeetupDraft,
    saveTelegramDraft,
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
    it("clears meetup progress, telegram progress, and used pads, and restores all on Undo", () => {
        const storage = memoryStorage()
        expect(hasDeviceProgress(storage)).toBe(false)

        saveMeetupDraft(
            {
                scene: "saturday",
                notes: ["nova", ""],
                key: [{ signal: "nova", spot: "arcade" }]
            },
            storage
        )
        saveTelegramDraft(
            {
                stage: "inventing",
                era: 1586,
                attempts: 1,
                invent: { ...blankDraft, sentence: "a sentence" }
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
        expect(loadProgress(storage).meetup?.notes).toEqual(["nova", ""])
        expect(loadProgress(storage).telegram?.invent.sentence).toBe("a sentence")
        expect(storage.getItem(USED_PADS_KEY)).toBe(JSON.stringify(["SECRETKEY"]))
    })

    it("clears only the finished lab's draft when marking completion", () => {
        const storage = memoryStorage()
        saveMeetupDraft({ scene: "saturday", notes: ["nova", ""], key: [] }, storage)
        saveTelegramDraft(
            { stage: "applying", era: 1586, attempts: 1, invent: blankDraft },
            storage
        )

        markLabCompleted("telegram", storage)
        const afterTelegram = loadProgress(storage)
        expect(afterTelegram.telegram).toBeUndefined()
        expect(afterTelegram.meetup?.scene).toBe("saturday")
        expect(afterTelegram.completedLabs).toEqual(["telegram"])

        markLabCompleted("secret-messages", storage)
        const afterMeetup = loadProgress(storage)
        expect(afterMeetup.meetup).toBeUndefined()
        expect(afterMeetup.completedLabs).toEqual(["telegram", "secret-messages"])
    })

    it("records and deduplicates Toolkit entries and clears/restores them with Start fresh", () => {
        const storage = memoryStorage()
        recordToolkitEntry(
            {
                id: "torn-qr:hamming-7-4",
                labId: "torn-qr",
                labTitle: "Torn QR Codes",
                summary: "7 bits per 4 data bits",
                predecessor: "Hamming(7,4) (1950)",
                status: "Held in 1947"
            },
            storage
        )
        recordToolkitEntry(
            {
                id: "torn-qr:hamming-7-4",
                labId: "torn-qr",
                labTitle: "Torn QR Codes",
                summary: "7 bits per 4 data bits",
                predecessor: "Hamming(7,4) (1950)",
                status: "Broken by flipping two bits at once (1960)"
            },
            storage
        )
        expect(hasDeviceProgress(storage)).toBe(true)
        expect(loadProgress(storage).toolkit?.length).toBe(1)
        expect(loadProgress(storage).toolkit?.[0]?.status).toContain("1960")

        const backup = clearAllDeviceProgress(storage)
        expect(hasDeviceProgress(storage)).toBe(false)
        restoreDeviceProgress(backup, storage)
        expect(loadProgress(storage).toolkit?.length).toBe(1)
    })
})
