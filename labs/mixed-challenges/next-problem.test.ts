import { describe, expect, test } from "bun:test"
import { collectObservations, suggestNextProblem } from "./next-problem"

const recapDistinguished = [
    {
        kind: "share",
        badges: ["✿", "☂"],
        reason: "Replaced the public comet badge from edition 1."
    },
    {
        kind: "share",
        badges: ["✿", "☄"],
        reason: "Kept badges in edition 2 since knight wasn't in the draft."
    }
] as const

const recapUniform = [
    { kind: "leave-out", reason: "Left out both times to be safe." },
    { kind: "leave-out", reason: "Left out again." }
] as const

const festivalDistinguished = {
    entries: [
        { code: "P19", sendPrivately: true },
        { code: "P42", sendPrivately: false }
    ],
    reason: "Replaced P17 because Jae was listed under P17, and kept P42."
} as const

const festivalUniform = {
    entries: [
        { code: "", sendPrivately: false },
        { code: "", sendPrivately: false }
    ],
    reason: "Left both off."
} as const

describe("evidence-based next-problem suggestion", () => {
    test("returns nothing when fewer than two separate attempts exist", () => {
        expect(suggestNextProblem({})).toBeUndefined()
        expect(suggestNextProblem({ recapPractice: recapUniform as never })).toBeUndefined()
        expect(suggestNextProblem({ festival: festivalDistinguished as never })).toBeUndefined()
    })

    test("returns nothing when two attempts disagree instead of corroborating", () => {
        const obs = collectObservations({
            recapPractice: recapUniform as never,
            festival: festivalDistinguished as never
        })
        expect(obs).toHaveLength(2)
        expect(
            suggestNextProblem({
                recapPractice: recapUniform as never,
                festival: festivalDistinguished as never
            })
        ).toBeUndefined()
    })

    test("suggests a contrasting case when two separate attempts apply the same blanket move", () => {
        const suggestion = suggestNextProblem({
            recapPractice: recapUniform as never,
            festival: festivalUniform as never
        })
        expect(suggestion?.kind).toBe("applied-uniformly")
        expect(suggestion?.observations).toHaveLength(2)
        expect(suggestion?.to).toBe("/mix")
    })

    test("suggests a fresh domain when two separate attempts distinguish the prior record", () => {
        const suggestion = suggestNextProblem({
            recapPractice: recapDistinguished as never,
            festival: festivalDistinguished as never
        })
        expect(suggestion?.kind).toBe("distinguished-clue")
        expect(suggestion?.observations).toHaveLength(2)
        expect(suggestion?.to).toBe("/labs/fair-elections")
    })
})
