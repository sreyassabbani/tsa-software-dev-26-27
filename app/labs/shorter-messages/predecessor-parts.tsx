import { PredecessorCard, type PredecessorQuote } from "@/components/stage/predecessor-card"
import {
    ascii,
    type CodeTable,
    type CompressionFamilyId,
    deflate,
    revealFor,
    SYMBOLS
} from "@/labs/shorter-messages"
import type { CompressionFound } from "@/labs/shorter-messages/verdict"

const quotes: Partial<Record<CompressionFamilyId, PredecessorQuote>> = {
    "fixed-length": {
        text: "The standard 7-bit character representation",
        citation: "RFC 20 (1969)",
        source: ascii.source
    },
    huffman: {
        text: "defines a lossless compressed data format that compresses data using a combination of the LZ77 algorithm and Huffman coding",
        citation: "P. Deutsch, RFC 1951 (1996)",
        source: deflate.source
    }
}

/** History's side of the comparison, taken from the reveal so the two can't drift apart. */
function Theirs({ family }: { family: CompressionFamilyId }) {
    const compare = revealFor(family, []).scenes.find(({ visual }) => visual.kind === "compare")
    if (compare?.visual.kind !== "compare") return null
    return (
        <ul className="flex flex-col gap-1 text-sm">
            {compare.visual.right.rows.map((row) => (
                <li key={row}>{row}</li>
            ))}
        </ul>
    )
}

export function summarizeTable(table: CodeTable): readonly string[] {
    return SYMBOLS.map((sym) => `${sym} → ${table[sym] ?? "?"}`)
}

/** The learner's table beside what history called it. Only shown once that is earned. */
export function LabPredecessor({ found, table }: { found: CompressionFound; table: CodeTable }) {
    return (
        <PredecessorCard
            predecessor={
                found.kind === "recognized"
                    ? {
                          kind: "recognized",
                          name: found.family.name,
                          by: found.family.by,
                          year: String(found.family.year),
                          quote: quotes[found.family.id as CompressionFamilyId]
                      }
                    : { kind: "unknown" }
            }
            yours={
                <ul className="flex flex-col gap-1 font-mono text-sm">
                    {summarizeTable(table)
                        .slice(0, 4)
                        .map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                </ul>
            }
            theirs={
                found.kind === "recognized" ? (
                    <Theirs family={found.family.id as CompressionFamilyId} />
                ) : undefined
            }
        />
    )
}
