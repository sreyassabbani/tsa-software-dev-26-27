import { challenges, type PracticeChallenge } from "./challenges"

export const practiceEntryLimit = 400

export type PracticeAttempt = {
    readonly id: PracticeChallenge["id"]
    readonly action: string
    readonly reason: string
}

function validEntry(value: unknown): value is string {
    return (
        typeof value === "string" && value.trim().length > 0 && value.length <= practiceEntryLimit
    )
}

function matchesChallenge(value: unknown, index: number): value is PracticeAttempt {
    const challenge = challenges[index]
    return (
        challenge !== undefined &&
        typeof value === "object" &&
        value !== null &&
        "id" in value &&
        value.id === challenge.id &&
        "action" in value &&
        validEntry(value.action) &&
        "reason" in value &&
        validEntry(value.reason)
    )
}

export function readPracticeAttempts(value: unknown): readonly PracticeAttempt[] {
    if (!Array.isArray(value)) return []
    const accepted: PracticeAttempt[] = []
    for (const attempt of value) {
        if (!matchesChallenge(attempt, accepted.length)) break
        accepted.push(attempt)
    }
    return accepted
}

export function appendPracticeAttempt(
    attempts: readonly PracticeAttempt[],
    attempt: PracticeAttempt
): readonly PracticeAttempt[] {
    return matchesChallenge(attempt, attempts.length) ? [...attempts, attempt] : attempts
}
