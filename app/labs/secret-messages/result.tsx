import { FailurePanel, type FailureRow } from "@/components/stage/failure-panel"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { type FamilyId, revealSpecs, theirsRows } from "@/labs/secret-messages/reveal"
import type { Found, Outcome } from "./judge"

function Rows({ rows }: { rows: readonly string[] }) {
    return (
        <ol className="flex flex-col gap-1.5 text-sm leading-snug">
            {rows.map((row, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: rows may repeat
                <li key={`${row}-${i}`}>{row}</li>
            ))}
        </ol>
    )
}

export function Predecessor({ found, yours }: { found: Found; yours: readonly string[] }) {
    return (
        <PredecessorCard
            predecessor={
                found.kind === "recognized"
                    ? {
                          kind: "recognized",
                          name: found.family.name,
                          by: found.family.by,
                          year: found.family.when,
                          quote: revealSpecs[found.family.id as FamilyId].quote
                      }
                    : { kind: "unknown" }
            }
            yours={<Rows rows={yours} />}
            theirs={
                found.kind === "recognized" ? (
                    <Rows rows={theirsRows(found.family.id as FamilyId)} />
                ) : undefined
            }
        />
    )
}

/** The smallest concrete failure, in rows a judge can check by eye. */
export function WhatBroke({
    outcome,
    instructions
}: {
    outcome: Extract<Outcome, { kind: "broken" }>
    /** What the learner told their friend, which the adversary holds from 1883. */
    instructions: readonly string[]
}) {
    const { evidence, technique } = outcome
    const read = evidence.plaintext.slice(0, 24)
    let rows: FailureRow[]
    let explanation: string
    if (evidence.kind === "letter-counting") {
        rows = [
            {
                label: "Most common",
                value: `${evidence.frequency.symbol}, ${evidence.frequency.count} times`
            },
            { label: "Matched to", value: evidence.frequency.firstGuess },
            { label: "Then read", value: `${read}…` }
        ]
        explanation =
            "Every letter always became the same symbol, so your most common symbol gave away E, and the rest followed."
    } else if (evidence.kind === "captured-instructions") {
        rows = [
            { label: "Versions tried", value: String(evidence.tried) },
            { label: "Then read", value: `${read}…` }
        ]
        explanation = `I had the instructions you gave your friend. ${evidence.used.join(" ")}`
    } else if (evidence.kind === "autokey") {
        rows = [
            { label: "Your starting key", value: evidence.primer },
            { label: "Then read", value: `${read}…` }
        ]
        explanation =
            "Once your starting key runs out, the message becomes its own key. Guess the short start, and every letter you recover unlocks a later one, so the whole message unrolls."
    } else if (evidence.kind === "transposition") {
        rows = [
            { label: "Column width", value: `${evidence.columns} columns` },
            { label: "Then read", value: `${read}…` }
        ]
        explanation =
            "Every original letter was still there, just moved. Writing the message out in 2 to 12 columns until English words line up puts it back in order."
    } else if (evidence.kind === "decoys") {
        rows = [
            {
                label: "Extra letters removed",
                value: `${evidence.removed} letters (${evidence.sampleDecoys}) every ${evidence.every}`
            },
            { label: "Then read", value: `${read}…` }
        ]
        explanation =
            "Your extra letters sat the same distance apart every time, and only a few different letters filled those spots. Without them, the real message is underneath."
    } else {
        const repeat = evidence.repeats[0]
        rows = [
            ...(repeat
                ? [{ label: "Repeated", value: `${repeat.chunk}, ${repeat.spacing} letters apart` }]
                : []),
            { label: "Key length", value: `${evidence.period} letters` },
            { label: "Then read", value: `${read}…` }
        ]
        explanation =
            "Your word repeats. When the same part of the message lines up with the same part of your word, it scrambles the same way twice. The gap between repeats gives away your word’s length, and then each position moves by one fixed amount."
    }
    const panel = <FailurePanel technique={technique} rows={rows} explanation={explanation} />
    if (evidence.kind !== "captured-instructions") return panel
    return (
        <>
            <section aria-labelledby="captured" className="paper-slip">
                <h2 id="captured" className="section-label mb-2">
                    The instructions I have
                </h2>
                <Rows rows={instructions} />
            </section>
            {panel}
        </>
    )
}
