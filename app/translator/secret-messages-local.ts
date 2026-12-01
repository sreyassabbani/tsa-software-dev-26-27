import { type DetailKey, detailQuestions } from "../../labs/secret-messages/details"
import { normalizeSentence } from "./request"
import { secretMessages } from "./secret-messages"

const bareShift = /^(?:shift|move) (?:each |every |all the |the )?letters?$/
const bareChange = /^(?:change|swap|replace) (?:each |every |all the |the )?letters?$/
const nextLetter =
    /^(?:swap|replace|change) (?:each|every) letter (?:for|with|to) the (next|previous) (?:one|letter)(?: in the alphabet)?$/
const fixedShift =
    /^(?:shift|move) (?:each |every |all the |the )?letters? (?:by )?([0-9]{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)(?: (?:places?|letters?|spots?))?(?: (forward|back|backward|backwards))?(?: in the alphabet)?$/
const numbers = [
    "zero",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten"
]
const reverseAll =
    /^(?:reverse the (?:whole )?(?:note|message)|write the (?:whole )?(?:note|message) back(?:wards?| to front))$/
const reverseWord = /^(?:reverse (?:each|every) word|write (?:each|every) word backwards?)$/
const reverseEither = /^(?:reverse it|reverse the letters|flip the letters|write it backwards?)$/
const vague = /^(?:scramble it|make it secret|make it look weird|change the letters somehow)$/
const codeWord = /^(?:use (?:a |our )?(?:code|secret) word)$/

const move = (by: number) => ({ kind: "move", amount: { kind: "fixed", by } })
const reverse = (unit: "message" | "word") => ({ kind: "reverse", unit })
const readings = (...steps: (ReturnType<typeof move> | ReturnType<typeof reverse>)[]) => ({
    kind: "readings",
    readings: steps.map((step) => ({ steps: [step] }))
})
const detail = (key: DetailKey) => ({ kind: "needs-detail", detail: key })

function recognize(text: string) {
    const next = nextLetter.exec(text)
    if (next) return readings(move(next[1] === "next" ? 1 : 25))
    const shift = fixedShift.exec(text)
    if (shift?.[1]) {
        const word = numbers.indexOf(shift[1])
        const forward = (word === -1 ? Number(shift[1]) : word) % 26
        const back = (26 - forward) % 26
        if (shift[2] === "forward") return readings(move(forward))
        if (shift[2]) return readings(move(back))
        return readings(move(forward), move(back))
    }
    if (bareShift.test(text)) return detail("shift-amount")
    if (reverseAll.test(text)) return readings(reverse("message"))
    if (reverseWord.test(text)) return readings(reverse("word"))
    if (reverseEither.test(text)) return readings(reverse("message"), reverse("word"))
    if (vague.test(text) || bareChange.test(text) || codeWord.test(text))
        return detail("what-happens")
}

function followUp(text: string, key: "shift-amount" | "what-happens", matches: RegExp) {
    const [before, after, ...rest] = text.split(` ${normalizeSentence(detailQuestions[key])} `)
    if (after && !rest.length && before && matches.test(before.replace(/[.!?]+$/, ""))) return after
}

/** Match whole instructions locally. Leave compound ideas to the model. */
export function readSecretSentence(sentence: string) {
    const text = normalizeSentence(sentence)
        .replace(/^i(?: would|['’]d) /, "")
        .replace(/[.!?]+$/, "")
    const amount = followUp(text, "shift-amount", bareShift)
    const idea = followUp(text, "what-happens", vague)
    const reply = recognize(amount ? `move each letter ${amount}` : (idea ?? text))
    return reply && secretMessages.validate(reply, sentence)
}
