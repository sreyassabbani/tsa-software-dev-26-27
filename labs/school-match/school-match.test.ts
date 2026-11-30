import { describe, expect, test } from "bun:test"
import { recognize } from "../../engine/recognition"
import {
    arsenal,
    blockingPairs,
    createInvention,
    createMatchRule,
    evaluateMatch,
    families,
    firstEra,
    sampleMarket
} from "./index"

describe("Who Gets Which School matching engine", () => {
    test("validates raw matching rules and rejects impossible combinations", () => {
        expect(createMatchRule({ proposer: "one-list", seats: "tentative" }).kind).toBe("invalid")
        expect(createMatchRule({ proposer: "students", seats: "tentative" }).kind).toBe("valid")
    })

    test("immediate locking breaks in 1962 with a concrete blocking pair", () => {
        const made = createMatchRule({ proposer: "students", seats: "locked" })
        if (made.kind !== "valid") throw new Error("expected valid rule")
        const inv = createInvention(made.rule)
        const outcome = arsenal.attack(inv, firstEra)
        expect(outcome.kind).toBe("broken")
        if (outcome.kind !== "broken" || outcome.evidence.kind !== "blocking-pair") return
        expect(blockingPairs(outcome.evidence.market, outcome.evidence.match)).toContainEqual(
            outcome.evidence.pair
        )
    })

    test("school-proposing deferred acceptance passes 1962 then breaks in 2005 on manipulation", () => {
        const made = createMatchRule({ proposer: "schools", seats: "tentative" })
        if (made.kind !== "valid") throw new Error("expected valid rule")
        const inv = createInvention(made.rule)
        expect(arsenal.attack(inv, firstEra).kind).toBe("survived")
        const later = arsenal.attack(inv, 2005)
        expect(later.kind).toBe("broken")
        if (later.kind !== "broken") return
        expect(later.evidence.kind).toBe("manipulation")
    })

    test("student-proposing deferred acceptance has zero blocking pairs and survives 2005", () => {
        const made = createMatchRule({ proposer: "students", seats: "tentative" })
        if (made.kind !== "valid") throw new Error("expected valid rule")
        const inv = createInvention(made.rule)
        expect(blockingPairs(sampleMarket, evaluateMatch(sampleMarket, made.rule))).toEqual([])
        expect(arsenal.attack(inv, 2005).kind).toBe("survived")
        expect(recognize(inv, families)).toMatchObject({ family: { id: "student-deferred" } })
    })
})
