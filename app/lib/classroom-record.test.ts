import { expect, test } from "bun:test"
import { challenges } from "@/labs/mixed-challenges/challenges"
import {
    classroomFileLimit,
    exportClassroomRecord,
    importClassroomRecord
} from "./classroom-record"
import { learningRecord } from "./learning-record"
import type { DeviceProgress } from "./progress"

const full: DeviceProgress = {
    completedLabs: ["telegram", "secret-messages"],
    practiceAttempts: challenges.map(({ id }) => ({
        id,
        action: "Keep the light at the desk.",
        reason: "These could be copies.",
        marked: [1]
    })),
    recapPractice: [
        { kind: "leave-out", reason: "Someone could connect the clue." },
        { kind: "share", badges: ["✿", "☄"], reason: "The post uses a different mark." }
    ],
    festival: {
        entries: [
            { code: "P63", sendPrivately: true },
            { code: "P42", sendPrivately: false }
        ],
        reason: "The public program names P17."
    }
}

test("round-trips complete records without unrelated device progress", () => {
    const text = exportClassroomRecord(full)
    expect(importClassroomRecord(text)).toEqual(learningRecord(full))
    expect(text).not.toContain("completedLabs")
    expect(text).not.toContain("telegram")
})

test("omits unfinished sets while preserving a standalone follow-up", () => {
    const partial = {
        ...full,
        recapPractice: [{ kind: "leave-out", reason: "Someone could connect the clue." }] as const,
        practiceAttempts: full.practiceAttempts?.slice(0, 1)
    }
    const rows = importClassroomRecord(exportClassroomRecord(partial))
    expect(rows?.map(({ id }) => id)).toEqual(["festival"])
    expect(importClassroomRecord(exportClassroomRecord({ completedLabs: [] }))).toBeUndefined()
})

test("rejects malformed, incomplete and oversized records", () => {
    const saved = JSON.parse(exportClassroomRecord(full))
    for (const invalid of [
        { ...saved, version: 2 },
        { ...saved, practice: [...saved.practice, saved.practice[0]] },
        {
            ...saved,
            practice: [{ ...saved.practice[0], id: "festival" }, ...saved.practice.slice(1)]
        },
        { ...saved, recap: saved.recap.slice(0, 1) },
        { ...saved, festival: { ...saved.festival, reason: "" } }
    ])
        expect(importClassroomRecord(JSON.stringify(invalid))).toBeUndefined()
    expect(importClassroomRecord("{")).toBeUndefined()
    expect(importClassroomRecord(" ".repeat(classroomFileLimit + 1))).toBeUndefined()
})
