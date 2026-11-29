import { undid } from "./instruction-words"
import type { RuleStep } from "./rule"

export type Reading = {
    /** A question mark stands for a letter the adversary couldn't work out. */
    readonly plaintext: string
    readonly used: readonly string[]
    readonly tried: number
}

/** The sentences in the order the adversary worked: backwards through the instructions. */
export function tell(later: readonly RuleStep[], finish: string, earlier: readonly RuleStep[]) {
    const said = (steps: readonly RuleStep[]) =>
        steps
            .filter(
                (step) => !(step.kind === "move" && step.amount.kind === "fixed" && !step.amount.by)
            )
            .toReversed()
            .map(undid)
    return [...new Set([...said(later), finish, ...said(earlier)])]
}
