import { expect, test } from "bun:test"
import { judge } from "@/app/labs/secret-messages/judge"
import { createRandom } from "@/engine/random"
import { createRule } from "@/labs/secret-messages/rule-create"
import { familyOf, unknownLine } from "./found"
import { runSample } from "./sample"
import { fitToNote } from "./settle"
import { message } from "./writing"

const rule = (steps: unknown[], letters = message.letters.length) => {
    const made = createRule({ steps }, { letters })
    if (made.kind !== "valid") throw new Error(made.reason)
    return made.rule
}

test("random letters as long as the note hold every year and meet Shannon", () => {
    // Letters with no pattern, as the app's edge supplies them (seeded here to stay repeatable).
    const random = createRandom(7)
    const key = Array.from({ length: 2000 }, () => String.fromCharCode(65 + random.int(26))).join(
        ""
    )
    const pad = fitToNote(rule([{ kind: "move", amount: { kind: "pad", key } }], 2000))
    const [step] = pad.steps
    expect(step?.kind === "move" && step.amount.kind === "pad" && step.amount.key.length).toBe(325)
    const last = judge({ text: message.text, rule: pad, era: 1925, seed: 0 })
    expect(last.kind === "judged" && last.outcome.kind).toBe("survived")
    expect(familyOf(pad)).toBe("one-time-pad")
})

test("a fixed shift is Caesar's, and its hint reads back", () => {
    const shift = rule([{ kind: "move", amount: { kind: "fixed", by: 2 } }])
    expect(familyOf(shift)).toBe("caesar")
    expect(runSample(shift, "Under the bench").kind).toBe("round-trip")
})

test("steps with no match say what happened to the note", () => {
    const backwards = rule([{ kind: "reverse", unit: "message" }])
    expect(familyOf(backwards)).toBeUndefined()
    const held = judge({ text: message.text, rule: backwards, era: 1863, seed: 0 })
    if (held.kind !== "judged") throw new Error(held.reason)
    expect(unknownLine({ era: 1863, outcome: held.outcome })).toBe(
        "Maya can undo it, and I couldn't read it by 1863."
    )
})
