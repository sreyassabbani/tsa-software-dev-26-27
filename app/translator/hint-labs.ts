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
                "The student is passing a note to Maya and wants Maya to read it before Dad can.",
            examples: [
                {
                    sentence: "I'd move each letter a bit further",
                    hint: "How would Maya know how far you moved a letter?",
                    understood: ["move each letter"],
                    unclear: ["a bit further"]
                },
                {
                    sentence: "Use our word",
                    hint: 'What would Maya do with "our word" when she gets the note?',
                    understood: [],
                    unclear: ["our word"]
                },
                {
                    sentence: "make it look weird",
                    hint: "What would the first letter look like when you're done?",
                    understood: [],
                    unclear: ["look weird"]
                }
            ]
        },
        names: secretNames,
        moves: [
            /\bshift|\bmov(?:e|es|ed|ing)\b.*\b(?:letter|places?)\b|\bskip/i,
            /\bswap|\bsubstitut|\breplac|\bswitch/i,
            /\bkey(?:word)?s?\b|\bpad\b|\bpassword|\bsecret\s+word/i,
            /\brevers|\bbackwards?\b|\bshuffl|\bout of order|\blast to first/i,
            /\bnumbers?\b|\bdigits?\b/i,
            /\balphabet/i,
            /\brows?\b|\bcolumns?\b|\bgrid\b/i,
            /\bextra\b|\bdecoy|\bdumm(?:y|ies)\b|\b(?:add|insert)\w*\s+(?:\w+\s+){0,2}letters?\b/i,
            /\brandom|\bfresh\s+(?:letters?|list)|\bonce\s+per\s+note/i,
            /\brepeat|\bagain and again\b|\bloop|\bcycl(?:e|ing)/i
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
