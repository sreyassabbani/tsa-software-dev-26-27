import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import { type CodeTable, type CompressionInvention, SAMPLE_NOTE } from "@/labs/shorter-messages"
import {
    type CompressionFound,
    type CompressionOutcome,
    nextAttackLabel,
    passedEveryAttack,
    survivalNote
} from "@/labs/shorter-messages/verdict"
import { LabPredecessor } from "./predecessor-parts"
import { SurvivalHeading } from "./survival-heading"

/** A code that survived this era's attacks. History's name for it waits until none are left. */
export function SurvivedView({
    era,
    table,
    invention,
    outcome,
    found,
    onNext,
    onReveal
}: {
    era: number
    table: CodeTable
    invention: CompressionInvention
    outcome: Extract<CompressionOutcome, { kind: "survived" }>
    found: CompressionFound
    onNext: (year: number) => void
    onReveal: () => void
}) {
    const next = outcome.nextThreat
    const passed = passedEveryAttack(outcome)
    return (
        <Screen
            top={<LabTopBar title="Shorter Messages" detail={String(era)} />}
            dock={
                <div className="flex flex-col gap-2">
                    {next ? (
                        <Button width="full" onClick={() => onNext(next.year)}>
                            {nextAttackLabel(next)}
                        </Button>
                    ) : null}
                    <Button tone={next ? "bare" : "primary"} width="full" onClick={onReveal}>
                        {next ? "Stop here" : "Where it runs today"}
                    </Button>
                </div>
            }
        >
            <SurvivalHeading uniquelyDecodable={invention.uniquelyDecodable} />
            <p className="mb-4 text-ink-soft text-sm">{survivalNote(invention, outcome, era)}</p>
            {passed ? <LabPredecessor found={found} table={table} /> : null}
            <p className="mt-6 text-sm">
                Your code sends the sample passage in {invention.totalBits} bits.
                {passed ? ` The shortest possible is ${invention.optimalBits}.` : null}
            </p>
            <p className="mt-2 break-words font-mono text-ink-soft text-xs">{SAMPLE_NOTE}</p>
        </Screen>
    )
}
