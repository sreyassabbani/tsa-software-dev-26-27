import { FailurePanel, type FailureRow } from "@/components/stage/failure-panel"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { blocks } from "@/labs/secret-messages"
import { type DraftStep, toCipherStep } from "./draft"
import type { Found, Outcome } from "./judge"

/** What each method does, in one line. A description of the method, not a historical claim. */
const howTheirsWorks: Record<string, string> = {
    "one-time-pad": "A random key as long as the message, used once.",
    autokey: "A keyword starts the key; the message itself continues it.",
    bellaso: "A keyword, repeated, sets each letter's shift.",
    caesar: "Every letter moves the same distance down the alphabet.",
    substitution: "Each letter always becomes the same other letter."
}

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
        case "one-time-pad":
            return `${name}: ${cipher.key.length} random letters`
    }
}

export function YourCipher({ steps }: { steps: readonly DraftStep[] }) {
    return (
        <ol className="flex flex-col gap-1 font-mono text-sm">
            {steps.map((step) => (
                <li key={step.kind}>{describe(step)}</li>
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
                    <p className="text-sm leading-snug">{howTheirsWorks[found.family.id]}</p>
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
            "Every letter always became the same symbol, so your most common symbol gave away E, and the rest followed. To survive, the same letter has to come out differently each time."
    } else if (evidence.kind === "autokey") {
        rows = [
            { label: "Your primer", value: evidence.primer },
            { label: "Then read", value: `${read}…` }
        ]
        explanation =
            "After the primer, your message is its own key. Guess the short primer and every letter you recover gives you the key for a later one, so the whole message unrolls."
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
            "Your key repeats, so the same stretch of message under the same stretch of key gives the same chunk. The spacing between repeats gives away the key's length, and then each column is just a shift."
    }
    return <FailurePanel technique={technique} rows={rows} explanation={explanation} />
}
