/**
 * The verdict screen. When Snag wins it shows the evidence as rows (the pair who
 * would both rather switch, or the student who gained by lying) and leaves the fix
 * to the learner. When the rule holds it sets the learner's rule beside history's.
 */
import { FailurePanel, type FailureRow } from "@/components/stage/failure-panel"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import type { AttackOutcome } from "@/engine/adversary"
import type { Recognition } from "@/engine/recognition"
import {
    describeMatchRule,
    type MatchEvidence,
    type MatchInvention,
    nobel2012
} from "@/labs/school-match"

export type Outcome = AttackOutcome<MatchInvention, MatchEvidence>
export type Found = Recognition<MatchInvention>

export function SchoolJudged({
    invention,
    outcome,
    found,
    era,
    onRepair,
    onReveal,
    onNext
}: {
    invention: MatchInvention
    outcome: Outcome
    found: Found
    era: string
    onRepair: () => void
    onReveal: () => void
    onNext: (year: number) => void
}) {
    const top = <LabTopBar title="Who Gets Which School" detail={era} />
    if (outcome.kind === "broken") {
        const ev = outcome.evidence
        const rows: FailureRow[] =
            ev.kind === "blocking-pair"
                ? [
                      {
                          label: "Student placed",
                          value: `${ev.pair.student} → ${ev.pair.studentHas}`
                      },
                      { label: "School took", value: `${ev.pair.school} → ${ev.pair.schoolHas}` },
                      { label: "Both prefer", value: `${ev.pair.student} ↔ ${ev.pair.school}` }
                  ]
                : [
                      { label: "Honest list", value: `${ev.student} → ${ev.honestSchool}` },
                      { label: "Ranked first instead", value: ev.liedList[0] ?? "" },
                      { label: "New seat", value: `${ev.student} → ${ev.liedSchool}` }
                  ]
        const explanation =
            ev.kind === "blocking-pair"
                ? `${ev.pair.student} prefers ${ev.pair.school} over ${ev.pair.studentHas}, and ${ev.pair.school} prefers ${ev.pair.student} over ${ev.pair.schoolHas}. They would both rather switch.`
                : `${ev.student} got a better school by putting ${ev.liedList[0]} ahead of their true favorite.`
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
                <FailurePanel
                    technique={{
                        ...outcome.technique,
                        when: outcome.technique.when ?? String(outcome.technique.year)
                    }}
                    rows={rows}
                    explanation={explanation}
                />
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
                            Try {next.when ?? next.year}
                        </Button>
                    ) : null}
                    <Button tone={next ? "bare" : "primary"} width="full" onClick={onReveal}>
                        {next ? "Who invented this?" : "Where it runs today"}
                    </Button>
                    <Button tone="bare" width="full" onClick={onRepair}>
                        Try another rule
                    </Button>
                </div>
            }
        >
            <PredecessorCard
                predecessor={
                    found.kind === "recognized"
                        ? {
                              kind: "recognized",
                              name: found.family.name,
                              by: found.family.by,
                              year: String(found.family.year),
                              quote: {
                                  text: nobel2012.quote,
                                  citation: "Nobel Prize 2012 Press Release",
                                  source: nobel2012.source
                              }
                          }
                        : { kind: "unknown" }
                }
                yours={
                    <ul className="space-y-1 text-sm">
                        {describeMatchRule(invention.rule).map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                }
                theirs={
                    <p className="text-ink-soft text-sm">
                        Placed all {Object.keys(invention.sampleMatch).length} students with{" "}
                        {invention.sampleBlockingPairs.length} blocking pairs.
                    </p>
                }
            />
        </Screen>
    )
}
