import { describe, expect, test } from "bun:test"
import { recognize } from "../../engine/recognition"
import {
    arsenal,
    createInvention,
    createRankRule,
    cruxFor,
    families,
    firstEra,
    open,
    spamRingWeb
} from "./index"

describe("Ranking the Web engine", () => {
    test("raw link counting is beaten by the spam ring in 1998", () => {
        const made = createRankRule({ linkWeight: "each-link-one", randomJump: false })
        if (made.kind !== "valid") throw new Error("expected valid rule")
        const out = arsenal.attack(createInvention(made.rule), firstEra)
        expect(out.kind).toBe("broken")
        if (out.kind !== "broken") return
        expect(out.evidence.kind).toBe("spam-ring")
        expect(spamRingWeb.spamPages).toContain(out.evidence.winner)
        // Regression: the caption said "Three fake pages" while the ring had four.
        const fakes = spamRingWeb.spamPages.filter((page) => page !== out.evidence.winner)
        const caption = cruxFor(out.evidence).scenes[0]?.caption
        expect(caption).toBe(`${fakes.length} fake pages all pointed at ${out.evidence.winner}.`)
        expect(fakes.every((page) => spamRingWeb.links[page]?.includes(out.evidence.winner))).toBe(
            true
        )
    })

    test("splitting votes without random jumps falls into the closed-loop trap", () => {
        const made = createRankRule({ linkWeight: "split-sender", randomJump: false })
        if (made.kind !== "valid") throw new Error("expected valid rule")
        const out = arsenal.attack(createInvention(made.rule), firstEra)
        expect(out.kind).toBe("broken")
        if (out.kind !== "broken") return
        expect(out.evidence.kind).toBe("closed-loop")
    })

    test("splitting votes with random jumps survives both attacks and matches PageRank", () => {
        const made = createRankRule({ linkWeight: "split-sender", randomJump: true })
        if (made.kind !== "valid") throw new Error("expected valid rule")
        const inv = createInvention(made.rule)
        expect(inv.sampleRanking[0]?.page).toBe("Library")
        expect(arsenal.attack(inv, 2026).kind).toBe("survived")
        expect(recognize(inv, families)).toMatchObject({ family: { id: "weighted-jump" } })
    })

    test("never mentions PageRank, Page, Brin, or damping before the reveal", () => {
        const banned = ["pagerank", "brin", "damping", "random surfer"]
        const text = JSON.stringify({
            open,
            techniques: arsenal.techniques.map((t) => t.name),
            crux: cruxFor({ kind: "spam-ring", graph: spamRingWeb, ranking: [], winner: "Target" })
        }).toLowerCase()
        for (const term of banned) expect(text).not.toContain(term)
    })
})
