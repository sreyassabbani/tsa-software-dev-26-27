import { doubleFlipCases, singleFlipCases } from "./arsenal"
import type { QrInvention } from "./invention"
import { readOutcome, readSmudge, runSmudge, type Smudge, smudgeKey } from "./smudge"

type Scope = "one-square-held" | "one-square-broke"
type Contrast = "different-result" | "different-squares" | "different-message" | "same-smudge"

export type SmudgeSearch =
    | { kind: "held" }
    | { kind: "broken"; example: Smudge; scope: Scope; contrast?: Contrast }

const ranks = {
    "same-smudge": 0,
    "different-message": 1,
    "different-squares": 2,
    "different-result": 3
} satisfies Record<Contrast, number>

const spotsKey = ({ spots }: Smudge) => [...spots].sort((a, b) => a - b).join(",")

/** Try the smallest damage first within each kind of result the learner has yet to see. */
export function findSmudge(invention: QrInvention, tried: readonly Smudge[]): SmudgeSearch {
    const failures = tried.flatMap((example) => {
        const result = runSmudge(invention, example)
        return result.correct ? [] : [{ example, outcome: result.outcome }]
    })
    const outcomes = new Set(failures.map(({ outcome }) => outcome))
    const patterns = new Set(failures.map(({ example }) => spotsKey(example)))
    const seen = new Set(failures.map(({ example }) => smudgeKey(example)))

    const { codebook, codewordLength } = invention
    const attacks = [
        singleFlipCases(codebook, codewordLength),
        doubleFlipCases(codebook, codewordLength)
    ]
    let scope: Scope = "one-square-held"
    let best: { example: Smudge; contrast: Contrast } | undefined

    for (const cases of attacks) {
        for (const { entry, indices } of cases) {
            const { decoded } = readSmudge(entry.codeword, indices, codebook)
            const outcome = readOutcome(entry.word, decoded)
            if (outcome === "clean" || outcome === "fixed") continue
            if (indices.length === 1) scope = "one-square-broke"
            const example = { message: entry.word, spots: indices }
            if (!failures.length) return { kind: "broken", example, scope }
            if (!outcomes.has(outcome))
                return { kind: "broken", example, scope, contrast: "different-result" }
            const contrast = !patterns.has(spotsKey(example))
                ? "different-squares"
                : seen.has(smudgeKey(example))
                  ? "same-smudge"
                  : "different-message"
            if (!best || ranks[contrast] > ranks[best.contrast]) best = { example, contrast }
        }
    }
    return best ? { kind: "broken", ...best, scope } : { kind: "held" }
}
