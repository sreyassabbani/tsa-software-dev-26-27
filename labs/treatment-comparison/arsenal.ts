import { createArsenal, type Technique } from "../../engine/adversary"
import { type Check, checks, runCheck } from "./checks"
import { fisher, lind, mrc } from "./history"
import type { TreatmentRule } from "./rule-create"

export type TreatmentEvidence = {
    readonly check: Check
    readonly result: ReturnType<typeof runCheck>
}
function technique(
    id: string,
    facts: typeof lind | typeof fisher | typeof mrc,
    cases: readonly Check[]
): Technique<TreatmentRule, TreatmentEvidence> {
    return {
        ...facts,
        id,
        name: "Compare the groups",
        attempt(rule) {
            for (const check of cases) {
                const result = runCheck(rule, check)
                if (result.kind === "invalid" || !result.passed)
                    return { kind: "broke", evidence: { check, result } }
            }
            return { kind: "held" }
        }
    }
}
export const arsenal = createArsenal([
    technique("comparison", lind, checks.slice(0, 1)),
    technique("field-groups", fisher, checks.slice(1, 2)),
    technique("separate-groups", mrc, checks.slice(2))
])
