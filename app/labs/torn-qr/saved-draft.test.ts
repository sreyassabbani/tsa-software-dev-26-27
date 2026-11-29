import { expect, test } from "bun:test"
import { loadProgress, PROGRESS_KEY, saveTornQrDraft } from "@/app/lib/progress"
import { check, extend, repeat } from "@/labs/torn-qr/rule.fixtures"
import { afterTranslation, blankDraft, edited, writeExample, writeSentence } from "./invent-state"
import { readTornQrDraft } from "./read-draft"
import { resume, type SavedStage, type TornQrDraft } from "./saved-draft"

function memoryStorage(): Storage {
    const data = new Map<string, string>()
    return {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
        removeItem: (key: string) => void data.delete(key)
    } as unknown as Storage
}

const rule = extend(repeat(3))
const draft = (stage: SavedStage, more: Partial<TornQrDraft> = {}): TornQrDraft => ({
    stage,
    era: 1947,
    attempts: 1,
    invent: edited(blankDraft, rule),
    sent: rule,
    ...more
})
const roundTrip = (saved: TornQrDraft) => {
    const storage = memoryStorage()
    saveTornQrDraft(saved, storage)
    return loadProgress(storage).tornQr
}

test("keeps the sentence, the answers, the examples and the readings", () => {
    const words = afterTranslation(writeSentence(blankDraft, "send it three times"), {
        kind: "readings",
        readings: [rule, extend({ kind: "resend", times: 3, order: "same" })]
    })
    const hand = writeExample({ ...blankDraft, way: "hand", entry: "10111" })
    for (const invent of [words, hand, { ...hand, entry: "01" }]) {
        const saved = draft("inventing", { invent, sent: undefined })
        expect(roundTrip(saved)).toEqual({ ...saved, revealPlayed: undefined })
    }
})

test("works a seen verdict out again from the saved rule", () => {
    for (const stage of ["judged", "revealing"] as const) {
        const { state } = resume(draft(stage))
        expect(state.stage).toBe(stage)
        expect("outcome" in state && state.outcome.kind).toBe("survived")
    }
    expect(resume(draft("applying")).state.stage).toBe("applying")
    expect(JSON.stringify(draft("judged"))).not.toContain("survived")
})

test("an interrupted attack resumes before it, and can be sent again", () => {
    const resumed = resume(draft("attacking"))
    expect(resumed).toEqual({ state: { stage: "inventing", era: 1947, attempts: 1 } })
})

test("shows no verdict when the saved rule doesn't match what was sent", () => {
    for (const more of [
        { sent: undefined },
        { sent: extend(check([0])) },
        { invent: blankDraft }
    ]) {
        expect(resume(draft("judged", more)).state.stage).toBe("inventing")
    }
})

test("drops old, damaged and impossible drafts", () => {
    const good = draft("judged")
    const old = { stage: "judged", era: 1947, attempts: 1, steps: [{ kind: "repeat", times: 3 }] }
    for (const bad of [
        old,
        { ...good, era: 5 },
        { ...good, attempts: -1 },
        { ...good, sent: { starts: "message", steps: [{ kind: "repeat", times: 900 }] } },
        { ...good, invent: { ...good.invent, examples: [{ message: "1011", sent: "2" }] } },
        { ...good, invent: { ...good.invent, shown: { kind: "chosen" } } }
    ]) {
        expect(readTornQrDraft(bad)).toBeUndefined()
    }
    const storage = memoryStorage()
    storage.setItem(PROGRESS_KEY, JSON.stringify({ tornQr: old, completedLabs: ["older-lab"] }))
    expect(loadProgress(storage)).toMatchObject({ completedLabs: ["older-lab"] })
    expect(loadProgress(storage).tornQr).toBeUndefined()
})
