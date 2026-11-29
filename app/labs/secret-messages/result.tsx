import { FailurePanel, type FailureRow } from "@/components/stage/failure-panel"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { blocks, homophonicSymbolCount } from "@/labs/secret-messages"
import { type FamilyId, theirsRows } from "@/labs/secret-messages/reveal"
import { type DraftStep, toCipherStep } from "./draft"
import type { Found, Outcome } from "./judge"

function describe(step: DraftStep): string {
    const name = blocks.find((block) => block.id === step.kind)?.name ?? step.kind
    const cipher = toCipherStep(step)
    switch (cipher.kind) {
        case "shift":
            return `${name} by ${((cipher.by % 26) + 26) % 26}`
        case "substitution":
            return `${name}: ${step.kind === "substitution" ? step.pairs.map((p) => p.join("↔")).join(" ") || "none" : ""}`
        case "repeating-key":
        case "autokey":
            return `${name}: ${cipher.keyword}`
        case "transposition":
            return `${name}: ${cipher.columns} columns`
        case "decoys":
            return `${name}: ${cipher.letters} every ${cipher.every} letters`
        case "homophonic":
            return `${name}: ${cipher.spread} (${homophonicSymbolCount(cipher.spread)} symbols)`
        case "one-time-pad":
            return `${name}: ${cipher.key.length} random letters`
    }
}

export function describeSteps(steps: readonly DraftStep[]): readonly string[] {
    return steps.map(describe)
}

export function YourCipher({ steps }: { steps: readonly DraftStep[] }) {
    return (
        <ol className="flex flex-col gap-1 font-mono text-sm">
            {steps.map((step, i) => (
                <li key={`${step.kind}-${i}`}>{describe(step)}</li>
            ))}
        </ol>
    )
}

export function Predecessor({ found, steps }: { found: Found; steps: readonly DraftStep[] }) {
    return (
        <PredecessorCard
            predecessor={
                found.kind === "recognized"
                    ? {
                          kind: "recognized",
                          name: found.family.name,
                          by: found.family.by,
                          year: found.family.when
                      }
                    : { kind: "unknown" }
            }
            yours={<YourCipher steps={steps} />}
            theirs={
                found.kind === "recognized" ? (
                    <ul className="flex flex-col gap-1 font-mono text-sm">
                        {theirsRows(found.family.id as FamilyId).map((row, i) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: rows may repeat
                            <li key={`${row}-${i}`}>{row}</li>
                        ))}
                    </ul>
                ) : undefined
            }
        />
    )
}

/** The smallest concrete failure, in rows a judge can check by eye. */
export function WhatBroke({ outcome }: { outcome: Extract<Outcome, { kind: "broken" }> }) {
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
                label: "Decoys removed",
                value: `${evidence.removed} letters (${evidence.sampleDecoys}) every ${evidence.every}`
            },
            { label: "Then read", value: `${read}…` }
        ]
        explanation =
            "Your decoys sat at the same spacing every time, and only a few different letters filled those spots. Take them out and the real message is underneath."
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
            "Your keyword repeats. When the same word in the message lines up with the same part of the keyword, it scrambles the same way twice. The gap between repeats gives away the keyword’s length, and then each position is a simple shift."
    }
    return <FailurePanel technique={technique} rows={rows} explanation={explanation} />
}
