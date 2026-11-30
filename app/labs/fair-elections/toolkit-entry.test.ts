import { describe, expect, it } from "bun:test"
import { recognize } from "@/engine/recognition"
import { arsenal, createInvention, families, knownRules } from "@/labs/fair-elections"
import { toolkitEntryFor } from "./toolkit-entry"

describe("the toolkit entry", () => {
    it("names the historical method, which is why it is written only at the reveal", () => {
        const invention = createInvention(knownRules.borda)
        const entry = toolkitEntryFor({
            invention,
            outcome: arsenal.attack(invention, 1785),
            found: recognize(invention, families),
            era: 1785
        })
        expect(entry.predecessor).toContain("Borda")
        expect(entry.status).toStartWith("Broken by")
    })
})
