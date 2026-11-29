import { expect, test } from "bun:test"
import { deliver, intercept, type KeyEntry } from "./meetup"
import { readStory } from "./story"

const key: KeyEntry[] = [
    { signal: "moon base", spot: "arcade" },
    { signal: "nova", spot: "arcade" },
    { signal: "sun", spot: "skatepark" }
]
test("friend and interceptor read independently", () => {
    const invalid = deliver([], ["arcade", "arcade"], "arcade")
    expect(invalid.arrived).toBe(false)
    expect(invalid.intercepted).toEqual({
        signals: ["arcade", "arcade"],
        repeated: true,
        names: ["arcade"]
    })
    expect(deliver(key, ["sun", "nova"], "arcade").decoded).toEqual(["skatepark", "arcade"])
    expect(deliver(key, ["sun", "nova"], "arcade").arrived).toBe(false)
    expect(
        deliver([...key, { signal: "nova", spot: "skatepark" }], ["nova", "nova"], "arcade").arrived
    ).toBe(false)
})
test("visually collapsed spaces produce the same intercepted evidence and private reading", () => {
    const result = deliver(key, [" moon  base ", "moon base"], "arcade")
    expect(result.arrived).toBe(true)
    expect(result.intercepted.signals).toEqual(["moon base", "moon base"])
    expect(result.intercepted.repeated).toBe(true)
    expect(intercept(["café", "cafe\u0301"]).repeated).toBe(true)
})
test("different signals for one place work on the first attempt", () => {
    const result = deliver(key, ["moon base", "nova"], "arcade")
    expect(result.arrived).toBe(true)
    expect(result.intercepted.repeated).toBe(false)
})
test("a public mark can link either speaker, and wiping every mark loses the exchange", () => {
    expect(readStory(["✿", "☄"]).linkedLines[0]?.speaker).toBe(1)
    expect(readStory(["☄", "☂"]).linkedLines[0]?.speaker).toBe(0)
    expect(readStory(["", ""])).toEqual({ linkedLines: [], speakersDistinct: false })
    expect(readStory(["✿", "☂"])).toEqual({ linkedLines: [], speakersDistinct: true })
})

test("an unchanged dinner draft links to Jules only in the matching edition", () => {
    expect(readStory(["✿", "☄"], "☄").linkedLines).toHaveLength(2)
    expect(readStory(["✿", "☄"], "♞").linkedLines).toHaveLength(0)
})
