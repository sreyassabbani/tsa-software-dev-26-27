import { describe, expect, it } from "bun:test"
import { MIXED_CHALLENGES, scoreMixedRun, TOOL_OPTIONS, type ToolChoice } from "./challenges"

describe("cross-lab mixed challenges", () => {
    it("covers all four labs plus honest 'none fits' cases", () => {
        const represented = new Set(MIXED_CHALLENGES.map((c) => c.correct))
        expect(represented.has("secret-messages")).toBe(true)
        expect(represented.has("torn-qr")).toBe(true)
        expect(represented.has("shorter-messages")).toBe(true)
        expect(represented.has("fair-elections")).toBe(true)
        expect(represented.has("none")).toBe(true)
        expect(TOOL_OPTIONS.length).toBe(5)
    })

    it("scores partial and full runs with honest raw counts", () => {
        expect(scoreMixedRun({})).toEqual({
            correct: 0,
            answered: 0,
            total: MIXED_CHALLENGES.length
        })

        const allRight: Record<string, ToolChoice> = {}
        for (const item of MIXED_CHALLENGES) allRight[item.id] = item.correct
        expect(scoreMixedRun(allRight)).toEqual({
            correct: MIXED_CHALLENGES.length,
            answered: MIXED_CHALLENGES.length,
            total: MIXED_CHALLENGES.length
        })
    })
})
