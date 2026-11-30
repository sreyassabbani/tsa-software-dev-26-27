/**
 * The secrets-in-public lab's public surface: its exports, the historical families
 * a rule is recognised as, and the numbers shown about it. The families read the
 * learner's two choices directly, and each rule matches exactly one.
 */
import type { Measurement } from "../../engine/lab"
import type { Family } from "../../engine/recognition"
import { arsenal, type KeyInvention } from "./arsenal"
import type { KeyFamilyId } from "./beats"
import { diffieHellman } from "./history"
import { PARAMS } from "./rule"

export { arsenal, createInvention, type KeyEvidence, type KeyInvention } from "./arsenal"
export { cruxFor, followUpCase, type KeyFamilyId, open, revealFor } from "./beats"
export { diffieHellman, gchq } from "./history"
export {
    type ClockSize,
    createKeyRule,
    describeKeyRule,
    type ExchangeTranscript,
    type KeyRule,
    type MixingOp,
    PARAMS,
    runExchange
} from "./rule"

// Snag starts in 1976 with only the undo attack; the small-clock search arrives a year later.
export const firstEra = diffieHellman.year

type KeyFamily = Family<KeyInvention> & {
    readonly id: KeyFamilyId
    readonly source: string
}

export const families = [
    {
        id: "power-large",
        name: "Diffie–Hellman key exchange",
        by: diffieHellman.by,
        year: diffieHellman.year,
        source: diffieHellman.source,
        matches: ({ rule }) => rule.mixing === "power-clock" && rule.clockSize === "large"
    },
    {
        id: "power-small",
        name: "Small-clock key exchange",
        by: diffieHellman.by,
        year: diffieHellman.year,
        source: diffieHellman.source,
        matches: ({ rule }) => rule.mixing === "power-clock" && rule.clockSize === "small"
    },
    {
        id: "arithmetic",
        name: "Invertible clock arithmetic",
        by: "Modular addition / multiplication",
        year: diffieHellman.year,
        source: diffieHellman.source,
        matches: ({ rule }) => rule.mixing === "add-clock" || rule.mixing === "multiply-clock"
    },
    {
        id: "plain",
        name: "Unprotected secret",
        by: "Open channel",
        year: diffieHellman.year,
        source: diffieHellman.source,
        matches: ({ rule }) => rule.mixing === "send-direct"
    }
] as const satisfies readonly KeyFamily[]

export function measure({ rule, transcript }: KeyInvention): readonly Measurement[] {
    return [
        {
            id: "clock",
            label: "Clock size",
            value: PARAMS[rule.clockSize].mod,
            unit: "",
            better: "higher"
        },
        {
            id: "agreed",
            label: "Both keys match",
            value: transcript.agreed ? 1 : 0,
            unit: transcript.agreed ? "(yes)" : "(no)",
            better: "higher"
        }
    ]
}

export { arsenal as keyArsenal }
