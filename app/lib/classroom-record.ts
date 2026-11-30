import { readPracticeAttempts } from "@/labs/mixed-challenges/attempts"
import { challenges } from "@/labs/mixed-challenges/challenges"
import { readFestivalDecision } from "@/labs/mixed-challenges/festival"
import { readRecapPractice } from "@/labs/secret-messages/recap-practice"
import { learningRecord } from "./learning-record"
import type { DeviceProgress } from "./progress"

const format = "reframe-learning-record"
const version = 1
export const classroomFileLimit = 64 * 1024

export const classroomCases = [
    { id: "recap-0", title: "Weekend recap · edition 1" },
    { id: "recap-1", title: "Weekend recap · edition 2" },
    ...challenges.map(({ id, title }, index) => ({ id, title: `Case ${index + 1} · ${title}` })),
    { id: "festival", title: "Festival shortlist" }
] as const

export function exportClassroomRecord({
    recapPractice,
    practiceAttempts,
    festival
}: DeviceProgress): string {
    return JSON.stringify(
        {
            format,
            version,
            recap:
                recapPractice?.length === 2
                    ? recapPractice.map((decision) => {
                          const { kind, reason } = decision
                          return decision.kind === "share"
                              ? { kind, reason, badges: decision.badges }
                              : { kind, reason }
                      })
                    : undefined,
            practice:
                practiceAttempts?.length === challenges.length
                    ? practiceAttempts.map(({ id, action, reason, marked }) => ({
                          id,
                          action,
                          reason,
                          marked
                      }))
                    : undefined,
            festival: festival
                ? {
                      entries: festival.entries.map(({ code, sendPrivately }) => ({
                          code,
                          sendPrivately
                      })),
                      reason: festival.reason
                  }
                : undefined
        },
        null,
        2
    )
}

export function importClassroomRecord(text: string): ReturnType<typeof learningRecord> | undefined {
    if (text.length > classroomFileLimit) return undefined
    let parsed: unknown
    try {
        parsed = JSON.parse(text)
    } catch {
        return undefined
    }
    if (
        typeof parsed !== "object" ||
        parsed === null ||
        !("format" in parsed) ||
        parsed.format !== format ||
        !("version" in parsed) ||
        parsed.version !== version
    )
        return undefined

    const recap = "recap" in parsed ? readRecapPractice(parsed.recap) : undefined
    const attempts = "practice" in parsed ? readPracticeAttempts(parsed.practice) : undefined
    const festival = "festival" in parsed ? readFestivalDecision(parsed.festival) : undefined
    if (
        ("recap" in parsed && recap?.length !== 2) ||
        ("practice" in parsed &&
            (!Array.isArray(parsed.practice) ||
                parsed.practice.length !== challenges.length ||
                attempts?.length !== challenges.length)) ||
        ("festival" in parsed && !festival)
    )
        return undefined

    const rows = learningRecord({
        completedLabs: [],
        recapPractice: recap,
        practiceAttempts: attempts,
        festival
    })
    return rows.length > 0 ? rows : undefined
}
