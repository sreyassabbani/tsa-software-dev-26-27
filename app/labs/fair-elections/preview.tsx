import { Tally } from "@/components/stage/tally"
import {
    BURLINGTON_FINALISTS,
    burlingtonSource,
    evaluateRule,
    type Measure,
    type Round,
    type VotingRule
} from "@/labs/fair-elections"
import { shortName } from "./ballots"
import { PairwiseGrid } from "./pairwise-grid"

const measured: Record<Measure, string> = {
    points: "Points",
    "first-choices": "Ballots with each one 1st",
    "last-places": "Ballots with each one last (fewer is better)",
    wins: "One-on-one matchups won"
}

function RoundTally({ round, title, winner }: { round: Round; title: string; winner: string }) {
    return (
        <div>
            <p className="mb-2 text-ink-soft text-(length:--text-mono-data)">{title}</p>
            <Tally
                entries={round.scores.map((s) => ({
                    label: shortName(s.candidate),
                    count: s.score
                }))}
                highlight={shortName(round.removed ?? winner)}
                caption={round.removed ? `Removed: ${shortName(round.removed)}` : undefined}
            />
        </div>
    )
}

/** What the learner's own rule does with the reconstructed Burlington ballots. */
export function Preview({ rule }: { rule: VotingRule }) {
    const { winner, rounds } = evaluateRule(BURLINGTON_FINALISTS, rule)
    return (
        <div className="flex flex-col gap-4">
            <p aria-live="polite" className="font-semibold text-(length:--text-section-heading)">
                Your rule picks <span className="text-accent">{winner}</span>
            </p>
            {rounds.map((round, index) => (
                <RoundTally
                    // biome-ignore lint/suspicious/noArrayIndexKey: rounds are positional
                    key={index}
                    round={round}
                    winner={winner}
                    title={`${rounds.length > 1 ? `Count ${index + 1}: ` : ""}${measured[round.measure]}`}
                />
            ))}
            <PairwiseGrid election={BURLINGTON_FINALISTS} title="Who beats whom, one-on-one" />
            <p className="text-ink-soft text-(length:--text-label)">
                Ballots reconstructed from the official 2009 counts. Source:{" "}
                {burlingtonSource.label}
            </p>
        </div>
    )
}
