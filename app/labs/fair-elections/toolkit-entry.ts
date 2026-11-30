import { recordToolkitEntry, type ToolkitEntry } from "@/app/lib/progress"
import { describeVotingRule, type ElectionInvention } from "@/labs/fair-elections"
import type { Found, Outcome } from "./judged"

export function toolkitEntryFor({
    invention,
    outcome,
    found,
    era
}: {
    invention: ElectionInvention
    outcome: Outcome
    found: Found
    era: number
}): ToolkitEntry {
    return {
        id: `fair-elections:${found.kind === "recognized" ? found.family.id : "custom"}`,
        labId: "fair-elections",
        labTitle: "Fair Elections",
        summary: [
            ...describeVotingRule(invention.rule),
            `Picks ${invention.burlingtonWinner} in reconstructed Burlington`
        ].join(" "),
        predecessor:
            found.kind === "recognized"
                ? `${found.family.name} (${found.family.year})`
                : "Custom voting rule",
        status:
            outcome.kind === "broken"
                ? `Broken by ${outcome.technique.name.toLowerCase()} (${outcome.technique.year})`
                : `Held in ${era}`
    }
}

/** Written only at the reveal: the entry names the historical method the learner built. */
export function recordRuleInToolkit(args: Parameters<typeof toolkitEntryFor>[0]): void {
    recordToolkitEntry(toolkitEntryFor(args))
}
