import { expect, test } from "bun:test"
import { friendCheck, friendEvidence } from "./friend"
import { createInventionFromRule } from "./invention"
import { createMessage } from "./message"
import { backwards, fixed, replace, rule } from "./rule.fixtures"
import { decryptRule, encryptRule } from "./rule-run"
import { telegram } from "./telegram"

test("shows the first place two letters became one symbol", () => {
    const merged = rule(replace({ A: "C", E: "C" }))
    const check = friendCheck(merged, telegram)
    // WE INTEND: the second letter is the first one the friend can't be sure of.
    expect(check).toEqual({
        kind: "ambiguous",
        stepIndex: 0,
        position: 1,
        symbol: "C",
        couldBe: ["A", "C", "E"]
    })
    if (check.kind === "ambiguous") {
        expect(friendEvidence(check)).toBe("Your friend sees C. It could have been A, C or E.")
    }
    expect(decryptRule(merged, encryptRule(merged, telegram), telegram.shape)).not.toBe(
        telegram.letters
    )
    expect(createInventionFromRule(telegram, merged)).toMatchObject({
        kind: "invalid",
        friend: { symbol: "C" },
        stepIndex: 0
    })
})

test("catches vowels that all become one mark, wherever the step sits", () => {
    const stars = replace({ A: "*", E: "*", I: "*", O: "*", U: "*" })
    expect(friendCheck(rule(fixed(3), backwards, stars), telegram)).toMatchObject({
        kind: "ambiguous",
        stepIndex: 2,
        symbol: "*",
        couldBe: ["A", "E", "I", "O", "U"]
    })
})

test("a collision the message never shows leaves it readable", () => {
    const result = createMessage("AB".repeat(200))
    if (result.kind !== "valid") throw new Error("The test needs a message.")
    const merged = rule(replace({ Q: "Z" }))
    expect(friendCheck(merged, result.message)).toEqual({ kind: "readable" })
})

test("readable means the friend really gets the message back", () => {
    for (const made of [
        rule(replace({ A: "1", E: "2" })),
        rule(replace({ A: "B", B: "A" }), fixed(4), backwards)
    ]) {
        expect(friendCheck(made, telegram)).toEqual({ kind: "readable" })
        expect(decryptRule(made, encryptRule(made, telegram), telegram.shape)).toBe(
            telegram.letters
        )
    }
})
