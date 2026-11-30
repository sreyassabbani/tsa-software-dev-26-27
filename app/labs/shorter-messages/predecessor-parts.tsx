import { PredecessorCard } from "@/components/stage/predecessor-card"
import {
    type CodeTable,
    type CompressionFamilyId,
    revealFor,
    SYMBOLS
} from "@/labs/shorter-messages"
import type { CompressionFound } from "@/labs/shorter-messages/verdict"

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
                          year: String(found.family.year)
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
