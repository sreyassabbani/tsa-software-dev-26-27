import { describe, expect, test } from "bun:test"
import { branches } from "./branches"
import { built } from "./built"
import { checkPathway, type Pathway, pathways } from "./index"

const source = { label: "Borda (1781)", url: "https://example.org/borda", checked: "read" } as const

const door: Pathway = {
    id: "friends-dinner",
    door: { place: "Friends", problem: "Five friends, four restaurants, and nobody agrees." },
    lab: { kind: "built", route: "/labs/fair-elections" },
    idea: "Borda count",
    ideaSource: source,
    stage: "door-only"
}

describe("checkPathway", () => {
    test("accepts a plain door", () => {
        expect(checkPathway(door)).toEqual([])
    })

    test("a door may not name the method it leads to", () => {
        const named = {
            ...door,
            door: { ...door.door, problem: "Pick a place with a Borda vote." }
        }
        expect(checkPathway(named)).toContain("door-names-the-idea")
    })

    test("a complete pathway needs at least two branches", () => {
        const branch = {
            place: "Skating",
            problem: "Nine judges rank six skaters.",
            sameMethod: "Same ballots.",
            source
        }
        expect(checkPathway({ ...door, stage: "complete", branches: [branch] })).toContain(
            "too-few-branches"
        )
        expect(checkPathway({ ...door, stage: "complete", branches: [branch, branch] })).toEqual([])
    })

    test("sources must be https links", () => {
        expect(checkPathway({ ...door, ideaSource: { ...source, url: "http://x" } })).toContain(
            "bad-url"
        )
    })
})

describe("shipped pathways", () => {
    test("every pathway passes its checks", () => {
        for (const pathway of pathways)
            expect([pathway.id, checkPathway(pathway)]).toEqual([pathway.id, []])
    })

    test("ids are unique", () => {
        const ids = pathways.map((pathway) => pathway.id)
        expect(new Set(ids).size).toBe(ids.length)
    })

    test("every branch list belongs to a built door", () => {
        const ids = new Set(built.map((pathway) => pathway.id))
        for (const id of Object.keys(branches)) expect(ids.has(id)).toBe(true)
    })
})
