import { expect, test } from "bun:test"
import { challenges } from "@/labs/mixed-challenges/challenges"
import { learningRecord } from "./learning-record"
import type { DeviceProgress } from "./progress"

test("protects unfinished pairs and preserves completed records in their original words", () => {
    const recap = { kind: "leave-out", reason: "Kept it private." } as const
    const attempts = challenges.map(({ id }) => ({
        id,
        action: "Read the source.",
        reason: "The notes agree.",
        marked: [1] as const
    }))
    const partial: DeviceProgress = {
        completedLabs: [],
        recapPractice: [recap],
        practiceAttempts: attempts.slice(0, 1)
    }
    expect(learningRecord(partial)).toEqual([])
    const full: DeviceProgress = {
        ...partial,
        recapPractice: [recap, recap],
        practiceAttempts: attempts,
        festival: {
            entries: [
                { code: "P63", sendPrivately: true },
                { code: "P42", sendPrivately: false }
            ],
            reason: "The public program used a finalist’s original code."
        }
    }
    const rows = learningRecord(full)
    expect(rows).toHaveLength(8)
    expect(rows[0]?.reason).toBe(recap.reason)
    expect(rows[2]?.marks).toEqual(["Slip on the case"])
    expect(rows[7]?.decision).toContain("Published P63 for P17 and sent a private slip")
})
