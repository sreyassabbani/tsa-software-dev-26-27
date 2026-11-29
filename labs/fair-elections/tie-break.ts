/** One strict order over the candidates, used whenever a rule's counts come out even. */
import { createRandom } from "../../engine/random"
import { type Election, lastPlaces } from "./ballots"
import type { TieBreak } from "./rule"

const drawSeed = 1

const alphabetical = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

/**
 * Candidates from most to least favored. `current` holds whoever is still in, so
 * last places are recounted after a removal. The draw is made over everyone who
 * started, so it never changes part way through a count.
 */
export function tieOrder(
    tieBreak: TieBreak,
    current: Election,
    everyone: readonly string[]
): readonly string[] {
    const sorted = [...current.candidates].sort(alphabetical)
    if (tieBreak === "alphabetical") return sorted
    if (tieBreak === "fewest-last") {
        const last = lastPlaces(current)
        // A stable sort leaves candidates with equal last places in alphabetical order.
        return sorted.sort((a, b) => (last.get(a) ?? 0) - (last.get(b) ?? 0))
    }
    const drawn = createRandom(drawSeed).shuffle([...everyone].sort(alphabetical))
    return sorted.sort((a, b) => drawn.indexOf(a) - drawn.indexOf(b))
}
