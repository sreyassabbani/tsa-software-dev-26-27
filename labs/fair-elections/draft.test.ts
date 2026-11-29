import { describe, expect, it } from "bun:test"
import { buildDraft, type Draft, type DraftPart, draftOptions, emptyDraft, newPart } from "./draft"
import { createVotingRule } from "./rule-create"

function check(draft: Draft) {
    const built = buildDraft(draft)
    if (built.kind !== "rule") return built.kind
    const made = createVotingRule(built.input)
    return made.kind === "valid" ? made.rule.count.kind : made.detail
}
const draft = (...parts: DraftPart[]): Draft => ({ parts, tieBreak: "alphabetical" })

describe("the step editor's draft", () => {
    it("starts with nothing chosen, so no part is a finished method", () => {
        expect(check(emptyDraft)).toBe("how-to-win")
        for (const { kind } of draftOptions) {
            if (kind === "last-places") continue
            const built = buildDraft(draft(newPart(kind)))
            if (built.kind !== "rule") throw new Error("one part is always used")
            expect(createVotingRule(built.input).kind).toBe("invalid")
        }
    })

    it("asks about each empty box instead of reading it as zero", () => {
        expect(check(draft({ kind: "points", points: ["2", ""] }))).toBe("points")
        expect(check(draft({ kind: "points", points: ["2", "1"] }))).toBe("points")
    })

    it("asks how ties break", () => {
        expect(check({ parts: [newPart("last-places")], tieBreak: "" })).toBe("tie-break")
    })

    it("builds removal rounds from two separate choices", () => {
        const part = { kind: "rounds", remove: "most-last", points: [], until: "" } as const
        expect(check(draft(part))).toBe("stop-when")
        expect(check(draft({ ...part, until: "majority" }))).toBe("rounds")
    })

    it("takes a second part only as the fallback", () => {
        const all = { kind: "one-on-one", need: "all" } as const
        expect(check(draft(all))).toBe("nobody-beats-all")
        expect(check(draft(all, { kind: "last-places" }))).toBe("beats-everyone")
        expect(check(draft({ kind: "last-places" }, all))).toBe("unused-part")
    })
})
