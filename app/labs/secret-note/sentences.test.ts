import { expect, test } from "bun:test"
import { splitOpening } from "./sentences"

test("a long opening keeps its first sentence as the heading", () => {
    expect(splitOpening("Yes. Here's what you told Maya.")).toEqual([
        "Yes.",
        "Here's what you told Maya."
    ])
    expect(splitOpening("Here's one.")).toEqual(["Here's one.", ""])
})

test("the learner's own quoted sentence is never cut in two", () => {
    expect(splitOpening("I can start from “use lemon. repeat it.” Then more.")).toEqual([
        "I can start from “use lemon. repeat it.”",
        "Then more."
    ])
})
