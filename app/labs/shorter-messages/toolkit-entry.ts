import { recordToolkitEntry, type ToolkitEntry } from "@/app/lib/progress"
import { type CompressionInvention, SYMBOLS } from "@/labs/shorter-messages"
import type { CompressionFound, CompressionOutcome } from "@/labs/shorter-messages/verdict"

export function toolkitEntryFor({
    invention,
    outcome,
    found,
    era
}: {
    invention: CompressionInvention
    outcome: CompressionOutcome
    found: CompressionFound
    era: number
}): ToolkitEntry {
    const { table } = invention
    return {
        id: `shorter-messages:${found.kind === "recognized" ? found.family.id : "custom"}`,
        labId: "shorter-messages",
        labTitle: "Shorter Messages",
        summary: `${invention.totalBits} bits (${SYMBOLS.slice(0, 4)
            .map((s) => `${s}=${table[s]}`)
            .join(", ")}…)`,
        predecessor:
            found.kind === "recognized"
                ? `${found.family.name} (${found.family.year})`
                : "Custom binary code",
        status:
            outcome.kind === "broken"
                ? `Broken by ${outcome.technique.name.toLowerCase()} (${outcome.technique.year})`
                : `Held in ${era}`
    }
}

/** Written only at the reveal: the entry names the historical method the learner built. */
export function recordCodeInToolkit(args: Parameters<typeof toolkitEntryFor>[0]): void {
    recordToolkitEntry(toolkitEntryFor(args))
}
