/**
 * What each position of a code carries, read from its codebook: which message bits
 * it looks at. Two rules written differently give the same answer.
 */
import { formatBits } from "./code"
import type { QrInvention } from "./invention"
import { allMessages, bitGroups, checkOnes } from "./table"

type Position = { readonly covers: readonly number[]; readonly flipped: boolean }

const meanings = new Map<string, Position>(
    bitGroups.flatMap((covers) =>
        (["odd", "even"] as const).map((when) => [
            checkOnes(covers, when).join(),
            { covers, flipped: when === "even" }
        ])
    )
)

/** Nothing if some position isn't an odd-or-even count of message bits. */
export function sentPositions({
    codebook,
    codewordLength
}: QrInvention): readonly Position[] | undefined {
    const positions = Array.from({ length: codewordLength }, (_, i) => {
        const ones = allMessages.filter((message) =>
            codebook.some((e) => formatBits(e.word) === message && e.codeword[i] === 1)
        )
        return meanings.get(ones.join())
    })
    return positions.every((p) => p !== undefined) ? (positions as Position[]) : undefined
}

/** Every position is a plain copy, and each message bit goes out `times` times. */
export function copiesEach(invention: QrInvention, times: number): boolean {
    const positions = sentPositions(invention)
    return (
        positions?.length === 4 * times &&
        [0, 1, 2, 3].every(
            (bit) =>
                positions.filter(
                    ({ covers, flipped }) => !flipped && covers.length === 1 && covers[0] === bit
                ).length === times
        )
    )
}

/**
 * The message once, plus `extras` bits that each look at a different set of `size`
 * message bits, with every message bit looked at equally often where that is possible.
 */
export function messagePlus(invention: QrInvention, extras: number, size: number): boolean {
    const positions = sentPositions(invention)
    if (positions?.length !== 4 + extras) return false
    const plain = positions.filter((p) => p.covers.length === 1 && !p.flipped)
    if (new Set(plain.map((p) => p.covers[0])).size !== 4 || plain.length !== 4) return false
    const groups = positions.filter((p) => p.covers.length === size)
    if (groups.length !== extras) return false
    if (new Set(groups.map((p) => p.covers.join())).size !== extras) return false
    // Four pairs only make a square when no bit is in three of them.
    return (
        size !== 2 ||
        [0, 1, 2, 3].every((bit) => groups.filter((p) => p.covers.includes(bit)).length === 2)
    )
}
