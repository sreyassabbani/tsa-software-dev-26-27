type Inventor = { readonly name: string; readonly year: number }

export type LearnerEvent = {
    readonly id: string
    readonly labId: string
    readonly day: number
} & (
    | { readonly kind: "rule-written" }
    | { readonly kind: "rule-changed" }
    | { readonly kind: "snag-broke"; readonly place: string }
    | { readonly kind: "rule-held" }
    | ({ readonly kind: "inventor-met" } & Inventor)
    | {
          readonly kind: "question-finished"
          readonly firstSentence: string
          readonly finalSentence: string
          readonly inventor?: Inventor
      }
)

export type LearnerRecord = readonly LearnerEvent[]

export function appendLearnerEvents(current: LearnerRecord, events: LearnerRecord): LearnerRecord {
    const seen = new Set(current.map(({ id }) => id))
    const additions = events.filter(({ id }) => {
        if (seen.has(id)) return false
        seen.add(id)
        return true
    })
    return additions.length ? [...current, ...additions] : current
}

function isInventor(value: unknown): value is Inventor {
    if (!value || typeof value !== "object") return false
    const { name, year } = value as Record<string, unknown>
    return typeof name === "string" && Number.isSafeInteger(year)
}

function isEvent(value: unknown): value is LearnerEvent {
    if (!value || typeof value !== "object") return false
    const event = value as Record<string, unknown>
    if (
        typeof event.id !== "string" ||
        typeof event.labId !== "string" ||
        !Number.isSafeInteger(event.day)
    )
        return false
    switch (event.kind) {
        case "rule-written":
        case "rule-changed":
        case "rule-held":
            return true
        case "snag-broke":
            return typeof event.place === "string"
        case "inventor-met":
            return isInventor(event)
        case "question-finished":
            return (
                typeof event.firstSentence === "string" &&
                typeof event.finalSentence === "string" &&
                (event.inventor === undefined || isInventor(event.inventor))
            )
        default:
            return false
    }
}

export function readLearnerRecord(value: unknown): LearnerRecord {
    return Array.isArray(value) ? appendLearnerEvents([], value.filter(isEvent)) : []
}

const awards: Record<LearnerEvent["kind"], number> = {
    "rule-written": 10,
    "rule-changed": 5,
    "snag-broke": 0,
    "rule-held": 15,
    "inventor-met": 20,
    "question-finished": 0
}

export function xpLevel(record: LearnerRecord) {
    const xp = record.reduce((total, { kind }) => total + awards[kind], 0)
    return { xp, level: xp === 0 ? 0 : Math.floor(xp / 50) + 1 }
}

export function localDay(date: Date): number {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
}

export function streakDays(record: LearnerRecord, today: number): number {
    const days = new Set(record.map(({ day }) => day))
    // Yesterday's streak stays alive until the learner misses a full day.
    const latest = days.has(today) ? today : today - 1
    let day = latest
    while (days.has(day)) day--
    return latest - day
}

export type QuestionStatus = "new" | "in progress" | "done"

export function questionStatus(record: LearnerRecord, labId: string): QuestionStatus {
    const latest = record.findLast((event) => event.labId === labId)
    if (!latest) return "new"
    return latest.kind === "question-finished" ? "done" : "in progress"
}

export function questionsFinished(record: LearnerRecord): number {
    return new Set(
        record.filter(({ kind }) => kind === "question-finished").map(({ labId }) => labId)
    ).size
}

export function snagScore(record: LearnerRecord) {
    return {
        snag: record.filter(({ kind }) => kind === "snag-broke").length,
        you: record.filter(({ kind }) => kind === "rule-held").length
    }
}

export function learnerIdeas(record: LearnerRecord) {
    return record
        .filter((event) => event.kind === "question-finished")
        .map(({ id, finalSentence, inventor }) => ({ id, sentence: finalSentence, ...inventor }))
        .reverse()
}
