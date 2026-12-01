import type { LabId } from "../../engine/translation"
import { hintGiveawayNames as dinnerNames } from "../../labs/fair-elections/method-names.fixtures"
import { methodNames as secretNames } from "../../labs/secret-messages/method-names.fixtures"
import { methodNames as qrNames } from "../../labs/torn-qr/method-names.fixtures"
import { dinnerHintNotes } from "./fair-elections-hint-notes"
import type { HintNotes } from "./hint-prompt"

type HintLab = {
    readonly notes: HintNotes
    readonly names: RegExp
    /**
     * Words for the moves a method is built from. A hint may use one only if the
     * learner already did, so it can ask about their idea but never extend it.
     */
    readonly moves: readonly RegExp[]
}

export const hintLabs: Record<LabId, HintLab> = {
    "fair-elections": {
        notes: dinnerHintNotes,
        names: dinnerNames,
        moves: [
            /\bpoints?\b|\bworth\b|\bscores?\b|\bmarks?\b|\bweigh/i,
            /\bcross\w*\s+(?:\w+\s+)?out\b|\beliminat|\bdrop|\bremov|\bknock\w*\s+out|\brounds?\b/i,
            /\bpairs?\b|\bcompar|\bone[- ]on[- ]one\b|\bhead[- ]to[- ]head\b|\bbeats?\b|\bmatch-?ups?\b/i,
            /\brunner[- ]?up\b|\bsecond\b|\bthird\b|\blast\b|\bbottom\b/i,
            /\bmajority\b|\bhalf\b|\baverage\b|\bmiddle\b|\bapprov/i
        ]
    },
    "secret-messages": {
        notes: {
            situation:
                "The student wants to write a note their friend can read and someone else can't."
        },
        names: secretNames,
        moves: [
            /\bshift|\bmove\w*\s+(?:each|every|the)\s+letter|\bskip/i,
            /\bswap|\bsubstitut|\breplac|\bswitch/i,
            /\bkey(?:word)?s?\b|\bpad\b|\bpassword/i,
            /\brevers|\bbackwards?\b|\bscrambl|\bshuffl/i,
            /\bnumbers?\b|\balphabet/i
        ]
    },
    "torn-qr": {
        notes: {
            situation: "The student decides how to send a message that might get smudged."
        },
        names: qrNames,
        moves: [
            /\bparity\b|\beven\b|\bodd\b|\badd\w*\s+up\b|\bsum\b|\bcount/i,
            /\bextra\b|\brepeat|\bcop(?:y|ies)\b|\bduplicat|\btwice\b|\bbackup/i,
            /\bchecks?\b|\bchecksum|\bverif/i
        ]
    }
}

export function namesMethod(lab: LabId, hint: string): boolean {
    const folded = hint
        .normalize("NFKD")
        .replace(/[\p{M}\p{Cf}]/gu, "")
        .replace(/[^\p{L}\p{N}]+/gu, " ")
    return hintLabs[lab].names.test(folded)
}

// Any natural question is welcome. It is refused only if it names a method or
// inventor, misquotes the learner, or brings in a move the learner never used.
export function isClarification(lab: LabId, hint: string, sentence: string): boolean {
    if (namesMethod(lab, hint) || /[\r\n«»\p{Cf}]/u.test(hint)) return false
    let exact = true
    const unquoted = hint.replace(/"([^"?!]+)"|“([^”?!]+)”/g, (_, straight, curly) => {
        const quote: string = straight ?? curly
        if (quote.trim() !== quote || !sentence.includes(quote)) exact = false
        return " "
    })
    const newMove = hintLabs[lab].moves.some((move) => move.test(unquoted) && !move.test(sentence))
    return exact && !newMove && /\?\s*$/.test(hint)
}
