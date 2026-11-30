import { describe, expect, test } from "bun:test"
import { arsenal, createInvention, createMatchRule, cruxFor, open } from "./index"

const BANNED = [
    "gale",
    "shapley",
    "deferred acceptance",
    "boston",
    "serial dictatorship",
    "stable matching"
]

function assertNoBannedNames(value: unknown) {
    const text = JSON.stringify(value).toLowerCase()
    for (const term of BANNED) expect(text).not.toContain(term)
}

describe("no historical method names before the reveal in School Match", () => {
    test("opening, attacks, and crux scenes never leak method names", () => {
        assertNoBannedNames(open)
        for (const tech of arsenal.techniques) {
            assertNoBannedNames({ name: tech.name })
        }
        const locked = createMatchRule({ proposer: "students", seats: "locked" })
        if (locked.kind !== "valid") throw new Error("expected valid")
        const out = arsenal.attack(createInvention(locked.rule), 1962)
        if (out.kind === "broken") assertNoBannedNames(cruxFor(out.evidence))
    })
})
