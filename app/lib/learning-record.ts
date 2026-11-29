import { challenges, recordLabel } from "@/labs/mixed-challenges/challenges"
import { originalSlips } from "@/labs/mixed-challenges/festival"
import { nameRecapBadge } from "@/labs/secret-messages/recap-practice"
import type { DeviceProgress } from "./progress"

type RecordRow = {
    readonly id: string
    readonly title: string
    readonly decision: string
    readonly reason: string
    readonly marks: readonly string[]
}

export function learningRecord({
    recapPractice,
    practiceAttempts,
    festival
}: DeviceProgress): readonly RecordRow[] {
    const rows: RecordRow[] = []
    // Keep partial pairs out of the teaching record until their comparison opens.
    if (recapPractice?.length === 2) {
        recapPractice.forEach((attempt, index) => {
            rows.push({
                id: `recap-${index}`,
                title: `Weekend recap · edition ${index + 1}`,
                decision:
                    attempt.kind === "leave-out"
                        ? "Left the chat out"
                        : `Shared the chat with ${attempt.badges.map(nameRecapBadge).join(" and ")}`,
                reason: attempt.reason,
                marks: []
            })
        })
    }
    if (practiceAttempts?.length === challenges.length) {
        practiceAttempts.forEach((attempt, index) => {
            const challenge = challenges[index]
            if (!challenge || challenge.id !== attempt.id) return
            rows.push({
                id: attempt.id,
                title: `Case ${index + 1} · ${challenge.title}`,
                decision: attempt.action,
                reason: attempt.reason,
                marks: (attempt.marked ?? []).map((slot) => recordLabel(challenge, slot))
            })
        })
    }
    if (festival) {
        const decision = originalSlips.map((slip, index) => {
            const entry = festival.entries[index as 0 | 1]
            if (!entry.code) return `Left out ${slip}`
            return `Published ${entry.code} for ${slip}${entry.sendPrivately ? " and sent a private slip" : ""}`
        })
        rows.push({
            id: "festival",
            title: "Festival shortlist",
            decision: decision.join(". "),
            reason: festival.reason,
            marks: []
        })
    }
    return rows
}
