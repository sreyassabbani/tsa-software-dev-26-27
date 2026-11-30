import { Button } from "@/components/ui/button"
import {
    BURLINGTON_FINALISTS,
    detailQuestions,
    evaluateRule,
    type VotingReading,
    whereTheySplit
} from "@/labs/fair-elections"
import { BallotList, shortName } from "./ballots"
import type { Words } from "./invent"

export function RuleLines({ lines }: { lines: readonly string[] }) {
    return (
        <ol className="flex list-decimal flex-col gap-1 pl-5 text-(length:--text-body) leading-(--leading-body)">
            {lines.map((line) => (
                <li key={line}>{line}</li>
            ))}
        </ol>
    )
}

/** Ballots on which the first two readings part ways: the reason to choose. */
function Split({ readings }: { readings: readonly VotingReading[] }) {
    const [a, b] = readings
    const split = a && b ? whereTheySplit(a.rule, b.rule) : undefined
    if (!a || !b || !split) return null
    return (
        <div className="flex flex-col gap-2">
            <BallotList election={split.election} title="Ballots where the readings disagree" />
            <p className="text-(length:--text-body)">
                Reading 1 picks {shortName(evaluateRule(split.election, a.rule).winner)}. Reading 2
                picks {shortName(evaluateRule(split.election, b.rule).winner)}.
            </p>
        </div>
    )
}

function Choices({
    readings,
    picked,
    onPick
}: {
    readings: readonly VotingReading[]
    picked?: number
    onPick: (index: number) => void
}) {
    if (readings.length === 1) {
        return (
            <div className="paper-slip">
                <h2 className="mb-2 font-semibold">Here’s how your count works</h2>
                <RuleLines lines={readings[0]?.description ?? []} />
            </div>
        )
    }
    return (
        <div className="flex flex-col gap-3">
            <h2 className="font-semibold">Your words could be counted {readings.length} ways</h2>
            <p className="text-(length:--text-body) text-ink-soft">
                Pick the one you meant, or rewrite your sentence.
            </p>
            <div className="grid gap-3 md:grid-cols-2">
                {readings.map((reading, index) => (
                    <div
                        key={reading.description.join()}
                        className="paper-slip flex min-w-0 flex-col gap-3"
                    >
                        <h3 className="font-semibold text-(length:--text-mono-data)">
                            Reading {index + 1}
                        </h3>
                        <RuleLines lines={reading.description} />
                        <p className="text-ink-soft text-(length:--text-mono-data)">
                            On the reconstructed Burlington ballots it picks{" "}
                            {evaluateRule(BURLINGTON_FINALISTS, reading.rule).winner}.
                        </p>
                        <Button
                            tone={picked === index ? "primary" : "quiet"}
                            className="mt-auto"
                            aria-pressed={picked === index}
                            onClick={() => onPick(index)}
                        >
                            {picked === index ? "✓ " : ""}I meant reading {index + 1}
                        </Button>
                    </div>
                ))}
            </div>
            <Split readings={readings} />
        </div>
    )
}

/** Every sentence here is ours: nothing a model wrote reaches the screen. */
export function ReadingsView({ words, onPick }: { words: Words; onPick: (index: number) => void }) {
    switch (words.kind) {
        case "blank":
        case "unavailable":
            return null
        case "reading":
            return <p>Reading your words…</p>
        case "readings":
            return <Choices readings={words.readings} picked={words.picked} onPick={onPick} />
        case "needs-detail":
            return (
                <div className="paper-slip">
                    <h2 className="font-semibold">{detailQuestions[words.detail]}</h2>
                    <p className="mt-2 text-(length:--text-body) text-ink-soft">
                        Add your answer to your sentence, then have it read again.
                    </p>
                </div>
            )
        case "named-method":
            return (
                <div className="paper-slip">
                    <h2 className="font-semibold">Describe the steps instead of a name</h2>
                    <p className="mt-2 text-(length:--text-body) text-ink-soft">
                        You have a pencil and the ballots. What do you do, step by step?
                    </p>
                </div>
            )
        case "unsupported":
            return (
                <div className="paper-slip">
                    <h2 className="font-semibold">We couldn’t turn that into a count</h2>
                    <p className="mt-2 text-(length:--text-body) text-ink-soft">
                        Say what to count on these ballots and how that picks one winner. You can
                        also enter the steps yourself.
                    </p>
                </div>
            )
    }
}
