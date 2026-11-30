import { describe, expect, it } from "bun:test"
import { recognize } from "../../engine/recognition"
import { BEAT_BUDGET_MS } from "../../engine/timeline"
import {
    arsenal,
    createInvention,
    cruxFor,
    decodeWord,
    describeQrRule,
    families,
    firstEra,
    flipBits,
    formatBits,
    measure,
    open,
    type QrRule,
    revealFor,
    revealSources
} from "./index"
import { check, extend, repeat, resend, rule, table, threeChecks } from "./rule.fixtures"
import { allMessages, checkOnes } from "./table"

function mustBuild(made: QrRule) {
    const res = createInvention(made)
    if (res.kind !== "valid") throw new Error(res.reason)
    return res.invention
}

const familyOf = (made: QrRule) => {
    const found = recognize(mustBuild(made), families)
    return found.kind === "recognized" ? found.family.id : "unknown"
}

describe("Torn QR Codes engine", () => {
    it("single parity detects a 1-bit flip (ambiguous) and breaks in 1947", () => {
        const inv = mustBuild(extend(check([0, 1, 2, 3])))
        expect(inv.minDistance).toBe(2)
        const outcome = arsenal.attack(inv, firstEra)
        expect(outcome.kind).toBe("broken")
        if (outcome.kind === "broken") {
            expect(outcome.evidence.kind).toBe("single-flip")
            expect(outcome.evidence.result).toBe("ambiguous")
        }
    })

    it("2x repetition breaks in 1947, while 3x repetition survives 1947 and breaks in 1960", () => {
        const rep2 = mustBuild(extend(repeat(2)))
        expect(arsenal.attack(rep2, 1947).kind).toBe("broken")

        const rep3 = mustBuild(extend(repeat(3)))
        expect(rep3.minDistance).toBe(3)
        expect(arsenal.attack(rep3, 1947).kind).toBe("survived")
        expect(arsenal.attack(rep3, 1960).kind).toBe("broken")
    })

    it("names each historical code however the new grammar builds it", () => {
        expect(familyOf(extend(check([0, 1, 2, 3])))).toBe("single-parity")
        // "Is the number of 1s even" is the same code with the new bit turned over.
        expect(familyOf(extend(check([0, 1, 2, 3], "even")))).toBe("single-parity")
        expect(familyOf(extend(table(...checkOnes([0, 1, 2, 3], "odd"))))).toBe("single-parity")
        expect(familyOf(extend(...threeChecks))).toBe("hamming-7-4")
        // The same code with the check bits sent first.
        const copies = [0, 1, 2, 3].map((i) => check([i]))
        expect(familyOf(rule("empty", ...threeChecks, ...copies))).toBe("hamming-7-4")
        expect(familyOf(extend({ kind: "grid-parity" }))).toBe("grid-parity")
        const square = [check([0, 1]), check([2, 3]), check([0, 2]), check([1, 3])]
        expect(familyOf(extend(...square))).toBe("grid-parity")
        for (const made of [repeat(3), resend(3), resend(3, "backwards")]) {
            expect(familyOf(extend(made))).toBe("repetition-3")
        }
        for (const made of [repeat(5), resend(5)]) {
            expect(familyOf(extend(made))).toBe("repetition-5")
        }
        expect(familyOf(extend(resend(2)))).toBe("unknown")
        expect(familyOf(extend())).toBe("unknown")
    })

    it("gives no name to a code that only has the same length and strength", () => {
        // Twelve bits that always fix one flip, but not three copies of each bit.
        const twelve = extend(...threeChecks, ...threeChecks, check([0]), check([1]))
        expect(mustBuild(twelve).codewordLength).toBe(12)
        expect(mustBuild(twelve).minDistance).toBeGreaterThanOrEqual(3)
        expect(familyOf(twelve)).toBe("unknown")
        // Eight bits that fix one flip without the square.
        const eight = extend(...threeChecks, check([0]))
        expect(mustBuild(eight).minDistance).toBe(3)
        expect(familyOf(eight)).toBe("unknown")
        // Copies sent upside down are not copies.
        const upsideDown = [0, 1, 2, 3].flatMap((i) => [check([i], "even"), check([i], "even")])
        expect(familyOf(extend(...upsideDown))).toBe("unknown")
        // Five bits that can be told apart, with none of the message among them.
        const mixed = [check([0, 1]), check([1, 2]), check([2, 3]), check([3]), check([0])]
        expect(familyOf(rule("empty", ...mixed))).toBe("unknown")
    })

    it("fixes every single flip of the three overlapping check bits, and no pair", () => {
        const code = mustBuild(extend(...threeChecks))
        for (const entry of code.codebook) {
            for (let i = 0; i < 7; i++) {
                const decoded = decodeWord(flipBits(entry.codeword, [i]), code.codebook)
                expect(decoded.kind).toBe("decoded")
                if (decoded.kind === "decoded") {
                    expect(formatBits(decoded.word)).toBe(formatBits(entry.word))
                }
            }
        }
        expect(arsenal.attack(code, 1947).kind).toBe("survived")
        const twoBit = arsenal.attack(code, 1960)
        expect(twoBit.kind === "broken" && twoBit.evidence.result).toBe("wrong-word")
        expect(measure(code).find((m) => m.id === "overhead")?.value).toBe(1.75)
    })

    it("lets five copies survive both attacks", () => {
        const rep5 = mustBuild(extend(repeat(5)))
        expect(rep5.minDistance).toBe(5)
        expect(arsenal.attack(rep5, 1960).kind).toBe("survived")
    })

    it("refuses to attack a rule the friend can't read", () => {
        const made = createInvention(rule("empty", check([0, 1, 2, 3])))
        expect(made.kind).toBe("invalid")
        expect(allMessages).toHaveLength(16)
    })

    it("keeps open, crux, and reveal timelines within beat budgets", () => {
        expect(open.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.open)
        const broken = arsenal.attack(mustBuild(extend(check([0, 1, 2, 3]))), 1947)
        if (broken.kind !== "broken") throw new Error("Expected break")
        expect(cruxFor(broken.evidence).totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.crux)
        const rev = revealFor("hamming-7-4", ["4 data + 3 check bits"])
        expect(rev.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.reveal)
    })

    it("names no method or inventor of a defense before the reveal", () => {
        const flip = (made: QrRule, era: number) => {
            const outcome = arsenal.attack(mustBuild(made), era)
            if (outcome.kind !== "broken") throw new Error("Expected break")
            return outcome.evidence
        }
        const crux = [
            flip(extend(check([0, 1, 2, 3])), 1947),
            flip(extend(repeat(3)), 1960)
        ].flatMap((evidence) => cruxFor(evidence).scenes)
        const seen = [...open.scenes, ...crux].map(
            (s) => `${s.caption} ${JSON.stringify(s.visual)}`
        )
        for (const t of arsenal.techniques) seen.push(t.name, t.by, t.when ?? String(t.year))
        const rules = [extend(repeat(3)), extend(resend(2, "backwards")), extend(...threeChecks)]
        for (const made of rules) seen.push(...describeQrRule(made))
        const names = families.flatMap((f) => [f.name, f.by])
        const terms = /hamming|reed|solomon|parity|repetition|redundancy|majority|checksum/i
        for (const text of seen) {
            expect(text).not.toMatch(terms)
            for (const name of names) expect(text).not.toContain(name)
        }
    })

    it("gives every reveal a source, and every family one too", () => {
        for (const family of families) expect(family.source).toMatch(/^https:\/\//)
        for (const family of families) {
            expect(revealSources(family.id).length).toBeGreaterThan(0)
            for (const url of revealSources(family.id)) expect(url).toMatch(/^https:\/\//)
        }
    })
})
