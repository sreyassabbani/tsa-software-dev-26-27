import { recordToolkitEntry, type ToolkitEntry } from "@/app/lib/progress"
import type { QrInvention } from "@/labs/torn-qr"
import type { Found, Outcome } from "./judged"

export function toolkitEntryFor({
    lines,
    invention,
    outcome,
    found,
    era
}: {
    lines: readonly string[]
    invention: QrInvention
    outcome: Outcome
    found: Found
    era: number
}): ToolkitEntry {
    return {
        id: `torn-qr:${found.kind === "recognized" ? found.family.id : "custom"}`,
        labId: "torn-qr",
        labTitle: "Torn QR Codes",
        summary: [...lines, `Sends ${invention.codewordLength} bits for every 4`].join(" · "),
        predecessor:
            found.kind === "recognized"
                ? `${found.family.name} (${found.family.year})`
                : "Your own rule",
        status:
            outcome.kind === "broken"
                ? `Broken by ${outcome.technique.name.toLowerCase()} (${outcome.technique.when ?? outcome.technique.year})`
                : `Held in ${era}`
    }
}

/** Written only at the reveal: the entry names the historical code the learner built. */
export function recordCodeInToolkit(args: Parameters<typeof toolkitEntryFor>[0]): void {
    recordToolkitEntry(toolkitEntryFor(args))
}
