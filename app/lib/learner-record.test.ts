import { describe, expect, it } from "bun:test"
import {
    appendLearnerEvents,
    type LearnerRecord,
    learnerIdeas,
    localDay,
    questionStatus,
    questionsFinished,
    readLearnerRecord,
    snagScore,
    streakDays,
    xpLevel
} from "./learner-record"

const dinner = { labId: "fair-elections", day: 100 }
const inventor = { name: "Jean-Charles de Borda", year: 1770 }
const events: LearnerRecord = [
    { ...dinner, id: "1", kind: "rule-written" },
    { ...dinner, id: "2", kind: "snag-broke", place: "Pizza" },
    { ...dinner, id: "3", kind: "rule-changed", day: 101 },
    { ...dinner, id: "4", kind: "rule-held", day: 102 },
    { ...dinner, id: "5", kind: "inventor-met", day: 102, ...inventor },
    {
        ...dinner,
        id: "6",
        kind: "question-finished",
        day: 102,
        firstSentence: "Count first choices",
        finalSentence: "Give points to two choices",
        inventor
    }
]

describe("learner record", () => {
    it("awards XP only for the four earning milestones", () => {
        expect(xpLevel([])).toEqual({ xp: 0, level: 0 })
        expect(events.map((_, i) => xpLevel(events.slice(0, i + 1)).xp)).toEqual([
            10, 10, 15, 30, 50, 50
        ])
        expect(xpLevel(events).level).toBe(2)
        expect(snagScore(events)).toEqual({ snag: 1, you: 1 })
    })

    it("keeps a streak through yesterday and counts each calendar day once", () => {
        expect([101, 102, 103, 104].map((today) => streakDays(events, today))).toEqual([2, 3, 3, 0])
        expect(streakDays([], 102)).toBe(0)
        expect(localDay(new Date(2026, 10, 2, 1)) - localDay(new Date(2026, 10, 1, 23))).toBe(1)
    })

    it("shows the latest question status and retains each finished idea", () => {
        expect(questionStatus([], dinner.labId)).toBe("new")
        expect(questionStatus(events.slice(0, -1), dinner.labId)).toBe("in progress")
        expect(questionStatus(events, dinner.labId)).toBe("done")
        expect(questionStatus(events, "torn-qr")).toBe("new")
        const finish = events.find((event) => event.kind === "question-finished")
        if (!finish) throw new Error("missing sample finish")
        const replay: LearnerRecord = [...events, { ...dinner, kind: "rule-written", id: "7" }]
        expect(questionStatus(replay, dinner.labId)).toBe("in progress")
        expect(questionsFinished([...replay, { ...finish, id: "8" }])).toBe(1)
        expect(learnerIdeas(events)).toEqual([
            { id: "6", sentence: finish.finalSentence, ...inventor }
        ])
    })

    it("discards malformed events and ignores a retried milestone", () => {
        expect(readLearnerRecord(undefined)).toEqual([])
        expect(readLearnerRecord([...events, ...events, { ...dinner, kind: "rule-held" }])).toEqual(
            events
        )
        expect(appendLearnerEvents(events, events)).toBe(events)
    })
})
