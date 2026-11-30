import { expect, test } from "bun:test"
import {
    addPair,
    answer,
    blankWriting,
    editPair,
    examples,
    maxPairs,
    message,
    spoken,
    type Writing,
    writeSentence,
    yourWords
} from "./writing"

test("the note is long enough for Snag to count", () => {
    expect(message.letters.length).toBe(325)
})

test("answers ride along with the sentence and go when it changes", () => {
    const asked = answer({ ...blankWriting, sentence: "use a word" }, "keyword", " lemon ")
    expect(spoken(asked)).toBe("use a word Which word does your friend use? lemon")
    expect(writeSentence(asked, "something else").answers).toEqual([])
})

test("only filled pairs count as examples, and there are at most three", () => {
    let writing: Writing = { ...blankWriting, way: "hand", example: "uif" }
    for (let i = 0; i < 5; i++) writing = addPair(writing)
    expect(writing.pairs).toHaveLength(maxPairs)
    writing = editPair(writing, 0, { given: "cat", becomes: "dbu" })
    expect(examples(writing)).toEqual([
        { given: "The birthday card", becomes: "uif" },
        { given: "cat", becomes: "dbu" }
    ])
    expect(yourWords(writing)[1]).toBe("cat → DBU")
})
