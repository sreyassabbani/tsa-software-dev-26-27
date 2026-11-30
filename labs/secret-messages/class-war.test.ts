import { describe, expect, test } from "bun:test"
import { runCipherWar } from "./class-war"
import { fixed, keyword, randomKey, rule } from "./rule.fixtures"

describe("class cipher war", () => {
    test("ranks each rule by the earliest era that broke it", () => {
        const results = runCipherWar([
            { id: "shift", name: "Group A · Shift 3", rule: rule(fixed(3)) },
            { id: "lemon", name: "Group B · LEMON", rule: rule(keyword("LEMON")) },
            { id: "autokey", name: "Group C · Key+Msg", rule: rule(keyword("KEY", "message")) },
            { id: "pad", name: "Group D · Random key", rule: rule(randomKey) }
        ])
        expect(results.map((r) => r.id)).toEqual(["pad", "autokey", "lemon", "shift"])
        expect(results[0]?.survivedEveryEra).toBe(true)
        expect(results[1]?.brokenIn).toBe(1925)
        expect(results[2]?.brokenIn).toBe(1863)
        expect(results[3]?.brokenIn).toBe(873)
    })
})
