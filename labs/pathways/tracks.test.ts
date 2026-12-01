import { expect, test } from "bun:test"
import { checkTrack, type Track, tracks } from "./tracks"

test("every track ships: short titles, no method names, live steps cited", () => {
    for (const track of tracks)
        expect({ track: track.id, problems: checkTrack(track) }).toEqual({
            track: track.id,
            problems: []
        })
})

test("track ids are unique and each has at least three steps", () => {
    expect(new Set(tracks.map(({ id }) => id)).size).toBe(tracks.length)
    for (const track of tracks) expect(track.steps.length).toBeGreaterThanOrEqual(3)
})

test("a tile that names its method is refused", () => {
    const leaky: Track = {
        id: "leaky",
        field: "Voting theory",
        summary: "Find out what makes a vote fair.",
        steps: [
            {
                id: "a",
                title: "Try a Borda count",
                situation: "Seven friends.",
                lab: { kind: "soon" },
                idea: "Borda count"
            }
        ]
    }
    expect(checkTrack(leaky)).toEqual([{ step: "a", kind: "names-the-idea" }])
})

test("a live step needs a source", () => {
    const uncited: Track = {
        id: "uncited",
        field: "Scheduling",
        summary: "Find ways to fit tasks into the time you have.",
        steps: [
            {
                id: "a",
                title: "Six dishes, one oven",
                situation: "Dinner is at six.",
                lab: { kind: "live", route: "/labs/cooking" },
                idea: "Critical path"
            }
        ]
    }
    expect(checkTrack(uncited)).toEqual([{ step: "a", kind: "live-without-source" }])
})
