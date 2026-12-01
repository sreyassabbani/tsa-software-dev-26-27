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
            situation:
                "A café menu opens from a smudged QR code. The student wants a phone to read four 0-or-1 squares when one square changes.",
            examples: [
                {
                    sentence: "send a spare copy in reverse or something",
                    hint: "Which square comes first in your spare copy?",
                    understood: ["send a spare copy"],
                    unclear: ["in reverse or something"]
                },
                {
                    sentence: "put another square after the message",
                    hint: "What tells you whether your new square shows 0 or 1?",
                    understood: ["after the message"],
                    unclear: ["another square"]
                },
                {
                    sentence: "what if it just works",
                    hint: "What would you send for 1011?",
                    understood: [],
                    unclear: []
                }
            ]
        },
        names: qrNames,
        moves: [
            /\bparity\b|\beven\b|\bodd\b|\badd\w*\s+up\b|\bsum\b|\bcount/i,
            /\bextra\b|\brepeat|\bcop(?:y|ies)\b|\bduplicat|\bbackup/i,
            /\btwice\b|\b(?:two|three|four|five|[2-5]) times\b/i,
            /\bchecks?\b|\bchecksum|\bverif/i,
            /\bgroups?\b|\boverlap|\brows?\b|\bcolumns?\b/i,
            /\bopposite\b|\brevers|\bbackwards?\b/i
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
