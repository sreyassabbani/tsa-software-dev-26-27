import { describe, expect, test } from "bun:test"
import { encryptRule, telegram } from "@/labs/secret-messages"
import {
    backwards,
    extras,
    fixed,
    keyword,
    randomKey,
    rule
} from "@/labs/secret-messages/rule.fixtures"
import { type EditContext, editStep, outputsByStep, refreshRule, removeStep } from "./rule-edit"

const letters = telegram.letters.length
const context: EditContext = {
    letters,
    used: [],
    newLetters: (length) => "Q".repeat(length)
}
const keyOf = (made: ReturnType<typeof rule>, index = 0) => {
    const step = made.steps[index]
    return step?.kind === "move" && step.amount.kind === "pad" ? step.amount.key : ""
}

describe("editing the learner's own steps", () => {
    test("changes one value and leaves the other steps alone", () => {
        const made = editStep(rule(fixed(3), backwards), 0, fixed(5), context)
        expect(made).toEqual({ kind: "valid", rule: rule(fixed(5), backwards) })
    })

    test("says what is missing instead of making a rule the engine wouldn't", () => {
        const made = editStep(rule(keyword("LEMON")), 0, keyword(""), context)
        expect(made).toMatchObject({ kind: "invalid", detail: "keyword" })
    })

    test("removes a step, and the last one leaves no rule", () => {
        expect(removeStep(rule(fixed(3), backwards), 0, context)).toEqual(rule(backwards))
        expect(removeStep(rule(backwards), 0, context)).toBeUndefined()
    })

    test("keeps random letters that still fit and haven't been sent", () => {
        const padded = rule(randomKey)
        expect(refreshRule(padded, context)).toBe(padded)
    })

    test("replaces random letters that were sent or are now too short", () => {
        const padded = rule(randomKey)
        const afterSending = refreshRule(padded, { ...context, used: [keyOf(padded)] })
        expect(keyOf(afterSending)).toBe("Q".repeat(letters))
        const longer = refreshRule(padded, { ...context, letters: letters + 10 })
        expect(keyOf(longer)).toHaveLength(letters + 10)
    })

    test("counts extra letters added before the random ones", () => {
        const padded = rule(extras(1), randomKey)
        const edited = editStep(padded, 0, extras(1), { ...context, letters: letters + 40 })
        expect(edited.kind).toBe("valid")
        if (edited.kind === "valid") expect(keyOf(edited.rule, 1)).toHaveLength((letters + 40) * 2)
    })

    test("shows the message after each step, ending with what gets sent", () => {
        const made = rule(fixed(3), backwards)
        const outputs = outputsByStep(made, telegram)
        expect(outputs).toEqual([
            encryptRule(rule(fixed(3)), telegram),
            encryptRule(made, telegram)
        ])
    })
})
