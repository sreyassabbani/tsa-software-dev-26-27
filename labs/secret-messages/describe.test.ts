import { expect, test } from "bun:test"
import { describeRule } from "./describe"
import { detailKeys, detailQuestions } from "./details"
import {
    backwards,
    climb,
    columns,
    extras,
    fixed,
    keyword,
    randomKey,
    replace,
    reversedAlphabet,
    rule,
    symbols,
    wordsBackwards
} from "./rule.fixtures"

const everyStep = [
    fixed(0),
    fixed(3),
    fixed(23),
    climb("message"),
    climb("word"),
    climb("message", 25, 25),
    climb("word", 4, 3),
    keyword("LEMON"),
    keyword("LEMON", "message"),
    keyword("LEMON", "scrambled"),
    randomKey,
    replace({ A: "Q" }),
    reversedAlphabet,
    backwards,
    wordsBackwards,
    columns(5),
    extras(1, "X"),
    extras(3),
    symbols
]

const forbidden =
    /caesar|vigen|bellaso|autokey|auto-key|one-time|\bpad\b|transposition|scytale|homophonic|atbash|trithemius|substitution|cipher|kerckhoffs|polyalphabetic|null|primer|keystream|plaintext|ciphertext/i

test("every instruction is one sentence that names no method", () => {
    for (const step of everyStep) {
        const [line, ...rest] = describeRule(rule(step))
        expect(rest).toEqual([])
        expect(line).toMatch(/^[A-Z].*\.$/)
        expect(line?.slice(0, -1)).not.toContain(". ")
        expect(line).not.toMatch(forbidden)
    }
    for (const key of detailKeys) expect(detailQuestions[key]).not.toMatch(forbidden)
})

test("different instructions read differently, one per step in order", () => {
    const lines = everyStep.map((step) => describeRule(rule(step))[0])
    expect(new Set(lines).size).toBe(everyStep.length)
    expect(describeRule(rule(backwards, fixed(3)))).toEqual([lines[13], lines[1]] as string[])
})

test("says place, direction and amount in plain words", () => {
    expect(describeRule(rule(climb("message")))).toEqual([
        "Move each letter forward by its place in the message: the 1st letter by 1, the 2nd by 2, and so on."
    ])
    expect(describeRule(rule(climb("message", -1, -1)))[0]).toStartWith(
        "Move each letter back by its place"
    )
    expect(describeRule(rule(fixed(-3)))[0]).toContain("3 places back")
})
