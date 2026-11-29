import { expect, test } from "bun:test"
import { createRandom } from "../../engine/random"
import { fitShape, shapeAfterDecoys, shapeOf, wordPlaces } from "./shape"

test("words are the letter runs between spaces", () => {
    expect(shapeOf("  New-Mexico, 1917, and  Arizona. ")).toEqual({ words: [9, 3, 7] })
})

test("a fitted shape always covers exactly the letters asked for", () => {
    const random = createRandom(4)
    for (let trial = 0; trial < 100; trial++) {
        const shape = { words: Array.from({ length: random.int(5) }, () => 1 + random.int(9)) }
        const length = random.int(60)
        const fitted = fitShape(shape, length)
        expect(wordPlaces(fitted)).toHaveLength(length)
        const every = 1 + random.int(8)
        expect(wordPlaces(shapeAfterDecoys(fitted, every))).toHaveLength(
            length + Math.floor(length / every)
        )
    }
})
