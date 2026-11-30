import { describe, expect, it } from "bun:test"
import { createMessage, telegram } from "./index"
import { inventFromSteps } from "./legacy-steps.fixtures"

function mustMessage() {
    const parsed = createMessage(telegram.text)
    if (parsed.kind !== "valid") throw new Error("Expected valid telegram message")
    return parsed.message
}

describe("one-time pad reuse protection across messages", () => {
    it("allows a fresh pad for a second message and rejects reusing the first pad", () => {
        const message = mustMessage()
        const length = message.letters.length
        const padA = "A".repeat(length)
        const padB = "B".repeat(length)

        const first = inventFromSteps(message, [{ kind: "one-time-pad", key: padA }])
        expect(first.kind).toBe("valid")
        if (first.kind !== "valid") return
        expect(first.usedPadKeys).toContain(padA)

        const secondFresh = inventFromSteps(message, [{ kind: "one-time-pad", key: padB }], {
            usedPadKeys: first.usedPadKeys
        })
        expect(secondFresh.kind).toBe("valid")
        if (secondFresh.kind === "valid") {
            expect(secondFresh.usedPadKeys).toEqual([padA, padB])
        }

        const reused = inventFromSteps(message, [{ kind: "one-time-pad", key: padA }], {
            usedPadKeys: first.usedPadKeys
        })
        expect(reused).toEqual({
            kind: "invalid",
            reason: "Those random letters have been used before. They can’t be used twice.",
            stepIndex: 0
        })
    })
})
