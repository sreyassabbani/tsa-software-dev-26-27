import { expect, test } from "bun:test"
import { draftFromDetail, phaseFor } from "./reading-state"

test("keeps distinct failure reasons for the sentence screen", () => {
    expect(phaseFor({ kind: "unavailable", reason: "offline" })).toEqual({
        kind: "could-not-read",
        reason: "offline"
    })
    expect(phaseFor({ kind: "unavailable", reason: "no-model" })).toEqual({
        kind: "could-not-read",
        reason: "no-model"
    })
    expect(phaseFor({ kind: "unsupported" })).toEqual({
        kind: "could-not-read",
        reason: "unsupported"
    })
})

test("carries a known comparison into hand entry without guessing the answer", () => {
    expect(draftFromDetail("nobody-beats-all")).toEqual({
        parts: [{ kind: "one-on-one", need: "all" }],
        tieBreak: ""
    })
    expect(draftFromDetail("tie-break")).toBeUndefined()
    expect(draftFromDetail()).toBeUndefined()
})
