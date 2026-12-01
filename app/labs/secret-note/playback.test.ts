import { expect, test } from "bun:test"
import { noteFrames } from "./playback"

test("each step ends at its actual output and the next step starts there", () => {
    const frames = noteFrames(["ABCDE", "BCDEF", "BCXDEXF"])
    expect(frames[0]?.tokens.join("")).toBe("ABCDE")
    expect(frames[1]?.tokens.join("")).toBe("BCDDE")
    expect(frames[4]?.tokens.join("")).toBe("BCDEF")
    expect(frames[5]?.before.join("")).toBe("BCDEF")
    expect(frames.at(-1)?.tokens.join("")).toBe("BCXDEXF")
})
