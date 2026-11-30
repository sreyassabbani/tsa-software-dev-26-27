/**
 * The rehearsed by-hand run, end to end through the same functions the screens
 * call: examples, inferred rule, verdict with the flipped bit, repair, retry.
 */
import { expect, test } from "bun:test"
import { startFlow, transition } from "@/engine/flow"
import { recognize } from "@/engine/recognition"
import { arsenal, createInvention, families, firstEra } from "@/labs/torn-qr"
import {
    blankDraft,
    type InventDraft,
    removeExample,
    sendBlocker,
    writeExample
} from "./invent-state"

const write = (draft: InventDraft, entry: string) => writeExample({ ...draft, entry })

function ruleOf(draft: InventDraft) {
    if (draft.shown.kind !== "chosen") throw new Error(`expected one rule, got ${draft.shown.kind}`)
    return draft.shown.rule
}

function judge(draft: InventDraft, era: number) {
    const made = createInvention(ruleOf(draft))
    if (made.kind !== "valid") throw new Error(made.reason)
    return { invention: made.invention, outcome: arsenal.attack(made.invention, era) }
}

test("send everything twice by hand, see the exact flipped bit, repair, try three copies", () => {
    const twice = write(write(blankDraft, "10111011"), "01100110")
    expect(sendBlocker(twice)).toBeUndefined()

    const first = judge(twice, firstEra)
    expect(first.invention.codewordLength).toBe(8)
    if (first.outcome.kind !== "broken") throw new Error("two copies should break")
    expect(first.outcome.technique.id).toBe("single-flip")
    expect(first.outcome.evidence.result).toBe("ambiguous")
    // The learner is told which bit, and the sent and received strings differ only there.
    const { sent, corrupted, flippedIndices } = first.outcome.evidence
    const [at] = flippedIndices
    expect(flippedIndices).toHaveLength(1)
    expect([...sent].flatMap((c, i) => (c === corrupted[i] ? [] : [i]))).toEqual([at as number])
    expect(recognize(first.invention, families).kind).toBe("unknown")

    // The flow goes judged → inventing (repair) and the draft is untouched by it.
    const begun = transition(startFlow(firstEra), { type: "begin" })
    if (!begun.ok) throw new Error(begun.reason)
    const sent1 = transition(begun.state, { type: "submit" })
    if (!sent1.ok) throw new Error(sent1.reason)
    const done = transition(sent1.state, {
        type: "judge",
        outcome: first.outcome,
        found: recognize(first.invention, families)
    })
    if (!done.ok) throw new Error(done.reason)
    const repaired = transition(done.state, { type: "repair" })
    expect(repaired.ok && repaired.state.stage).toBe("inventing")
    // Back in the draft the examples are still there, the reading is still the inferred
    // rule, and sending that same rule again is refused as "the same as before".
    expect(sendBlocker(twice, ruleOf(twice))).toBe("That works the same way as before.")
    expect(twice.examples).toEqual([
        { message: "1011", sent: "10111011" },
        { message: "0110", sent: "01100110" }
    ])

    // Revising by hand: the learner replaces their examples with three copies.
    const revised = write(
        write(removeExample(removeExample(twice, "0110"), "1011"), "101110111011"),
        "011001100110"
    )
    expect(sendBlocker(revised, ruleOf(twice))).toBeUndefined()
    const second = judge(revised, firstEra)
    expect(second.outcome.kind).toBe("survived")
    const next = judge(revised, 1960)
    expect(next.outcome.kind).toBe("broken")
    if (next.outcome.kind === "broken") {
        expect(next.outcome.evidence.flippedIndices).toHaveLength(2)
    }
})
