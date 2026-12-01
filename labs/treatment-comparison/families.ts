import { support } from "./checks"
import type { TreatmentRule } from "./rule-create"
import { samplePeople } from "./sample"

export type TreatmentFamilyId = "restricted-randomization" | "fixed-balanced" | "unbalanced"
export function recognize(rule: TreatmentRule): TreatmentFamilyId {
    const allocations = support(samplePeople, rule)
    const balanced =
        allocations.length > 0 &&
        allocations.every((a) => a.treatment.filter((id) => "ABCD".includes(id)).length === 2)
    if (!balanced) return "unbalanced"
    return allocations.length === 36 ? "restricted-randomization" : "fixed-balanced"
}
