/**
 * The adversary: the character who tries to break every invention.
 *
 * It only knows the attacks that existed in its current era, so history sets
 * the difficulty. A cipher that survives 1586 can still fall in 1863, the year
 * Friedrich Kasiski published his method, exactly as Bellaso's cipher did.
 * Every attack is deterministic code, so the same invention always breaks the
 * same way and the team can explain exactly why.
 */

/** One attack, dated to when it was first published. */
export type Technique<Subject, Evidence> = {
    readonly id: string
    /** What the attack does, in plain words: "Counting letters". */
    readonly name: string
    /** Who published it: "Al-Kindi". */
    readonly by: string
    /** When it became available. Used for ordering and for era checks. */
    readonly year: number
    /** How the date reads on screen when the year alone would mislead: "the 800s". */
    readonly when?: string
    readonly attempt: (subject: Subject) => Attempt<Evidence>
}

/** What one technique did. `Evidence` is the concrete case the learner gets shown. */
export type Attempt<Evidence> =
    | { readonly kind: "held" }
    | { readonly kind: "broke"; readonly evidence: Evidence }

export type AttackOutcome<Subject, Evidence> =
    | {
          readonly kind: "broken"
          readonly technique: Technique<Subject, Evidence>
          readonly evidence: Evidence
          /** Every technique tried, oldest first, ending with the one that worked. */
          readonly tried: readonly Technique<Subject, Evidence>[]
      }
    | {
          readonly kind: "survived"
          readonly tried: readonly Technique<Subject, Evidence>[]
          /** The next technique history invented, if any: what will come for this invention. */
          readonly nextThreat: Technique<Subject, Evidence> | undefined
      }

export type Arsenal<Subject, Evidence> = {
    /** Every technique, oldest first. */
    readonly techniques: readonly Technique<Subject, Evidence>[]
    /** The techniques known in a given year, oldest first. */
    knownAt(era: number): readonly Technique<Subject, Evidence>[]
    /** The first technique published after a given year. */
    nextAfter(era: number): Technique<Subject, Evidence> | undefined
    /** Tries every technique known in `era`, oldest first. The first one that works wins. */
    attack(subject: Subject, era: number): AttackOutcome<Subject, Evidence>
}

export function createArsenal<Subject, Evidence>(
    techniques: readonly Technique<Subject, Evidence>[]
): Arsenal<Subject, Evidence> {
    if (techniques.length === 0) {
        throw new RangeError("an arsenal needs at least one technique")
    }
    const ids = new Set<string>()
    for (const technique of techniques) {
        if (ids.has(technique.id)) {
            throw new RangeError(`duplicate technique id: ${technique.id}`)
        }
        if (!Number.isFinite(technique.year)) {
            throw new RangeError(`technique ${technique.id} needs a finite year`)
        }
        ids.add(technique.id)
    }

    // Array.prototype.sort is stable, so techniques from the same year keep the given order.
    const ordered = [...techniques].sort((a, b) => a.year - b.year)
    const knownAt = (era: number) => {
        if (!Number.isFinite(era)) throw new RangeError(`era must be finite, got ${era}`)
        return ordered.filter((technique) => technique.year <= era)
    }
    const nextAfter = (era: number) => {
        if (!Number.isFinite(era)) throw new RangeError(`era must be finite, got ${era}`)
        return ordered.find((technique) => technique.year > era)
    }

    return {
        techniques: ordered,
        knownAt,
        nextAfter,
        attack(subject, era) {
            if (!Number.isFinite(era)) throw new RangeError(`era must be finite, got ${era}`)
            const tried: Technique<Subject, Evidence>[] = []
            for (const technique of knownAt(era)) {
                tried.push(technique)
                const attempt = technique.attempt(subject)
                if (attempt.kind === "broke") {
                    return { kind: "broken", technique, evidence: attempt.evidence, tried }
                }
            }
            return { kind: "survived", tried, nextThreat: nextAfter(era) }
        }
    }
}
