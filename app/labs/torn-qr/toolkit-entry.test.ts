import { expect, test } from "bun:test"
import { recognize } from "@/engine/recognition"
import { arsenal, createInvention, families } from "@/labs/torn-qr"
import { extend, repeat } from "@/labs/torn-qr/rule.fixtures"
import { toolkitEntryFor } from "./toolkit-entry"

test("the toolkit entry names the code and how it ended", () => {
    const made = createInvention(extend(repeat(3)))
    if (made.kind !== "valid") throw new Error(made.reason)
    const { invention } = made
    const found = recognize(invention, families)
    const outcome = arsenal.attack(invention, 1960)
    const entry = toolkitEntryFor({ lines: ["Yours"], invention, outcome, found, era: 1960 })
    expect(entry.predecessor).toBe("3× Repetition code (1950)")
    expect(entry.status).toBe("Broken by flipping two bits (1960)")
    expect(entry.summary).toBe("Yours · Sends 12 bits for every 4")
})
