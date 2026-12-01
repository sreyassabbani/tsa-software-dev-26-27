/**
 * One full judgement of a learner's cipher, as plain data.
 *
 * The engine's techniques and families carry functions, which can't cross into
 * or out of a Web Worker, so this flattens everything the screens need into
 * values: the ciphertext, what the adversary did, and what the cipher is.
 */
import { recognize } from "@/engine/recognition"
import {
    arsenal,
    createInventionFromRule,
    createMessage,
    type Evidence,
    families,
    type Rule
} from "@/labs/secret-messages"

export type Dated = {
    readonly id: string
    readonly name: string
    readonly by: string
    /** How the date reads on screen: "the 800s", "1553", "before 44 BC". */
    readonly when: string
}

export type Outcome =
    | {
          readonly kind: "broken"
          readonly technique: Dated
          readonly evidence: Evidence
          readonly tried: readonly Dated[]
      }
    | {
          readonly kind: "survived"
          readonly tried: readonly Dated[]
          readonly nextThreat: (Dated & { readonly year: number }) | undefined
      }

export type Found =
    | { readonly kind: "recognized"; readonly family: Dated }
    | { readonly kind: "unknown" }

export type JudgeRequest = {
    readonly text: string
    readonly rule: Rule
    readonly era: number
    readonly seed: number
    readonly usedPadKeys?: readonly string[]
    /** Also try every technique known by `era` on its own, past the first break. */
    readonly every?: boolean
}

export type Judgement =
    | { readonly kind: "invalid"; readonly reason: string }
    | {
          readonly kind: "judged"
          readonly ciphertext: string
          readonly outcome: Outcome
          readonly found: Found
          readonly usedPadKeys: readonly string[]
          /** With `every`: the ids of each technique that read the message on its own. */
          readonly broke?: readonly string[]
          readonly proofs?: Readonly<Record<string, Evidence>>
      }

/** How a year reads on screen when the data gives no wording of its own. */
export function yearText(year: number): string {
    return year < 0 ? `${-year} BC` : String(year)
}

function dated(item: { id: string; name: string; by: string; year: number; when?: string }): Dated {
    return { id: item.id, name: item.name, by: item.by, when: item.when ?? yearText(item.year) }
}

export function judge({ text, rule, era, seed, usedPadKeys, every }: JudgeRequest): Judgement {
    const message = createMessage(text)
    if (message.kind === "too-short") {
        return {
            kind: "invalid",
            reason: `Counting needs at least ${message.minimum} letters to mean anything. This has ${message.count}.`
        }
    }
    const made = createInventionFromRule(message.message, rule, { seed, usedPadKeys })
    if (made.kind === "invalid") {
        return { kind: "invalid", reason: made.reason }
    }

    const { invention } = made
    const attack = arsenal.attack(invention, era)
    const recognition = recognize(invention, families)
    const outcome: Outcome =
        attack.kind === "broken"
            ? {
                  kind: "broken",
                  technique: dated(attack.technique),
                  evidence: attack.evidence,
                  tried: attack.tried.map(dated)
              }
            : {
                  kind: "survived",
                  tried: attack.tried.map(dated),
                  nextThreat: attack.nextThreat && {
                      ...dated(attack.nextThreat),
                      year: attack.nextThreat.year
                  }
              }
    const proofs = every
        ? Object.fromEntries(
              arsenal.knownAt(era).flatMap((technique) => {
                  if (attack.kind === "broken" && attack.technique === technique) {
                      return [[technique.id, attack.evidence] as const]
                  }
                  const result = technique.attempt(invention)
                  return result.kind === "broke" ? [[technique.id, result.evidence] as const] : []
              })
          )
        : undefined
    return {
        kind: "judged",
        ciphertext: invention.ciphertext,
        outcome,
        found:
            recognition.kind === "recognized"
                ? { kind: "recognized", family: dated(recognition.family) }
                : { kind: "unknown" },
        usedPadKeys: made.usedPadKeys,
        ...(proofs && { broke: Object.keys(proofs), proofs })
    }
}
