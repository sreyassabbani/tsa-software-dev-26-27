import { FailurePanel } from "@/components/stage/failure-panel"
import { BURLINGTON_ELECTION_NAME } from "@/labs/fair-elections"
import { BallotList, shortName } from "./ballots"
import type { Outcome } from "./judged"
import { PairwiseGrid } from "./pairwise-grid"
import { SourceNote } from "./source-note"

/** The smallest unfair result found: ballots and winners only, never a repair. */
export function Failure({ outcome }: { outcome: Extract<Outcome, { kind: "broken" }> }) {
    const evidence = outcome.evidence
    const { technique } = outcome
    const facts =
        evidence.kind === "condorcet-failure"
            ? {
                  rows: [
                      {
                          label: "Wins every one-on-one",
                          value: shortName(evidence.condorcetWinner)
                      },
                      { label: "Your rule picks", value: shortName(evidence.ruleWinner) }
                  ],
                  explanation: `Against any one rival, more voters prefer ${shortName(evidence.condorcetWinner)}. Your rule picks ${shortName(evidence.ruleWinner)} anyway.`
              }
            : {
                  rows: [
                      { label: "Your rule picks", value: shortName(evidence.originalWinner) },
                      {
                          label: `Without ${shortName(evidence.droppedLoser)}`,
                          value: shortName(evidence.newWinner)
                      }
                  ],
                  explanation: `${shortName(evidence.droppedLoser)} wasn’t winning. Taking ${shortName(evidence.droppedLoser)} off every ballot changes the winner from ${shortName(evidence.originalWinner)} to ${shortName(evidence.newWinner)}.`
              }
    const reconstructed = evidence.electionName === BURLINGTON_ELECTION_NAME
    return (
        <div className="flex flex-col gap-4">
            <FailurePanel
                technique={{
                    name: technique.name,
                    by: technique.by,
                    when: technique.when ?? String(technique.year)
                }}
                rows={facts.rows}
                explanation={`${facts.explanation} Found in the ${evidence.electionName}. Sets of ballots checked: ${evidence.checked}.`}
            />
            <BallotList
                election={evidence.election}
                title={reconstructed ? "The reconstructed ballots" : "The ballots"}
            />
            <PairwiseGrid election={evidence.election} title="Who beats whom, one-on-one" />
            {reconstructed ? <SourceNote /> : null}
        </div>
    )
}
