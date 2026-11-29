import { expect, test } from "bun:test"
import { createInventionFromRule, telegram } from "@/labs/secret-messages"
import { randomKey, rule } from "@/labs/secret-messages/rule.fixtures"
import { padsUsedBefore } from "./pad-history"

const padded = rule(randomKey)
const [step] = padded.steps
const sent = step?.kind === "move" && step.amount.kind === "pad" ? step.amount.key : ""

function judgeWith(history: readonly string[]) {
    return createInventionFromRule(telegram, padded, { usedPadKeys: history }).kind
}

// Regression: sending a pad on to 1863 failed with "cannot be used twice" and froze the lab.
test("the same message facing a later era isn't a reuse of its random letters", () => {
    expect(judgeWith(padsUsedBefore([sent], padded, true))).toBe("valid")
})

test("a new message with already-sent random letters is still refused", () => {
    expect(judgeWith(padsUsedBefore([sent], padded, false))).toBe("invalid")
})
