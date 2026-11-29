import { describe, expect, test } from "bun:test"
import { arsenal } from "./arsenal"
import { alphabet } from "./cipher"
import { createInventionFromRule } from "./invention"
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
import { telegram } from "./telegram"

function invent(...steps: unknown[]) {
    const made = createInventionFromRule(telegram, rule(...steps))
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.invention
}

const unpatterned = replace(
    Object.fromEntries(
        [...alphabet].map((letter, i) => [letter, "OKSJQDFYPXENVLHZCWRTMIAUBG"[i] as string])
    )
)

/** Breaks the rule in `year` and no earlier, and returns what the adversary says it did. */
function fallsIn(year: number, steps: readonly unknown[]) {
    const subject = invent(...steps)
    expect(arsenal.attack(subject, year - 1).kind).toBe("survived")
    const result = arsenal.attack(subject, year)
    expect(result).toMatchObject({
        kind: "broken",
        technique: { year },
        evidence: { kind: "captured-instructions", plaintext: telegram.letters }
    })
    if (result.kind !== "broken" || result.evidence.kind !== "captured-instructions") {
        throw new Error("expected the instructions to be used")
    }
    return result.evidence.used.join(" ")
}

describe("a secret stacked with steps that have none", () => {
    test.each([
        ["then backwards", [keyword("LEMON"), backwards], "turned it around"],
        ["after backwards", [backwards, keyword("LEMON")], "turned it around"],
        ["then each word backwards", [keyword("LEMONADESTANDS"), wordsBackwards], "each word"],
        ["then rows", [keyword("LEMON"), columns(5)], "5 worked"],
        ["then extra letters", [keyword("LEMON"), extras(4)], "one after every 4"],
        ["after a climb", [climb("word"), keyword("LEMON")], "by its place"],
        ["then a guessable table", [keyword("LEMON"), reversedAlphabet], "swapped them back"],
        ["after a guessable table", [reversedAlphabet, keyword("LEMON")], "swapped them back"],
        ["then rows and backwards words", [keyword("KEY"), columns(5), wordsBackwards], "5 worked"]
    ])("a repeating word %s falls in 1883", (_, steps, did) => {
        const said = fallsIn(1883, steps)
        expect(said).toContain(did)
        expect(said).toContain("the same chunks repeated")
    })

    test("the evidence follows the adversary backwards through the instructions", () => {
        const said = fallsIn(1883, [keyword("LEMON"), backwards])
        expect(said.indexOf("turned it around")).toBeLessThan(said.indexOf("chunks repeated"))
        expect(said).toContain("every 5 letters")
    })

    test.each([
        ["backwards", [unpatterned, backwards]],
        ["each word backwards, first", [wordsBackwards, unpatterned]],
        ["rows", [unpatterned, columns(7)]],
        ["rows, a guessable table first", [columns(7), reversedAlphabet, unpatterned]],
        ["rows twice", [unpatterned, columns(5), columns(7)]]
    ])("an unpatterned table with %s falls to counting in 1883", (_, steps) => {
        expect(fallsIn(1883, steps)).toContain("counted how often")
    })

    test.each([
        ["backwards", [keyword("KEY", "message"), backwards]],
        ["rows", [columns(5), keyword("KEY", "message")]],
        ["an amount and rows", [keyword("KEY", "message"), fixed(3), columns(7)]]
    ])("a key that carries on with the message, with %s, waits for 1925", (_, steps) => {
        expect(fallsIn(1925, steps)).toContain("3 letters your key started with")
    })
})

describe("numbers written after a repeating word", () => {
    test.each([
        ["alone", [keyword("LEMON"), symbols]],
        ["after backwards", [keyword("LEMONADESTANDS"), backwards, symbols]]
    ])("%s falls in 1883", (_, steps) => {
        const said = fallsIn(1883, steps)
        expect(said.indexOf("the same list")).toBeLessThan(said.indexOf("chunks repeated"))
    })
})

describe("a strong secret", () => {
    test.each([
        ["alone", [randomKey]],
        ["then backwards", [randomKey, backwards]],
        ["after rows", [columns(5), randomKey]],
        ["then numbers", [randomKey, symbols]],
        ["with a repeating word", [keyword("LEMON"), randomKey, wordsBackwards]]
    ])("used once, %s, survives every era", (_, steps) => {
        expect(arsenal.attack(invent(...steps), 3000).kind).toBe("survived")
    })

    test("the same rule is always read the same way", () => {
        const read = () => arsenal.attack(invent(unpatterned, columns(7)), 1883)
        expect(read()).toEqual(read())
    })
})
