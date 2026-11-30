import type { LearnerRecord } from "@/app/lib/learner-record"

export function dashboardSamples(today: number) {
    const dinner = { labId: "fair-elections", day: today - 2 }
    const inventor = { name: "Jean-Charles de Borda", year: 1770 }
    const fresh: LearnerRecord = []
    const mid: LearnerRecord = [
        { ...dinner, id: "sample-write", kind: "rule-written" },
        { ...dinner, id: "sample-break-1", kind: "snag-broke", place: "Pizza" }
    ]
    const veteran: LearnerRecord = [
        ...mid,
        { ...dinner, id: "sample-change-1", day: today - 1, kind: "rule-changed" },
        { ...dinner, id: "sample-break-2", day: today - 1, kind: "snag-broke", place: "Thai" },
        { ...dinner, id: "sample-change-2", day: today - 1, kind: "rule-changed" },
        { ...dinner, id: "sample-break-3", day: today - 1, kind: "snag-broke", place: "Tacos" },
        { ...dinner, id: "sample-change-3", day: today, kind: "rule-changed" },
        { ...dinner, id: "sample-hold", day: today, kind: "rule-held" },
        { ...dinner, id: "sample-meet", day: today, kind: "inventor-met", ...inventor },
        {
            ...dinner,
            id: "sample-finish",
            day: today,
            kind: "question-finished",
            firstSentence: "Count first choices.",
            finalSentence: "Give two points for first place and one for second.",
            inventor
        }
    ]
    return { fresh, mid, veteran }
}
