/**
 * David Huffman's optimal prefix-free tree builder (1952).
 * Repeatedly merges the two lowest-weight nodes with deterministic tie-breaking.
 */

import type { CodeTable } from "./sardinas-patterson"

type Node =
    | { readonly kind: "leaf"; readonly symbol: string; readonly weight: number }
    | {
          readonly kind: "branch"
          readonly weight: number
          readonly minSymbol: string
          readonly left: Node
          readonly right: Node
      }

function nodeKey(node: Node): string {
    return node.kind === "leaf" ? node.symbol : node.minSymbol
}

/** Builds a minimum-redundancy prefix-free binary code for the given symbol counts. */
export function buildHuffmanCodes(counts: Readonly<Record<string, number>>): CodeTable {
    const entries = Object.entries(counts).filter(([, count]) => count > 0)
    if (entries.length === 0) return {}
    if (entries.length === 1) {
        const [sym] = entries[0] as [string, number]
        return { [sym]: "0" }
    }

    const queue: Node[] = entries.map(([symbol, weight]) => ({
        kind: "leaf",
        symbol,
        weight
    }))

    const cmpKey = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
    const byWeight = (a: Node, b: Node) =>
        a.weight !== b.weight ? a.weight - b.weight : cmpKey(nodeKey(a), nodeKey(b))

    while (queue.length > 1) {
        queue.sort(byWeight)
        const left = queue.shift() as Node
        const right = queue.shift() as Node
        const minSymbol =
            cmpKey(nodeKey(left), nodeKey(right)) <= 0 ? nodeKey(left) : nodeKey(right)
        queue.push({
            kind: "branch",
            weight: left.weight + right.weight,
            minSymbol,
            left,
            right
        })
    }

    const codes: Record<string, string> = {}
    const walk = (node: Node, prefix: string) => {
        if (node.kind === "leaf") {
            codes[node.symbol] = prefix
            return
        }
        walk(node.left, `${prefix}0`)
        walk(node.right, `${prefix}1`)
    }
    walk(queue[0] as Node, "")
    return codes
}

/** Counts every character in an arbitrary string and compresses it with Huffman coding. */
export function compressText(text: string): {
    readonly codes: CodeTable
    readonly rawBits: number
    readonly huffmanBits: number
    readonly encodedPreview: string
} {
    const counts: Record<string, number> = {}
    for (const ch of text) {
        counts[ch] = (counts[ch] ?? 0) + 1
    }
    const codes = buildHuffmanCodes(counts)
    let huffmanBits = 0
    let encodedPreview = ""
    for (const ch of text) {
        const code = codes[ch] ?? ""
        huffmanBits += code.length
        if (encodedPreview.length < 160) encodedPreview += code
    }
    return {
        codes,
        rawBits: text.length * 8,
        huffmanBits,
        encodedPreview: encodedPreview.slice(0, 160)
    }
}
