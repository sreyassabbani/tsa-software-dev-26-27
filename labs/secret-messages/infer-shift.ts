/** The simplest patterns that explain how far each letter of an example moved. */
import { alphabet, letterIndex, wrap } from "./cipher"
import type { Amount } from "./rule"
import { type Shape, wordPlaces } from "./shape"

/** A pattern needs this many letters it predicted, beyond the ones used to guess it. */
const proof = 3

function climb(
    shifts: readonly number[],
    places: readonly number[],
    from: "message" | "word"
): Amount | undefined {
    const first = places.indexOf(0)
    const second = places.indexOf(1)
    if (first < 0 || second < 0 || shifts.length < proof + 2) return
    const start = shifts[first] as number
    const step = wrap((shifts[second] as number) - start)
    const fits = shifts.every((by, i) => by === wrap(start + step * (places[i] as number)))
    if (step !== 0 && fits) return { kind: "position", from, start, step }
}

/** The shortest first word after which `source` names every later shift. */
function followed(
    shifts: readonly number[],
    source: string,
    after: "message" | "scrambled" | "repeat",
    shortest = 1
): Amount | undefined {
    for (let length = shortest; length <= Math.min(32, shifts.length - proof); length++) {
        const fits = shifts.every(
            (by, i) => i < length || by === letterIndex(source[i - length] as string)
        )
        if (fits) {
            const keyword = shifts.slice(0, length).map((by) => alphabet[by])
            return { kind: "keyword", keyword: keyword.join(""), after }
        }
    }
}

export function inferAmounts(plain: string, scrambled: string, shape: Shape): readonly Amount[] {
    const shifts = Array.from(plain, (letter, i) =>
        wrap(letterIndex(scrambled[i] as string) - letterIndex(letter))
    )
    if (shifts.every((by) => by === shifts[0])) {
        return [{ kind: "fixed", by: shifts[0] as number }]
    }
    const climbs = [
        climb(
            shifts,
            shifts.map((_, i) => i),
            "message"
        ),
        climb(shifts, wordPlaces(shape), "word")
    ].filter((amount) => amount !== undefined)
    const key = shifts.map((by) => alphabet[by]).join("")
    // A steady climb is a simpler account than a repeating word that happens to spell it.
    const repeating = climbs.length === 0 ? followed(shifts, key, "repeat", 2) : undefined
    return [
        ...climbs,
        repeating,
        followed(shifts, plain, "message"),
        followed(shifts, scrambled, "scrambled")
    ].filter((amount) => amount !== undefined)
}
