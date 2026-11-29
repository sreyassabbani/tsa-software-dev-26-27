import { describe, expect, it } from "bun:test"
import { votingRuleJsonSchema } from "./rule-schema"

type Node = Record<string, unknown>

function* objects(node: unknown): Generator<Node> {
    if (typeof node !== "object" || node === null) return
    if ((node as Node).type === "object") yield node as Node
    for (const child of Object.values(node)) yield* objects(child)
}

describe("rule schema", () => {
    it("is closed and fully required everywhere, as strict modes demand", () => {
        const found = [...objects(votingRuleJsonSchema)]
        expect(found.length).toBeGreaterThan(10)
        for (const node of found) {
            expect(node.additionalProperties).toBe(false)
            expect(node.required).toEqual(Object.keys(node.properties as Node))
        }
    })

    it("lets the model leave a tie-break out instead of inventing one", () => {
        const properties = votingRuleJsonSchema.properties as { tieBreak: { anyOf: Node[] } }
        expect(properties.tieBreak.anyOf).toContainEqual({ type: "null" })
    })
})
