import { describe, expect, test } from "bun:test"
import { inferFromExample, inferFromExamples } from "./infer"
import type { Rule } from "./rule"
import {
    backwards,
    climb,
    columns,
    fixed,
    keyword,
    replace,
    reversedAlphabet,
    rule,
    wordsBackwards
} from "./rule.fixtures"
import { encryptRule, runRule, writeScrambled } from "./rule-run"
import { shapeOf } from "./shape"
import { telegram } from "./telegram"

const opening = (words: number) => telegram.text.split(" ").slice(0, words).join(" ")

/** What a learner following `made` by hand would type for the first words. */
function byHand(made: Rule, given: string) {
    const letters = given.replace(/[^a-zA-Z]/g, "").toUpperCase()
    return writeScrambled(made, runRule(made, letters, shapeOf(given)))
}

function infer(made: Rule, words: number) {
    const given = opening(words)
    return inferFromExample(telegram, given, byHand(made, given))
}

describe("inferring a rule from a hand-scrambled example", () => {
    test.each([
        ["one amount", rule(fixed(3)), 3],
        ["a climb through the message", rule(climb("message")), 3],
        ["a climb that restarts at each word", rule(climb("word")), 4],
        ["a larger climb", rule(climb("message", 5, 3)), 3],
        ["a repeating word", rule(keyword("LEMON")), 4],
        ["a word then the message", rule(keyword("KEY", "message")), 4],
        ["a word then the scrambled letters", rule(keyword("KEY", "scrambled")), 4],
        ["backwards", rule(backwards), 4],
        ["each word backwards", rule(wordsBackwards), 4],
        ["rows read downwards", rule(columns(4)), 5]
    ])("finds %s", (_, made, words) => {
        const result = infer(made, words)
        expect(result.kind).toBe("readings")
        if (result.kind !== "readings") return
        expect(result.readings).toHaveLength(1)
        expect(encryptRule(result.readings[0] as Rule, telegram)).toBe(encryptRule(made, telegram))
        expect(result.unseen).toEqual([])
    })

    test("recovers the letters of a repeating word", () => {
        const result = infer(rule(keyword("LEMON")), 4)
        expect(result).toMatchObject({ readings: [rule(keyword("LEMON"))] })
    })

    test("one word can't separate the place in a word from the place in the message", () => {
        const result = inferFromExample(telegram, "intend", "JPWISJ")
        expect(result.kind).toBe("readings")
        if (result.kind !== "readings") return
        expect(result.readings).toEqual([rule(climb("message")), rule(climb("word"))])
    })

    test("one word backwards could be the word or the whole message", () => {
        const result = inferFromExample(telegram, "intend", "dnetni")
        expect(result).toMatchObject({
            kind: "readings",
            readings: [rule(backwards), rule(wordsBackwards)]
        })
    })

    test("up to four separate examples settle ambiguity and combine table letters", () => {
        const settled = inferFromExamples(telegram, [
            { given: "intend", becomes: "dnetni" },
            { given: "we intend", becomes: "ew dnetni" }
        ])
        expect(settled).toMatchObject({
            kind: "readings",
            readings: [rule(wordsBackwards)]
        })

        const combined = inferFromExamples(telegram, [
            { given: "week", becomes: "WXXK" },
            { given: "been", becomes: "BXXN" }
        ])
        expect(combined.kind).toBe("readings")
        if (combined.kind !== "readings") return
        expect(combined.unseen).not.toContain("W")
        expect(combined.unseen).not.toContain("B")
    })

    test("ignores case, spaces and punctuation", () => {
        expect(inferFromExample(telegram, "We intend, to", " zh-lqw... HQG wr! ")).toMatchObject({
            kind: "readings",
            readings: [rule(fixed(3))]
        })
    })

    test("falls back to a letter table and says which letters it never saw", () => {
        const result = infer(rule(reversedAlphabet), 6)
        expect(result.kind).toBe("readings")
        if (result.kind !== "readings") return
        const given = opening(6)
        expect(byHand(result.readings[0] as Rule, given)).toBe(
            byHand(rule(reversedAlphabet), given)
        )
        expect(result.unseen).toContain("Z")
        expect(result.unseen).not.toContain("E")
    })

    test("reads numbers and marks, including ones the friend can't undo", () => {
        const stars = rule(replace({ A: "*", E: "*", I: "*", O: "*", U: "*" }))
        const result = infer(stars, 8)
        expect(result.kind).toBe("readings")
        if (result.kind === "readings") {
            expect(byHand(result.readings[0] as Rule, opening(8))).toBe(byHand(stars, opening(8)))
        }
        const spaced = inferFromExample(telegram, "we intend", "23 5 9 14 20 5 14 4")
        expect(spaced).toMatchObject({ kind: "readings" })
    })

    test("asks for more rather than guessing", () => {
        for (const [given, becomes] of [
            ["we", "zh"],
            // A long repeating word has not repeated yet.
            ["we intend", byHand(rule(keyword("QUARTZBLIMP")), "we intend")],
            ["we intend", "WEINTEND"]
        ]) {
            expect(inferFromExample(telegram, given as string, becomes as string).kind).toBe(
                "needs-more"
            )
        }
    })

    test("reports a different number of letters", () => {
        expect(inferFromExample(telegram, "we intend", "ZHLQW").kind).toBe("mismatch")
        expect(inferFromExample(telegram, "we intend", "ZHLQWHQGZZ").kind).toBe("mismatch")
    })

    test("admits when there is no pattern it can express", () => {
        const given = opening(10)
        const noise = byHand(rule({ kind: "move", amount: { kind: "pad", key: null } }), given)
        expect(inferFromExample(telegram, given, noise).kind).toBe("no-pattern")
    })

    // Whatever is offered has to do exactly what the learner showed.
    test("no reading ever contradicts the example", () => {
        const made = [
            rule(fixed(3)),
            rule(climb("message")),
            rule(climb("word", 2, 5)),
            rule(keyword("LEMON")),
            rule(keyword("KEY", "message")),
            rule(backwards),
            rule(wordsBackwards),
            rule(columns(3)),
            rule(reversedAlphabet)
        ]
        for (const secret of made) {
            for (let words = 1; words <= 10; words++) {
                const result = infer(secret, words)
                if (result.kind !== "readings") continue
                for (const reading of result.readings) {
                    expect(byHand(reading, opening(words))).toBe(byHand(secret, opening(words)))
                }
            }
        }
    })

    test("a longer example settles two readings and keeps only what still fits", () => {
        const given = opening(2)
        const short = inferFromExample(telegram, "we", byHand(rule(backwards), "we"))
        expect(short.kind).toBe("needs-more")
        const one = inferFromExample(telegram, "intend", "dnetni")
        const two = inferFromExample(telegram, given, byHand(rule(wordsBackwards), given))
        expect(one).toMatchObject({ readings: [rule(backwards), rule(wordsBackwards)] })
        expect(two).toMatchObject({ readings: [rule(wordsBackwards)] })
    })

    test("is deterministic", () => {
        expect(infer(rule(keyword("LEMON")), 4)).toEqual(infer(rule(keyword("LEMON")), 4))
    })
})
