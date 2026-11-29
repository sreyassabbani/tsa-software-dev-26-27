import { expect, test } from "bun:test"
import { createQrRule } from "./rule-create"
import { qrRuleJsonSchema } from "./rule-schema"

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

/** The smallest value a schema allows. */
function sample(node: Node, key?: string): unknown {
    if (node.enum) return node.enum[0]
    if (node.type === "integer") return key === "times" ? 2 : 1
    if (node.type === "string") return "0101"
    if (node.type === "array") return [sample(node.items as Node, key)]
    return Object.fromEntries(
        Object.entries(node.properties ?? {}).map(([name, child]) => [name, sample(child, name)])
    )
}

test("every object is strict: all properties required and no others", () => {
    walk(qrRuleJsonSchema as Node, (node) => {
        if (node.type !== "object") return
        expect(node.additionalProperties).toBe(false)
        expect(node.required).toEqual(Object.keys(node.properties ?? {}))
    })
})

test("the constructor accepts each kind of step the schema describes", () => {
    const step = (qrRuleJsonSchema as Node).properties?.steps?.items as Node
    const variants = (step.anyOf ?? []).map((variant) => sample(variant))
    expect(variants).toHaveLength(5)
    for (const variant of variants) {
        const made = createQrRule({ starts: "message", steps: [variant] })
        expect(made.kind === "valid" ? "valid" : [variant, made.reason]).toBe("valid")
    }
})
