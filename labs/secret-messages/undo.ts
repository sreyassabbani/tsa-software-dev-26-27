/** Undoes known steps one at a time, dropping a version as soon as it can't be right. */
import type { Rule, RuleStep } from "./rule"
import { decryptRule, shapeAfter } from "./rule-run"
import { fitShape, type Shape } from "./shape"

/** How many letters there were before these steps added their extra ones. */
export function lengthBefore(steps: readonly RuleStep[], length: number): number {
    return steps
        .toReversed()
        .reduce(
            (left, step) =>
                step.kind === "decoys" ? left - Math.floor(left / (step.every + 1)) : left,
            length
        )
}

/**
 * Extra letters come from a short list used in turn, so the ones taken out must
 * repeat in step with that list. A later letter-for-letter change keeps that true.
 * A wrong gap takes out ordinary letters, which don't repeat.
 */
export function extrasRepeat(text: string, every: number, listLength: number): boolean {
    for (let at = every, taken = 0; at < text.length; at += every + 1, taken++) {
        const first = every + (taken % listLength) * (every + 1)
        if (text[at] !== text[first]) return false
    }
    return true
}

/** The text before these steps, or nothing if the extra letters show the version is wrong. */
export function undoSteps(
    steps: readonly RuleStep[],
    scrambled: string,
    shape: Shape
): string | undefined {
    if (steps.length === 0) return scrambled
    const written = scrambled.includes(" ") ? scrambled.split(" ").length : scrambled.length
    let current = fitShape(shape, lengthBefore(steps, written))
    const shapes = steps.map((step) => {
        const before = current
        current = shapeAfter(current, step)
        return before
    })
    let text = scrambled
    for (let i = steps.length - 1; i >= 0; i--) {
        const step = steps[i] as RuleStep
        if (step.kind === "decoys" && !extrasRepeat(text, step.every, step.letters.length)) return
        text = decryptRule({ steps: [step] } as unknown as Rule, text, shapes[i] as Shape)
    }
    return text
}
