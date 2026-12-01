import { assign } from "./assignment"
import { evaluate } from "./evaluate"
import { coupe, fisher } from "./history"
import type { TreatmentRule } from "./rule-create"
import { samplePeople } from "./sample"

export function runBranch(rule: TreatmentRule, branch: "crops" | "pages", seed = 0) {
    const [low, high, effect] = branch === "crops" ? [4, 10, 2] : [3, 9, 1]
    const people = samplePeople.map((p, i) => ({ id: p.id, category: i < 4 ? "lower" : "higher" }))
    const outcomes = Object.fromEntries(
        people.map((p, i) => {
            const usual = i < 4 ? low : high
            return [p.id, { usual, treatment: usual + effect }]
        })
    )
    const assignment = assign(people, rule, seed)
    return {
        label: `Sample data: ${branch}`,
        source: branch === "crops" ? fisher : coupe,
        people,
        assignment,
        result: assignment.kind === "assigned" ? evaluate(assignment, outcomes) : undefined
    }
}
