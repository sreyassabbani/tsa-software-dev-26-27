import type { LearnerEvent } from "./learner-record"

export type LabProgressMoment = {
    labId: string
    runId: string
    step: number
    day: number
}
type Inventor = Pick<Extract<LearnerEvent, { kind: "inventor-met" }>, "name" | "year">
type Detail<Event = LearnerEvent> = Event extends LearnerEvent
    ? Omit<Event, "id" | "labId" | "day">
    : never
type Finish = Omit<Extract<Detail, { kind: "question-finished" }>, "kind">

export function labProgress({ labId, runId, step, day }: LabProgressMoment) {
    // A stable run and step let a replay write the same event without awarding XP twice.
    const event = <Moment extends Detail>(detail: Moment, key: readonly unknown[]) => ({
        ...detail,
        id: JSON.stringify([runId, step, detail.kind, ...key]),
        labId,
        day
    })

    return {
        wroteMethod: (...key: unknown[]) => event({ kind: "rule-written" }, key),
        changedMethod: (...key: unknown[]) => event({ kind: "rule-changed" }, key),
        snagBroke: (place: string, ...key: unknown[]) => event({ kind: "snag-broke", place }, key),
        methodHeld: (...key: unknown[]) => event({ kind: "rule-held" }, key),
        metInventor: (inventor: Inventor, ...key: unknown[]) =>
            event({ kind: "inventor-met", ...inventor }, key),
        finished: (detail: Finish, ...key: unknown[]) =>
            event({ kind: "question-finished", ...detail }, key)
    }
}
