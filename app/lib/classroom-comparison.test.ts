import { expect, test } from "bun:test"
import { availableComparisons, type ClassroomSubmission } from "./classroom-comparison"

function submission(number: number, ...ids: string[]): ClassroomSubmission {
    return {
        number,
        rows: ids.map((id) => ({
            id,
            title: id,
            reason: "I checked a record.",
            decision: "Hold.",
            marks: []
        }))
    }
}

test("offers a paired comparison only when one record contains both responses", () => {
    const first = submission(1, "recap-0", "recap-1")
    const second = submission(2, "festival")
    const split = availableComparisons([first, second])
    expect(split.cases.map(({ id }) => id)).toEqual(["recap-0", "recap-1", "festival"])
    expect(split.pairs.map(({ id }) => id)).toEqual(["recap-editions"])

    const together = availableComparisons([
        first,
        second,
        submission(3, "recap-0", "recap-1", "festival")
    ])
    expect(together.pairs.map(({ id }) => id)).toEqual(["recap-editions", "recap-to-festival"])
})

test("pairs the authored editions without treating ordinary cases as partners", () => {
    const available = availableComparisons([
        submission(1, "checkout-copy", "trip-pier", "pickup", "checkout-original", "trip-park")
    ])
    expect(available.pairs.map(({ id }) => id)).toEqual(["checkout-editions", "trip-editions"])
    expect(available.cases.find(({ id }) => id === "pickup")?.title).toContain(
        "Direct the late crew"
    )
})
