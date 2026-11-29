import { describe, expect, it } from "bun:test"
import { recognize } from "../../engine/recognition"
import { BEAT_BUDGET_MS } from "../../engine/timeline"
import {
    arsenal,
    BURLINGTON_FINALISTS,
    condorcetWinner,
    createInvention,
    cruxFor,
    evaluateRule,
    families,
    firstEra,
    open,
    revealFor
} from "./index"

describe("Fair Elections engine", () => {
    it("produces three different winners on Burlington 2009 (Wright, Kiss, Montroll)", () => {
        expect(evaluateRule(BURLINGTON_FINALISTS, { kind: "plurality" }).winner).toBe("Kurt Wright")
        expect(evaluateRule(BURLINGTON_FINALISTS, { kind: "irv" }).winner).toBe("Bob Kiss")
        expect(evaluateRule(BURLINGTON_FINALISTS, { kind: "condorcet" }).winner).toBe(
            "Andy Montroll"
        )
        expect(condorcetWinner(BURLINGTON_FINALISTS)).toBe("Andy Montroll")
    })

    it("recognizes weighted Borda [1, 0, 0] as Plurality by behavior", () => {
        const inv = createInvention({ kind: "borda", weights: [1, 0, 0] })
        const found = recognize(inv, families)
        expect(found.kind === "recognized" && found.family.id).toBe("plurality")
    })

    it("breaks plurality, Borda, and IRV in 1785; Condorcet survives 1785 and falls to Arrow in 1951", () => {
        expect(arsenal.attack(createInvention({ kind: "plurality" }), firstEra).kind).toBe("broken")
        expect(
            arsenal.attack(createInvention({ kind: "borda", weights: [2, 1, 0] }), firstEra).kind
        ).toBe("broken")
        expect(arsenal.attack(createInvention({ kind: "irv" }), firstEra).kind).toBe("broken")

        const condInv = createInvention({ kind: "condorcet" })
        expect(arsenal.attack(condInv, firstEra).kind).toBe("survived")
        const arrowBreak = arsenal.attack(condInv, 1951)
        expect(arrowBreak.kind).toBe("broken")
        if (arrowBreak.kind === "broken") {
            expect(arrowBreak.evidence.kind).toBe("spoiler")
        }
    })

    it("keeps open, crux, and reveal timelines within beat budgets", () => {
        expect(open.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.open)
        const b1 = arsenal.attack(createInvention({ kind: "irv" }), 1785)
        if (b1.kind !== "broken") throw new Error("Expected IRV Condorcet break")
        expect(cruxFor(b1.evidence).totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.crux)
        const b2 = arsenal.attack(createInvention({ kind: "condorcet" }), 1951)
        if (b2.kind !== "broken") throw new Error("Expected Condorcet spoiler break")
        expect(cruxFor(b2.evidence).totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.crux)
        expect(revealFor("condorcet", ["Head-to-head matchups"]).totalMs).toBeLessThanOrEqual(
            BEAT_BUDGET_MS.reveal
        )
    })
})
