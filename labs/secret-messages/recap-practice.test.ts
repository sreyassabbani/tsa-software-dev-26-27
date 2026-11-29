import { describe, expect, it } from "bun:test"
import {
    draftBadges,
    type RecapDecision,
    readRecapPractice,
    recapEditions,
    recordRecapDecision
} from "./recap-practice"
import { readStory } from "./story"

const share = { kind: "share", badges: draftBadges, reason: "I checked the original." } as const
const omit = { kind: "leave-out", reason: "I noticed a repeated symbol." } as const

describe("recap practice", () => {
    it("changes the inference when only the public symbol changes", () => {
        const [match, different] = recapEditions.map((badge) => readStory(draftBadges, badge))
        expect(match?.linkedLines.map(({ speaker }) => speaker)).toEqual([1, 1])
        expect(different?.linkedLines).toEqual([])
        expect(readStory(["✿", "☂"], recapEditions[0]).linkedLines).toEqual([])
        expect(readStory(["☄", "☄"], recapEditions[0]).speakersDistinct).toBe(false)
    })

    it("retains the first decision for each edition and never skips an edition", () => {
        expect(recordRecapDecision(undefined, 1, share)).toBeUndefined()
        const first = recordRecapDecision(undefined, 0, omit)
        expect(recordRecapDecision(first, 0, share)).toBe(first)
        const second = recordRecapDecision(first, 1, share)
        expect(second).toEqual([omit, share])
        expect(recordRecapDecision(second, 1, omit)).toBe(second)
    })

    it("accepts completed decisions and rejects malformed or blank replies", () => {
        const decision: RecapDecision = { ...omit, reason: "   " }
        expect(recordRecapDecision(undefined, 0, decision)).toBeUndefined()
        expect(readRecapPractice([omit])).toEqual([omit])
        expect(readRecapPractice([omit, share])).toEqual([omit, share])
        for (const malformed of [
            null,
            [],
            [share, omit, omit],
            [decision],
            [{ ...share, badges: ["✿", "?"] }]
        ]) {
            expect(readRecapPractice(malformed)).toBeUndefined()
        }
    })
})
