import { createRandom } from "../../engine/random"

/** Only these fields are available while assigning a person. */
export type Person = { readonly id: string; readonly category: string }
export type AssignmentRule = {
    readonly separate: boolean
    readonly order: "arrival" | "reverse" | "shuffle" | "id" | "category"
    /** Zero-based positions chosen within each list. */
    readonly positions: readonly number[]
}

export type Assignment =
    | {
          readonly kind: "assigned"
          readonly treatment: readonly string[]
          readonly usual: readonly string[]
      }
    | { readonly kind: "invalid"; readonly reason: string }

/** Apply steps to visible data only; reject any result with unequal groups. */
export function assign(people: readonly Person[], rule: AssignmentRule, seed: number): Assignment {
    if (
        people.length === 0 ||
        people.length % 2 !== 0 ||
        new Set(people.map((p) => p.id)).size !== people.length
    ) {
        return {
            kind: "invalid",
            reason: "People must have distinct IDs and form two equal groups."
        }
    }
    if (
        !Number.isFinite(seed) ||
        !Array.isArray(rule.positions) ||
        rule.positions.some((position) => !Number.isInteger(position) || position < 0) ||
        new Set(rule.positions).size !== rule.positions.length ||
        typeof rule.separate !== "boolean" ||
        !["arrival", "reverse", "shuffle", "id", "category"].includes(rule.order)
    ) {
        return { kind: "invalid", reason: "Those steps cannot be read." }
    }
    const groups = new Map<string, Person[]>()
    for (const person of people) {
        const key = rule.separate ? person.category : ""
        const group = groups.get(key) ?? []
        group.push(person)
        groups.set(key, group)
    }
    const random = createRandom(seed)
    const treatment = new Set<string>()
    for (const group of groups.values()) {
        const ordered =
            rule.order === "shuffle"
                ? random.shuffle(group)
                : rule.order === "reverse"
                  ? [...group].reverse()
                  : rule.order === "id" || rule.order === "category"
                    ? [...group].sort((a, b) => {
                          const left = a[rule.order as "id" | "category"]
                          const right = b[rule.order as "id" | "category"]
                          return left < right ? -1 : left > right ? 1 : 0
                      })
                    : group
        for (const position of rule.positions) {
            const person = ordered[position]
            if (person) treatment.add(person.id)
        }
    }
    if (treatment.size !== people.length / 2) {
        return { kind: "invalid", reason: "The two groups need the same number of people." }
    }
    return {
        kind: "assigned",
        treatment: people.filter((person) => treatment.has(person.id)).map((person) => person.id),
        usual: people.filter((person) => !treatment.has(person.id)).map((person) => person.id)
    }
}
