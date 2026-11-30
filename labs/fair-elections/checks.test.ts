import { describe, expect, it } from "bun:test"
import { arsenal } from "./arsenal"
import { checkFromObjection, runChecks } from "./checks"
import { createInvention } from "./index"
import { knownRules } from "./known-rules"

describe("pinned checks", () => {
    it("replays each kind of objection and keeps its evidence", () => {
        for (const [rule, kind] of [
            [knownRules.plurality, "condorcet-failure"],
            [knownRules.condorcet, "spoiler"]
        ] as const) {
            const attack = arsenal.attack(createInvention(rule), 1951)
            if (attack.kind !== "broken") throw new Error("expected an objection")
            expect(attack.evidence.kind).toBe(kind)
            const check = checkFromObjection(attack.evidence)
            const result = runChecks(rule, [check])[0]
            expect(result?.kind).toBe(kind)
            expect(result?.passed).toBe(false)
            expect(result?.check.election).toEqual(attack.evidence.election)
        }
    })
    it("passes the original check after a repair", () => {
        const attack = arsenal.attack(createInvention(knownRules.plurality), 1785)
        if (attack.kind !== "broken") throw new Error("expected an objection")
        const check = checkFromObjection(attack.evidence)
        expect(runChecks(knownRules.plurality, [check])[0]?.passed).toBe(false)
        expect(runChecks(knownRules.condorcet, [check])[0]?.passed).toBe(true)
    })
})
