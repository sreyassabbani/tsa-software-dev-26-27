import { expect, test } from "bun:test"
import { challenges } from "@/labs/mixed-challenges/challenges"
import { learnerPath } from "./learner-path"
import type { DeviceProgress } from "./progress"

test("moves from meetup through the two practice sets and the festival to the record", () => {
    const empty = { completedLabs: [] }
    expect(learnerPath(empty).next).toBe("meetup")
    const afterMeetup = { completedLabs: ["secret-messages"] }
    expect(learnerPath(afterMeetup).next).toBe("recap")
    const recap = { kind: "leave-out", reason: "Keep the joke private." } as const
    const afterRecap: DeviceProgress = { ...afterMeetup, recapPractice: [recap, recap] }
    expect(learnerPath(afterRecap).next).toBe("mixed")
    const afterMixed: DeviceProgress = {
        ...afterRecap,
        practiceAttempts: challenges.map(({ id }) => ({
            id,
            action: "Check the source",
            reason: "The records may be linked."
        }))
    }
    expect(learnerPath(afterMixed).next).toBe("festival")
    const complete: DeviceProgress = {
        ...afterMixed,
        festival: {
            entries: [
                { code: "P63", sendPrivately: true },
                { code: "P42", sendPrivately: false }
            ],
            reason: "Jae is identified by P17."
        }
    }
    expect(learnerPath(complete)).toEqual({
        next: "review",
        done: { meetup: true, recap: true, mixed: true, festival: true }
    })
})

test("continues a directly opened practice set without claiming earlier completion", () => {
    const path = learnerPath({
        completedLabs: [],
        practiceAttempts: [
            { id: "checkout-copy", action: "Hold.", reason: "Check whether one slip was copied." }
        ]
    })
    expect(path.next).toBe("mixed")
    expect(path.done).toEqual({ meetup: false, recap: false, mixed: false, festival: false })
})
