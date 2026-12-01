import type { Person } from "./assignment"
import type { Outcomes } from "./evaluate"

/** Fictional data, not medical evidence. Scores are potential outcomes. */
export const samplePeople: readonly Person[] = "ABCDEFGH".split("").map((id, index) => ({
    id,
    category: index < 4 ? "shorter wait" : "longer wait"
}))

export function sampleOutcomes(effect: 0 | 1): Outcomes {
    return Object.fromEntries(
        samplePeople.map((person, index) => {
            const usual = index < 4 ? 2 : 8
            return [person.id, { usual, treatment: usual + effect }]
        })
    )
}

export function sampleOrder(ids: string): readonly Person[] {
    const byId = new Map(samplePeople.map((person) => [person.id, person]))
    return [...ids].map((id) => {
        const person = byId.get(id)
        if (!person) throw new RangeError("Unknown sample person.")
        return person
    })
}
