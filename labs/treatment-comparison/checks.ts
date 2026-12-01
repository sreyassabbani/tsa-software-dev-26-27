import { assign, type Person } from "./assignment"
import { evaluate, type Outcomes } from "./evaluate"
import type { TreatmentRule } from "./rule-create"
import { sampleOrder, sampleOutcomes, samplePeople } from "./sample"

export type Check = {
    readonly people: readonly Person[]
    readonly outcomes: Outcomes
    readonly label: string
}
export const checks = [
    {
        people: sampleOrder("EFGHABCD"),
        outcomes: sampleOutcomes(0),
        label: "Sample data: longer waits arrive first"
    },
    {
        people: sampleOrder("EAFB GCHD".replaceAll(" ", "")),
        outcomes: sampleOutcomes(0),
        label: "Sample data: alternating waits"
    },
    {
        people: sampleOrder("ABCDEFGH"),
        outcomes: sampleOutcomes(1),
        label: "Sample data: shorter waits arrive first"
    }
] as const satisfies readonly Check[]

function subsets<T>(items: readonly T[], count: number): T[][] {
    if (count === 0) return [[]]
    if (items.length < count) return []
    const [first, ...rest] = items
    if (first === undefined) return []
    return [...subsets(rest, count - 1).map((s) => [first, ...s]), ...subsets(rest, count)]
}

/** Exact uniform support under a shuffle; deterministic rules have one allocation. */
export function support(people: readonly Person[], rule: TreatmentRule, seed = 0) {
    const assigned = assign(people, rule, seed)
    if (assigned.kind === "invalid") return []
    if (rule.order !== "shuffle") return [assigned]
    const groups = new Map<string, Person[]>()
    for (const person of people) {
        const key = rule.separate ? person.category : ""
        groups.set(key, [...(groups.get(key) ?? []), person])
    }
    let choices: string[][] = [[]]
    for (const group of groups.values()) {
        const n = rule.positions.filter((p) => p < group.length).length
        choices = choices.flatMap((prior) =>
            subsets(
                group.map((p) => p.id),
                n
            ).map((s) => [...prior, ...s])
        )
    }
    return choices.map((ids) => ({
        kind: "assigned" as const,
        treatment: ids,
        usual: people.filter((p) => !ids.includes(p.id)).map((p) => p.id)
    }))
}

export function runCheck(rule: TreatmentRule, check: Check, seed = 0) {
    const allocations = support(check.people, rule, seed)
    if (!allocations.length) return { kind: "invalid" as const }
    const results = allocations.map((a) => evaluate(a, check.outcomes))
    const expectedSquaredError =
        results.reduce((s, r) => s + (r.estimate - r.trueDifference) ** 2, 0) / results.length
    let witnessSeed = seed
    let witness = assign(check.people, rule, witnessSeed)
    if (rule.order === "shuffle" && expectedSquaredError > 0) {
        while (
            witnessSeed < seed + 10000 &&
            (witness.kind !== "assigned" ||
                evaluate(witness, check.outcomes).estimate ===
                    evaluate(witness, check.outcomes).trueDifference)
        ) {
            witness = assign(check.people, rule, ++witnessSeed)
        }
    }
    return {
        kind: "checked" as const,
        check,
        expectedSquaredError,
        passed: expectedSquaredError === 0,
        witnessSeed,
        witness,
        supportSize: allocations.length
    }
}
export function rerun(rule: TreatmentRule, cases: readonly Check[] = checks, seed = 0) {
    return cases.map((check) => runCheck(rule, check, seed))
}
export { samplePeople }
