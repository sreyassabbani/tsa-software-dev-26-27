/** Historical codes, recognized by which bits they send, in any order. */
import type { Family } from "../../engine/recognition"
import type { QrFamilyId } from "./beats"
import { cardTrick, hamming } from "./history"
import type { QrInvention } from "./invention"
import { copiesEach, messagePlus } from "./sent-bits"

type QrFamily = Family<QrInvention> & {
    readonly id: QrFamilyId
    readonly source: string
}

/** 1950 is the date of the Hamming paper that describes these codes, not of the idea itself. */
export const families = [
    {
        id: "hamming-7-4",
        name: "Hamming(7,4)",
        by: hamming.by,
        year: hamming.year,
        source: hamming.source,
        // Three different bits, each looking at three of the four.
        matches: (inv) => messagePlus(inv, 3, 3)
    },
    {
        id: "grid-parity",
        name: "Row-and-column parity",
        by: cardTrick.by,
        year: cardTrick.year,
        source: cardTrick.source,
        // Four different pairs with every bit in two of them: the sides of a square.
        matches: (inv) => messagePlus(inv, 4, 2)
    },
    {
        id: "repetition-3",
        name: "3× Repetition code",
        by: "As described by Hamming",
        year: 1950,
        source: hamming.source,
        matches: (inv) => copiesEach(inv, 3)
    },
    {
        id: "repetition-5",
        name: "5× Repetition code",
        by: "As described by Hamming",
        year: 1950,
        source: hamming.source,
        matches: (inv) => copiesEach(inv, 5)
    },
    {
        id: "single-parity",
        name: "Single parity bit",
        by: "As described by Hamming",
        year: 1950,
        source: hamming.source,
        matches: (inv) => messagePlus(inv, 1, 4)
    }
] as const satisfies readonly QrFamily[]
