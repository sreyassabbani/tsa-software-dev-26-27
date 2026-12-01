import type { LabId } from "../../engine/translation"
import { hintGiveawayNames as dinnerNames } from "../../labs/fair-elections/method-names.fixtures"
import { methodNames as secretNames } from "../../labs/secret-messages/method-names.fixtures"
import { methodNames as qrNames } from "../../labs/torn-qr/method-names.fixtures"
import { dinnerHintNotes } from "./fair-elections-hint-notes"
import type { HintNotes } from "./hint-prompt"

type HintLab = {
    readonly notes: HintNotes
    readonly names: RegExp
    readonly acceptsQuestion: (question: string, sentence: string) => boolean
}

function matches(question: string, patterns: readonly RegExp[]): boolean {
    return patterns.some((pattern) => pattern.test(question))
}

// Unquoted words can ask about a gap. They can only refer to a counting move
// when the learner already introduced it.
function dinnerQuestion(question: string, sentence: string): boolean {
    if (/^what would tell you which places to cross out\?$/i.test(question)) {
        return /\bcross\b.*\bout\b/i.test(sentence)
    }
    if (/^how much should each choice be worth\?$/i.test(question)) {
        return /\b(?:worth|points?)\b/i.test(sentence)
    }
    if (/^what should happen if two places have the same number of «»\?$/i.test(question)) {
        return /\b(?:most|number|count)\b/i.test(sentence)
    }
    return matches(question, [
        /^what (?:should happen|would you do|happens) if (?:they all put something different|two places end up tied|two places both have the most top choices|no place wins against all the others|none(?: of the places)? wins against all the others|two friends are equally loud|none of the friends picked last time)\?$/i,
        /^what (?:should happen|happens) if the places are still tied after (?:the|your) «»\?$/i,
        /^what should happen when the first pick isn't open\?$/i,
        /^(?:what should happen|how would you pick) if (?:there's more than one place «»|more than one place is somewhere you can all walk to)\?$/i,
        /^how would you (?:know|tell) which place most people «»\?$/i,
        /^what do you mean by «» (?:for the whole group|when (?:a|the) first pick isn't open|when someone leaves a place blank)\?$/i,
        /^what does «» mean (?:for the whole group|for which place gets picked|to you when choosing a place)\?$/i,
        /^where would you start (?:with the friends' lists|in deciding which restaurant is best)\?$/i,
        /^what would tell you «» from the lists your friends already filled in\?$/i,
        /^how would you (?:tell which friend is the loudest|know which places everyone can walk to from their lists|decide which friends should count more)\?$/i,
        /^what would make a restaurant «» to you\?$/i,
        /^how (?:do|would) you know (?:which friend «»|who picked last time)\?$/i,
        /^what happens (?:when «»|to (?:a|each) place (?:when|after) someone picks it)\?$/i
    ])
}

export const hintLabs: Record<LabId, HintLab> = {
    "fair-elections": {
        notes: dinnerHintNotes,
        names: dinnerNames,
        acceptsQuestion: dinnerQuestion
    },
    "secret-messages": {
        notes: {
            situation:
                "The student wants to write a note their friend can read and someone else can't."
        },
        names: secretNames,
        acceptsQuestion: (question) =>
            /^(?:what would your friend need to know|what happens to the spaces)\?$/i.test(question)
    },
    "torn-qr": {
        notes: {
            situation: "The student decides how to send a message that might get smudged."
        },
        names: qrNames,
        acceptsQuestion: (question) =>
            /^(?:which part of the message might get smudged|what does your friend see)\?$/i.test(
                question
            )
    }
}

const clarification = [
    /^what (?:do you mean by «»|does «» mean(?: to you)?)\?$/i,
    /^what (?:should happen|happens) (?:if|when) «»\?$/i,
    /^how would you (?:know (?:when it's|when it|who|what counts as) «»|decide who the «» is)\?$/i,
    /^(?:where would you start|what would you try first|what did you have in mind)\?$/i
]

export function namesMethod(lab: LabId, hint: string): boolean {
    const folded = hint
        .normalize("NFKD")
        .replace(/[\p{M}\p{Cf}]/gu, "")
        .replace(/[^\p{L}\p{N}]+/gu, " ")
    return hintLabs[lab].names.test(folded)
}

// Every live hint is a clarification. The question may refer to a move already
// present in the student's own words, but can't supply new steps.
export function isClarification(lab: LabId, hint: string, sentence: string): boolean {
    if (namesMethod(lab, hint) || /[\r\n«»\p{Cf}]/u.test(hint)) return false
    let exact = true
    const question = hint.replace(/"([^"?!]+)"|“([^”?!]+)”/g, (_, straight, curly) => {
        const quote: string = straight ?? curly
        if (quote.trim() !== quote || !sentence.includes(quote)) exact = false
        return "«»"
    })
    return (
        exact &&
        (matches(question, clarification) || hintLabs[lab].acceptsQuestion(question, sentence))
    )
}
