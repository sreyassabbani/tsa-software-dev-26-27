import { recognize } from "./families"
import type { TreatmentRule } from "./rule-create"

/** Reveal only after the learner has made their allocation. */
export function revealFor(rule: TreatmentRule) {
    const family = recognize(rule)
    return {
        family,
        title:
            family === "restricted-randomization"
                ? "Restricted randomization"
                : family === "fixed-balanced"
                  ? "A fixed balanced split"
                  : "An unbalanced split"
    }
}
