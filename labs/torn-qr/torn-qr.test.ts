import { describe, expect, it } from "bun:test"
import { recognize } from "../../engine/recognition"
import { BEAT_BUDGET_MS } from "../../engine/timeline"
import {
    ALL_WORDS,
    arsenal,
    type CodeStep,
    createInvention,
    cruxFor,
    decodeWord,
    families,
    firstEra,
    flipBits,
    formatBits,
    measure,
    open,
    revealFor
} from "./index"

function mustBuild(steps: readonly CodeStep[]) {
    const res = createInvention(steps)
    if (res.kind !== "valid") throw new Error(res.reason)
    return res.invention
}

describe("Torn QR Codes engine", () => {
    it("single parity detects a 1-bit flip (ambiguous) and breaks in 1947", () => {
        const inv = mustBuild([{ kind: "check-bit", covers: [0, 1, 2, 3] }])
        expect(inv.minDistance).toBe(2)
        const outcome = arsenal.attack(inv, firstEra)
        expect(outcome.kind).toBe("broken")
        if (outcome.kind === "broken") {
            expect(outcome.evidence.kind).toBe("single-flip")
            expect(outcome.evidence.result).toBe("ambiguous")
        }
        const found = recognize(inv, families)
        expect(found.kind === "recognized" && found.family.id).toBe("single-parity")
    })

    it("2x repetition breaks in 1947, while 3x repetition survives 1947 and breaks in 1960", () => {
        const rep2 = mustBuild([{ kind: "repeat", times: 2 }])
        expect(arsenal.attack(rep2, 1947).kind).toBe("broken")

        const rep3 = mustBuild([{ kind: "repeat", times: 3 }])
        expect(rep3.minDistance).toBe(3)
        expect(arsenal.attack(rep3, 1947).kind).toBe("survived")
        const b1960 = arsenal.attack(rep3, 1960)
        expect(b1960.kind).toBe("broken")
        expect(recognize(rep3, families).kind === "recognized").toBe(true)
    })

    it("recognizes manually built overlapping check bits as Hamming(7,4) by behavior", () => {
        const hamming74 = mustBuild([
            { kind: "check-bit", covers: [0, 1, 3] },
            { kind: "check-bit", covers: [0, 2, 3] },
            { kind: "check-bit", covers: [1, 2, 3] }
        ])
        expect(hamming74.codewordLength).toBe(7)
        expect(hamming74.minDistance).toBe(3)

        // Every single-bit flip across all 16 words decodes back to the exact original word.
        for (const entry of hamming74.codebook) {
            for (let i = 0; i < 7; i++) {
                const decoded = decodeWord(flipBits(entry.codeword, [i]), hamming74.codebook)
                expect(decoded.kind).toBe("decoded")
                if (decoded.kind === "decoded") {
                    expect(formatBits(decoded.word)).toBe(formatBits(entry.word))
                }
            }
        }

        expect(arsenal.attack(hamming74, 1947).kind).toBe("survived")
        const twoBit = arsenal.attack(hamming74, 1960)
        expect(twoBit.kind).toBe("broken")
        if (twoBit.kind === "broken") {
            expect(twoBit.evidence.kind).toBe("double-flip")
            expect(twoBit.evidence.result).toBe("wrong-word")
        }

        const found = recognize(hamming74, families)
        expect(found.kind).toBe("recognized")
        if (found.kind === "recognized") expect(found.family.id).toBe("hamming-7-4")
        expect(measure(hamming74).find((m) => m.id === "overhead")?.value).toBe(1.75)
    })

    it("row-and-column parity survives 1947 at 2.0 bits/bit and 5x repetition survives 1960", () => {
        const grid = mustBuild([{ kind: "grid-parity" }])
        expect(grid.codewordLength).toBe(8)
        expect(grid.minDistance).toBe(3)
        expect(arsenal.attack(grid, 1947).kind).toBe("survived")
        const gridFound = recognize(grid, families)
        expect(gridFound.kind === "recognized" && gridFound.family.id).toBe("grid-parity")

        const rep5 = mustBuild([{ kind: "repeat", times: 5 }])
        expect(rep5.minDistance).toBe(5)
        expect(arsenal.attack(rep5, 1960).kind).toBe("survived")
        expect(ALL_WORDS.length).toBe(16)
    })

    it("keeps open, crux, and reveal timelines within beat budgets", () => {
        expect(open.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.open)
        const inv = mustBuild([{ kind: "check-bit", covers: [0, 1, 2, 3] }])
        const broken = arsenal.attack(inv, 1947)
        if (broken.kind !== "broken") throw new Error("Expected break")
        const crux = cruxFor(broken.evidence)
        expect(crux.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.crux)
        const rev = revealFor("hamming-7-4", ["4 data + 3 check bits"])
        expect(rev.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.reveal)
    })
})
