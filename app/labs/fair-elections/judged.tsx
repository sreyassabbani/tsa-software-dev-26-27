import { PredecessorCard } from "@/components/stage/predecessor-card"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import type { AttackOutcome } from "@/engine/adversary"
import type { Recognition } from "@/engine/recognition"
import {
    describeVotingRule,
    type ElectionInvention,
    type ParadoxEvidence
} from "@/labs/fair-elections"
import { Failure } from "./failure"
import { RuleLines } from "./readings"

export type Outcome = AttackOutcome<ElectionInvention, ParadoxEvidence>
export type Found = Recognition<ElectionInvention>

const sameWinners = "Picks the same winners as yours in every comparison election."

function Predecessor({
    invention,
    found,
    theirs
}: {
    invention: ElectionInvention
    found: Found
    theirs: string
}) {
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
                <>
                    <RuleLines lines={describeVotingRule(invention.rule)} />
                    <p className="mt-2 font-mono text-(length:--text-mono-data)">
                        Picks {invention.burlingtonWinner} in reconstructed Burlington
                    </p>
                </>
            }
            theirs={<p className="text-ink-soft text-(length:--text-mono-data)">{theirs}</p>}
        />
    )
}

export function JudgedScreen({
    invention,
    outcome,
    found,
    era,
    onRepair,
    onReveal,
    onNext
}: {
    invention: ElectionInvention
    outcome: Outcome
    found: Found
    era: string
    onRepair: () => void
    onReveal: () => void
    onNext: (year: number) => void
}) {
    const top = <LabTopBar title="Fair Elections" detail={era} />
    if (outcome.kind === "broken") {
        return (
            <Screen
                top={top}
                dock={
                    <div className="flex flex-col gap-2">
                        <Button width="full" onClick={onRepair}>
                            Change your rule
                        </Button>
                        <Button tone="bare" width="full" onClick={onReveal}>
                            Who invented this?
                        </Button>
                    </div>
                }
            >
                <Failure outcome={outcome} />
            </Screen>
        )
    }
    const next = outcome.nextThreat
    return (
        <Screen
            top={top}
            dock={
                <div className="flex flex-col gap-2">
                    {next ? (
                        <Button width="full" onClick={() => onNext(next.year)}>
                            Next test: {next.name}
                        </Button>
                    ) : null}
                    <Button tone={next ? "bare" : "primary"} width="full" onClick={onReveal}>
                        {next ? "Stop here" : "See their story"}
                    </Button>
                </div>
            }
        >
            <p className="font-mono text-pass text-(length:--text-label) uppercase tracking-wider">
                ✓ Passed every test so far
            </p>
            <div className="mt-4">
                <Predecessor invention={invention} found={found} theirs={sameWinners} />
            </div>
        </Screen>
    )
}

export function RevealScreen({
    invention,
    found,
    onApply,
    onReplay
}: {
    invention: ElectionInvention
    found: Found
    onApply: () => void
    onReplay: () => void
}) {
    return (
        <Screen
            top={<LabTopBar title="Fair Elections" detail="Who did it first" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onApply}>
                        Try your own vote
                    </Button>
                    {found.kind === "recognized" ? (
                        <Button tone="bare" width="full" onClick={onReplay}>
                            Watch again
                        </Button>
                    ) : null}
                </div>
            }
        >
            <Predecessor
                invention={invention}
                found={found}
                theirs={
                    found.kind === "recognized"
                        ? sameWinners
                        : "None of the methods we compare picks the same winners every time."
                }
            />
        </Screen>
    )
}
