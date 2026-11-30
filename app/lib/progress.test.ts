import { describe, expect, it } from "bun:test"
import { blankDraft as blankTelegram } from "@/app/labs/secret-messages/invent-state"
import { blankDraft } from "@/app/labs/torn-qr/invent-state"
import { deliver } from "@/labs/secret-messages/meetup"
import {
    clearAllDeviceProgress,
    hasDeviceProgress,
    loadProgress,
    markLabCompleted,
    PROGRESS_KEY,
    restoreDeviceProgress,
    saveFairElectionsDraft,
    saveMeetupDraft,
    saveShorterMessagesDraft,
    saveTelegramDraft,
    saveTornQrDraft,
    USED_PADS_KEY
} from "./progress"

const pointsInvent = {
    way: "steps",
    text: "give points for places",
    draft: { parts: [{ kind: "points", points: ["3", "1"] }], tieBreak: "draw" },
    readings: []
} as const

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
    it("loads older progress with removed practice fields without losing lab drafts", () => {
        const storage = memoryStorage()
        storage.setItem(
            PROGRESS_KEY,
            JSON.stringify({
                meetup: { scene: "friday", notes: ["old", ""], key: [] },
                recapPractice: [{ kind: "leave-out" }],
                practiceAttempts: [{}],
                festival: {},
                festivalPending: {},
                festivalContrast: {},
                completedLabs: ["telegram"]
            })
        )
        expect(loadProgress(storage)).toMatchObject({
            meetup: { scene: "friday", notes: ["old", ""], key: [] },
            completedLabs: ["telegram"],
            learnerRecord: []
        })
        expect(hasDeviceProgress(storage)).toBe(true)
    })

    it("adds learner events alongside the dinner draft without losing older progress", () => {
        const storage = memoryStorage()
        storage.setItem(PROGRESS_KEY, JSON.stringify({ completedLabs: ["telegram"] }))
        const draft = { stage: "inventing", era: 1951, attempts: 0, invent: pointsInvent } as const
        const events = [
            { kind: "rule-written", id: "dinner-1", labId: "fair-elections", day: 1 }
        ] as const
        saveFairElectionsDraft(draft, storage, events)
        saveFairElectionsDraft(draft, storage, events)
        expect(loadProgress(storage)).toMatchObject({
            fairElections: draft,
            completedLabs: ["telegram"],
            learnerRecord: events
        })
    })

    it("rejects a meetup result with no stored verdict", () => {
        const storage = memoryStorage()
        storage.setItem(
            "reframe:progress:v1",
            JSON.stringify({
                meetup: { scene: "result", notes: ["moon", "nova"], key: [] },
                completedLabs: []
            })
        )
        expect(loadProgress(storage).meetup).toBeUndefined()
    })
    it("preserves unreadable meetup outcomes through JSON and an unfinished QR message", () => {
        const storage = memoryStorage()
        const current = deliver([{ signal: "moon", spot: "arcade" }], ["moon", "nova"], "arcade")
        saveMeetupDraft(
            {
                scene: "result",
                notes: ["moon", "nova"],
                key: [{ signal: "moon", spot: "arcade" }],
                attempt: { current }
            },
            storage
        )
        expect(loadProgress(storage).meetup?.attempt?.current).toEqual(current)
        const unfinished = { ...blankDraft, way: "hand" as const, entry: "101" }
        saveTornQrDraft({ stage: "inventing", era: 1947, attempts: 0, invent: unfinished }, storage)
        expect(loadProgress(storage).tornQr?.invent).toEqual(unfinished)
        expect(loadProgress(storage).meetup?.attempt?.current).toEqual(current)
    })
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
                invent: { ...blankTelegram, sentence: "a sentence" }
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

    it("clears every Reframe key from both stores and preserves other app data", () => {
        const local = memoryStorage()
        const session = memoryStorage()
        local.setItem("other:settings", "keep")
        local.setItem("reframe:unknown-draft", "old draft")
        session.setItem("reframe:dinner-entry:1", "history snapshot")
        session.setItem("other:tab", "keep")
        const backup = clearAllDeviceProgress(local, session)
        expect(local.length).toBe(1)
        expect(session.length).toBe(1)
        expect(local.getItem("other:settings")).toBe("keep")
        expect(session.getItem("other:tab")).toBe("keep")
        restoreDeviceProgress(backup, local, session)
        expect(local.getItem("reframe:unknown-draft")).toBe("old draft")
        expect(session.getItem("reframe:dinner-entry:1")).toBe("history snapshot")
    })

    it("clears only the finished lab's draft when marking completion", () => {
        const storage = memoryStorage()
        saveMeetupDraft({ scene: "saturday", notes: ["nova", ""], key: [] }, storage)
        saveTelegramDraft(
            { stage: "applying", era: 1586, attempts: 1, invent: blankTelegram },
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

    it("roundtrips each validated lab draft and keeps new drafts visible to Start fresh", () => {
        const storage = memoryStorage()
        saveTornQrDraft(
            {
                stage: "judged",
                era: 1947,
                attempts: 2,
                invent: blankDraft,
                revealPlayed: true
            },
            storage
        )
        saveShorterMessagesDraft(
            {
                stage: "inventing",
                era: 1837,
                attempts: 1,
                table: { E: "0", T: "10", A: "11" }
            },
            storage
        )
        saveFairElectionsDraft(
            {
                stage: "revealing",
                era: 1951,
                attempts: 3,
                invent: pointsInvent,
                revealPlayed: false
            },
            storage
        )

        expect(loadProgress(storage)).toMatchObject({
            tornQr: {
                stage: "judged",
                era: 1947,
                attempts: 2,
                invent: blankDraft,
                revealPlayed: true
            },
            shorterMessages: { stage: "inventing", table: { E: "0", T: "10", A: "11" } },
            fairElections: { stage: "revealing", invent: pointsInvent }
        })
        expect(hasDeviceProgress(storage)).toBe(true)
        markLabCompleted("torn-qr", storage)
        expect(loadProgress(storage).tornQr).toBeUndefined()
        expect(loadProgress(storage).shorterMessages).toBeDefined()
    })

    it("keeps old meetup records compatible and drops malformed saved drafts safely", () => {
        const storage = memoryStorage()
        storage.setItem(
            "reframe:progress:v1",
            JSON.stringify({
                meetup: { scene: "friday", notes: ["old word", ""], key: [] },
                tornQr: {
                    stage: "judged",
                    era: 1947,
                    attempts: 1,
                    steps: [{ kind: "repeat", times: 900 }]
                },
                shorterMessages: { stage: "inventing", era: 1837, attempts: -1, table: { E: "0" } },
                fairElections: {
                    stage: "revealing",
                    era: 1951,
                    attempts: 1,
                    rule: { kind: "approval", topK: 99 }
                },
                completedLabs: ["older-lab"]
            })
        )

        expect(loadProgress(storage)).toMatchObject({
            meetup: { scene: "friday", notes: ["old word", ""], key: [] },
            completedLabs: ["older-lab"]
        })
        expect(loadProgress(storage).tornQr).toBeUndefined()
        expect(loadProgress(storage).shorterMessages).toBeUndefined()
        expect(loadProgress(storage).fairElections).toBeUndefined()
    })

    it("loads an interrupted attack as resumable input without storing a verdict", () => {
        const storage = memoryStorage()
        const saved = { stage: "attacking", era: 1947, attempts: 2, invent: blankDraft }
        storage.setItem("reframe:progress:v1", JSON.stringify({ tornQr: saved, completedLabs: [] }))

        expect(loadProgress(storage).tornQr).toEqual({
            ...saved,
            stage: "attacking",
            sent: undefined,
            revealPlayed: undefined
        })
    })

    it("never invents a Telegram verdict, and keeps the learner's work", () => {
        const storage = memoryStorage()
        const invent = { ...blankTelegram, sentence: "kept", example: "ZH" }
        for (const stage of ["judged", "revealing"] as const) {
            for (const judged of [undefined, { kind: "judged", ciphertext: "A" }]) {
                storage.setItem(
                    PROGRESS_KEY,
                    JSON.stringify({ telegram: { stage, era: 1586, attempts: 1, invent, judged } })
                )
                expect(loadProgress(storage).telegram).toMatchObject({
                    stage: "inventing",
                    invent
                })
                expect(loadProgress(storage).telegram?.judged).toBeUndefined()
            }
        }
    })

    it("keeps drafts from the old block workbench and drops malformed ones", () => {
        const storage = memoryStorage()
        const save = (telegram: unknown) =>
            storage.setItem(PROGRESS_KEY, JSON.stringify({ telegram }))
        const old = { stage: "inventing", era: 1586, attempts: 0 }
        save({ ...old, steps: [{ kind: "shift", by: 5 }] })
        expect(loadProgress(storage).telegram).toMatchObject({
            ...old,
            invent: { shown: { kind: "chosen", via: { kind: "edited" } } }
        })
        save({ ...old, steps: [{ kind: "unheard-of" }] })
        expect(loadProgress(storage).telegram?.invent).toEqual(blankTelegram)
        for (const broken of [
            "text",
            { stage: "attacking-elsewhere", era: 1586, attempts: 0, invent: blankTelegram },
            { stage: "inventing", era: "soon", attempts: 0, invent: blankTelegram },
            { stage: "inventing", era: 1586, attempts: 0 }
        ]) {
            save(broken)
            expect(loadProgress(storage).telegram).toBeUndefined()
        }
    })
})
