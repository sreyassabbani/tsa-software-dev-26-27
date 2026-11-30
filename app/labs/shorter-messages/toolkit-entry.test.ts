import { expect, test } from "bun:test"
import { PRESET_TABLES } from "@/labs/shorter-messages"
import { judge } from "@/labs/shorter-messages/verdict"
import { toolkitEntryFor } from "./toolkit-entry"

test("the toolkit entry names the lab, the predecessor, and the learner's codes", () => {
    const table = PRESET_TABLES.huffman
    const verdict = judge(table, 1953)
    if (verdict.kind !== "judged") throw new Error("setup")
    const { invention, outcome, found } = verdict
    const entry = toolkitEntryFor({ invention, outcome, found, era: 1953 })
    expect(entry.id).toStartWith("shorter-messages:")
    expect(entry.labId).toBe("shorter-messages")
    expect(entry.labTitle).toBe("Shorter Messages")
    expect(entry.predecessor).toBe("Huffman code (1952)")
    expect(entry.summary).toBe(
        `${invention.totalBits} bits (E=${table.E}, T=${table.T}, A=${table.A}, O=${table.O}…)`
    )
    expect(entry.status).toBe("Held in 1953")
})
