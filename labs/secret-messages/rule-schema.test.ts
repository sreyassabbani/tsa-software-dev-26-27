import { expect, test } from "bun:test"
import { createRule } from "./rule-create"
import { ruleJsonSchema } from "./rule-schema"

type Node = {
    readonly type?: string
    readonly enum?: readonly string[]
    readonly anyOf?: readonly Node[]
    readonly items?: Node
    readonly properties?: Readonly<Record<string, Node>>
    readonly required?: readonly string[]
    readonly additionalProperties?: boolean
}

function walk(node: Node, visit: (node: Node) => void) {
    visit(node)
    for (const child of [
        ...(node.anyOf ?? []),
        ...(node.items ? [node.items] : []),
        ...Object.values(node.properties ?? {})
    ]) {
        walk(child, visit)
    }
}

/** The smallest value a schema allows, with every number set to `number`. */
function sample(node: Node, number: number, key?: string): unknown {
    if (node.enum) return node.enum[0]
    if (node.anyOf) return sample(node.anyOf[0] as Node, number)
    if (node.type === "integer") return number
    if (node.type === "string") return key === "to" ? "C" : "B"
    if (node.type === "array") return [sample(node.items as Node, number)]
    return Object.fromEntries(
        Object.entries(node.properties ?? {}).map(([name, child]) => [
            name,
            sample(child, number, name)
        ])
    )
}

test("every object is strict: all properties required and no others", () => {
    walk(ruleJsonSchema as Node, (node) => {
        if (node.type !== "object") return
        expect(node.additionalProperties).toBe(false)
        expect(node.required).toEqual(Object.keys(node.properties ?? {}))
    })
})

test("the constructor accepts each kind of step and amount the schema describes", () => {
    const step = (ruleJsonSchema as Node).properties?.steps?.items as Node
    const variants = (step.anyOf ?? []).flatMap((variant) => {
        const amounts = variant.properties?.amount?.anyOf
        if (!amounts) return [sample(variant, 3)]
        return amounts.map((amount) => ({ kind: "move", amount: sample(amount, 3) }))
    })
    expect(variants.length).toBe(9)
    for (const variant of variants) {
        const made = createRule({ steps: [variant] }, { letters: 1 })
        expect(made.kind === "valid" ? "valid" : [variant, made.reason]).toBe("valid")
    }
})
