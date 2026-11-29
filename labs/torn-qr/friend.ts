/** Can a friend who knows the rule tell every message apart when nothing is smudged? */
import { type CodeEntry, formatBits } from "./code"
import { buildCodebook } from "./encode"
import type { QrRule } from "./rule"

export type QrFriendCheck =
    | { readonly kind: "readable" }
    | {
          readonly kind: "collision"
          /** Two different messages, and the one string of bits sent for both. */
          readonly first: string
          readonly second: string
          readonly sent: string
      }

export function checkCodebook(codebook: readonly CodeEntry[]): QrFriendCheck {
    const seen = new Map<string, string>()
    for (const { word, codeword } of codebook) {
        const sent = formatBits(codeword)
        const first = seen.get(sent)
        if (first !== undefined) {
            return { kind: "collision", first, second: formatBits(word), sent }
        }
        seen.set(sent, formatBits(word))
    }
    return { kind: "readable" }
}

export const friendCheck = (rule: QrRule): QrFriendCheck => checkCodebook(buildCodebook(rule))

/** The failure as one sentence: the evidence, with no repair. */
export function friendEvidence({
    first,
    second,
    sent
}: Extract<QrFriendCheck, { kind: "collision" }>): string {
    return `You send ${sent} for both ${first} and ${second}. Your friend can’t tell which one you meant.`
}
