import { FailurePanel } from "@/components/stage/failure-panel"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import type { CodeTable } from "@/labs/shorter-messages"
import {
    type CompressionOutcome,
    failureExplanation,
    failureRows
} from "@/labs/shorter-messages/verdict"
import { CompressionVisual } from "./collision-view"

/** An attack broke the code: the evidence, then repair or the history. No fix is offered. */
export function BrokenView({
    era,
    table,
    outcome,
    onRepair,
    onReveal
}: {
    era: number
    table: CodeTable
    outcome: Extract<CompressionOutcome, { kind: "broken" }>
    onRepair: () => void
    onReveal: () => void
}) {
    const ev = outcome.evidence
    return (
        <Screen
            top={<LabTopBar title="Shorter Messages" detail={String(era)} />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onRepair}>
                        Repair it
                    </Button>
                    <Button tone="bare" width="full" onClick={onReveal}>
                        Who invented this?
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-4">
                <CompressionVisual evidence={ev} table={table} />
                <FailurePanel
                    technique={{
                        name: outcome.technique.name,
                        by: outcome.technique.by,
                        when: outcome.technique.when ?? String(outcome.technique.year)
                    }}
                    rows={failureRows(ev)}
                    explanation={failureExplanation(ev)}
                />
            </div>
        </Screen>
    )
}
