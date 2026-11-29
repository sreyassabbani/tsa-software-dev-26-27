/** Historical codes, recognized by what they send: its length and how far apart messages are. */
import type { Family } from "../../engine/recognition"
import type { QrFamilyId } from "./beats"
import { cardTrick, hamming, modelV, reedSolomon } from "./history"
import type { QrInvention } from "./invention"

type QrFamily = Family<QrInvention> & {
    readonly id: QrFamilyId
    readonly source: string
}

export const families = [
    {
        id: "hamming-7-4",
        name: "Hamming(7,4)",
        by: hamming.by,
        year: hamming.year,
        source: hamming.source,
        matches: (inv) => inv.codewordLength === 7 && inv.minDistance === 3
    },
    {
        id: "grid-parity",
        name: "Row-and-column parity",
        by: cardTrick.by,
        year: cardTrick.year,
        source: cardTrick.source,
        matches: (inv) => inv.codewordLength === 8 && inv.minDistance === 3
    },
    {
        id: "repetition-3",
        name: "3× Repetition code",
        by: "Triple modular redundancy",
        year: 1950,
        source: hamming.source,
        matches: (inv) => inv.codewordLength === 12 && inv.minDistance === 3
    },
    {
        id: "repetition-5",
        name: "5× Repetition code",
        by: "5× majority voting",
        year: 1950,
        source: reedSolomon.source,
        matches: (inv) => inv.codewordLength === 20 && inv.minDistance === 5
    },
    {
        id: "single-parity",
        name: "Single parity bit",
        by: "Parity check",
        year: 1947,
        source: modelV.source,
        matches: (inv) => inv.codewordLength === 5 && inv.minDistance === 2
    }
] as const satisfies readonly QrFamily[]
