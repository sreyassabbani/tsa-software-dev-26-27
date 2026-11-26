import { expect, test } from "bun:test"
import { createInvention, telegram } from "@/labs/secret-messages"
import { toCipherStep } from "./draft"
import { padsUsedBefore, refreshUsedPadSteps } from "./pad-history"

const length = telegram.letters.length
const padA = "A".repeat(length)
const steps = [{ kind: "one-time-pad", key: padA }] as const

function judgeWith(history: readonly string[]) {
    return createInvention(telegram, steps.map(toCipherStep), { usedPadKeys: history }).kind
}

// Regression: sending a pad on to 1863 failed with "cannot be used twice" and froze the lab.
test("the same message facing a later era isn't a reuse of its pad", () => {
    expect(judgeWith(padsUsedBefore([padA], steps, true))).toBe("valid")
})

test("a new message with an already-sent pad is still refused", () => {
    expect(judgeWith(padsUsedBefore([padA], steps, false))).toBe("invalid")
})

test("starting a new message swaps a sent pad for a fresh one", () => {
    const [next] = refreshUsedPadSteps(steps, [padA], length)
    expect(next?.kind === "one-time-pad" && next.key).not.toBe(padA)
})
