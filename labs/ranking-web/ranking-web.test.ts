import { describe, expect, test } from "bun:test"
import { recognize } from "../../engine/recognition"
import {
    arsenal,
    createInvention,
    createRankRule,
    cruxFor,
    evaluateCase,
    families,
    firstEra,
    mergeRankReadings,
    ncaa2024Web,
    open,
    rankFrames,
    rankPages,
    rerunCases,
    sampleWeb,
    spamRingWeb,
    trapWeb,
    webCaseFor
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

    test("trace final frame matches rankPages across every web and rule", () => {
        const rules = [
            { linkWeight: "each-link-one", randomJump: false },
            { linkWeight: "split-sender", randomJump: false },
            { linkWeight: "split-sender", randomJump: true }
        ] as const
        for (const graph of [sampleWeb, spamRingWeb, trapWeb, ncaa2024Web]) {
            for (const rule of rules) {
                const frames = rankFrames(graph, rule)
                expect(frames.length).toBeGreaterThanOrEqual(2)
                expect(frames.at(-1)?.scores).toEqual(rankPages(graph, rule))
            }
        }
    })

    test("rerunning earlier cases shows spam-ring fixed before trap holds", () => {
        const unweighted = { linkWeight: "each-link-one", randomJump: false } as const
        expect(evaluateCase(webCaseFor("spam-ring"), unweighted).passed).toBe(false)

        const noJump = { linkWeight: "split-sender", randomJump: false } as const
        const mid = rerunCases(noJump, ["sample", "spam-ring", "closed-loop"])
        expect(mid.map((c) => c.passed)).toEqual([true, true, false])

        const full = { linkWeight: "split-sender", randomJump: true } as const
        const final = rerunCases(full, ["sample", "spam-ring", "closed-loop"])
        expect(final.map((c) => c.passed)).toEqual([true, true, true])
    })

    test("merges readings that ignore random jumps under direct link counting", () => {
        const merged = mergeRankReadings([
            { linkWeight: "each-link-one", randomJump: false },
            { linkWeight: "each-link-one", randomJump: true },
            { linkWeight: "split-sender", randomJump: true }
        ])
        expect(merged).toEqual([
            { linkWeight: "each-link-one", randomJump: false },
            { linkWeight: "split-sender", randomJump: true }
        ])
    })

    test("2024 NCAA tournament graph puts UConn #1 and Purdue #2 under full rule", () => {
        const ranking = rankPages(ncaa2024Web, { linkWeight: "split-sender", randomJump: true })
        expect(ranking[0]?.page).toBe("UConn")
        expect(ranking[1]?.page).toBe("Purdue")
    })
})
