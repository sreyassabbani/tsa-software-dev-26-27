import { support } from "./checks"
import type { TreatmentRule } from "./rule-create"
import { samplePeople } from "./sample"

export type TreatmentFamilyId = "restricted-randomization" | "fixed-balanced" | "unbalanced"

function allocationKeys(people: typeof samplePeople, rule: TreatmentRule): string[] {
    return support(people, rule)
        .map((a) => [...a.treatment].sort().join(","))
        .sort()
}

export function recognize(rule: TreatmentRule): TreatmentFamilyId {
    const configurations = [
        samplePeople,
        samplePeople.map((person, i) => ({
            ...person,
            category: i % 2 === 0 ? "one" : "two"
        }))
    ]
    const target: TreatmentRule = { separate: true, order: "shuffle", positions: [0, 1] }
    const matches = configurations.every((people) => {
        const actual = allocationKeys(people, rule)
        const expected = allocationKeys(people, target)
        return actual.length === expected.length && actual.every((key, i) => key === expected[i])
    })
    if (matches) return "restricted-randomization"
    const allocations = support(samplePeople, rule)
    return allocations.length > 0 &&
        allocations.every((a) => a.treatment.filter((id) => "ABCD".includes(id)).length === 2)
        ? "fixed-balanced"
        : "unbalanced"
}
