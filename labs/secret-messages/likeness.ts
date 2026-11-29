/**
 * Friedman's index of coincidence: the chance that two letters picked from one
 * group are the same. English is uneven, so it scores high. Mixing several shifts
 * evens the counts out. Split by the right key length, every group is one shift.
 * Rearranging the message first removes repeated chunks but leaves this intact.
 */
import { countOccurrences, indexOfCoincidence } from "../../engine/counting"
import { isExtra, type Lens } from "./lens"
import { ruleLimits } from "./rule"

/** Fewer letters in a group than this and the count is mostly chance. */
const groupSize = 12

/** The `keep` key lengths whose groups look most uneven, best first. */
export function likelyPeriods(text: string, lens: Lens, keep: number): readonly number[] {
    const longest = Math.min(ruleLimits.keyword, Math.floor(text.length / groupSize))
    const scored = Array.from({ length: longest }, (_, i) => {
        const period = i + 1
        const groups = Array.from({ length: period }, (): string[] => [])
        for (let at = 0; at < text.length; at++) {
            if (!isExtra(lens, at)) groups[at % period]?.push(text[at] as string)
        }
        const total = groups.reduce(
            (sum, group) => sum + indexOfCoincidence(countOccurrences(group)),
            0
        )
        return { period, alike: total / period }
    })
    return scored
        .sort((a, b) => b.alike - a.alike || a.period - b.period)
        .slice(0, keep)
        .map(({ period }) => period)
}
