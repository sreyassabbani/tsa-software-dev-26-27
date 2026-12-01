import { createArsenal, type Technique } from "../../engine/adversary"
import { type ClapCheck, type ClapCheckResult, runChecks } from "./checks"
import type { ClapRule } from "./rule"
export const datedChecks: readonly { readonly year: number; readonly check: ClapCheck }[] = [
    { year: 1965, check: { kind: "prefix", beats: 8, claps: 3 } },
    ...[
        [13, 5],
        [12, 5],
        [16, 7]
    ].map(([beats, claps]) => ({
        year: 2003,
        check: { kind: "windows" as const, beats: beats ?? 0, claps: claps ?? 0 }
    }))
]
export function rerunChecks(rule: ClapRule, year: number): readonly ClapCheckResult[] {
    return runChecks(
        rule,
        datedChecks.filter((entry) => entry.year <= year).map((entry) => entry.check)
    )
}
const technique = (year: number): Technique<ClapRule, ClapCheckResult> => ({
    id: `claps-${year}`,
    name: year === 1965 ? "a line check" : "a stretching check",
    by: "Snag",
    year,
    attempt(rule) {
        const failure = rerunChecks(rule, year).find((result) => !result.passed)
        return failure ? { kind: "broke", evidence: failure } : { kind: "held" }
    }
})
export const arsenal = createArsenal([technique(1965), technique(2003)])
