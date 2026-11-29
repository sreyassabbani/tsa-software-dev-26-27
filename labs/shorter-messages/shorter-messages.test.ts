import { describe, expect, it } from "bun:test"
import { recognize } from "../../engine/recognition"
import { BEAT_BUDGET_MS } from "../../engine/timeline"
import {
    arsenal,
    buildHuffmanCodes,
    compressText,
    createInvention,
    cruxFor,
    families,
    findShortestAmbiguity,
    firstEra,
    isPrefixFree,
    isUniquelyDecodable,
    open,
    PRESET_TABLES,
    revealFor,
    SAMPLE_COUNTS
} from "./index"

describe("Sardinas–Patterson and Huffman engine", () => {
    it("finds the shortest collision for prefix-colliding codes", () => {
        const witness = findShortestAmbiguity(PRESET_TABLES["short-common"])
        expect(witness).toBeDefined()
        if (witness) {
            expect(witness.bits).toBe("00")
            expect(witness.firstMessage).not.toBe(witness.secondMessage)
        }
    })

    it("distinguishes non-prefix-free uniquely decodable codes from truly ambiguous ones", () => {
        // {A: 0, B: 01} is NOT prefix-free, yet IS uniquely decodable (01 always ends on 1).
        const ud = { A: "0", B: "01" }
        expect(isPrefixFree(ud)).toBe(false)
        expect(isUniquelyDecodable(ud)).toBe(true)
        expect(findShortestAmbiguity(ud)).toBeUndefined()

        // {A: 0, B: 01, C: 10} is NOT uniquely decodable: "AC" (010) == "BA" (010).
        const ambig = { A: "0", B: "01", C: "10" }
        expect(isUniquelyDecodable(ambig)).toBe(false)
        const witness = findShortestAmbiguity(ambig)
        expect(witness?.bits).toBe("010")
    })

    it("fixed-length survives 1844 ambiguity and falls to Huffman in 1952", () => {
        const made = createInvention(PRESET_TABLES.fixed)
        if (made.kind !== "valid") throw new Error(made.reason)
        expect(arsenal.attack(made.invention, firstEra).kind).toBe("survived")
        const f1952 = arsenal.attack(made.invention, 1952)
        expect(f1952.kind).toBe("broken")
        const found = recognize(made.invention, families)
        expect(found.kind === "recognized" && found.family.id).toBe("fixed-length")
    })

    it("Huffman code achieves the minimum bit count and survives every era", () => {
        const optimal = buildHuffmanCodes(SAMPLE_COUNTS)
        const made = createInvention(optimal)
        if (made.kind !== "valid") throw new Error(made.reason)
        expect(made.invention.prefixFree).toBe(true)
        expect(made.invention.totalBits).toBe(made.invention.optimalBits)
        expect(arsenal.attack(made.invention, 1952).kind).toBe("survived")
        const found = recognize(made.invention, families)
        expect(found.kind === "recognized" && found.family.id).toBe("huffman")
    })

    it("compresses arbitrary text below 8-bit ASCII and keeps beat timelines within budget", () => {
        const res = compressText("banana bandana banana bandana")
        expect(res.huffmanBits).toBeLessThan(res.rawBits)
        expect(open.totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.open)

        const broken = arsenal.attack(
            (
                createInvention(PRESET_TABLES["short-common"]) as {
                    kind: "valid"
                    invention: import("./index").CompressionInvention
                }
            ).invention,
            1953
        )
        if (broken.kind !== "broken") throw new Error("Expected ambiguity break")
        expect(cruxFor(broken.evidence).totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.crux)
        expect(revealFor("huffman", ["E → 01"]).totalMs).toBeLessThanOrEqual(BEAT_BUDGET_MS.reveal)
    })
})
