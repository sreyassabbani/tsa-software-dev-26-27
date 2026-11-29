import { expect, test } from "bun:test"
import { mergeReadings } from "./readings"
import {
    climb,
    columns,
    fixed,
    keyword,
    replace,
    reversedAlphabet,
    rule,
    wordsBackwards
} from "./rule.fixtures"
import { telegram } from "./telegram"

test("two ways of saying one rule are one reading", () => {
    const merged = mergeReadings(
        [
            rule(fixed(1)),
            rule(keyword("B")),
            rule(fixed(-25)),
            rule(climb("word", 1, 26)),
            rule(fixed(3), fixed(-2))
        ],
        telegram
    )
    expect(merged).toHaveLength(1)
    expect(merged[0]?.description).toHaveLength(1)
    expect(merged[0]?.scrambled).toStartWith("XFJOUFOE")
    expect(merged[0]?.friend).toEqual({ kind: "readable" })
})

test("a place in the word and a place in the message stay two readings, in the order given", () => {
    const word = rule(climb("word"))
    const message = rule(climb("message"))
    expect(mergeReadings([word, message], telegram).map((reading) => reading.rule)).toEqual([
        word,
        message
    ])
})

test("rules that only differ on letters or lengths unseen here are still told apart", () => {
    // The telegram has no J, so only the fixed probes can separate these.
    expect(telegram.letters).not.toContain("J")
    expect(mergeReadings([rule(fixed(0)), rule(replace({ J: "I" }))], telegram)).toHaveLength(2)
    expect(
        mergeReadings([rule(columns(3)), rule(wordsBackwards), rule(reversedAlphabet)], telegram)
    ).toHaveLength(3)
})
