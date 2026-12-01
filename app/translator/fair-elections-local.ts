import type { Translation } from "../../engine/translation"
import {
    createVotingRule,
    type DetailKey,
    type TieBreak,
    type VotingRule
} from "../../labs/fair-elections"
import { normalizeSentence } from "./request"

const firstChoices = [
    /^(?:pick |choose |go with )?(?:whichever |the )?(?:place |option )?(?:that )?(?:gets |has )?(?:the )?most (?:first[ -](?:place )?(?:choices|votes)|top votes|favorites)(?: wins)?$/,
    /^(?:pick |choose |go with )the place (?:the )?most (?:people|friends) put first$/,
    /^(?:count|tally) (?:up )?(?:only )?(?:everyone's|each (?:person|friend)'s) (?:favorite|first choice|top pick)(?:[;,.] (?:and )?(?:the place with the most votes wins|(?:pick|choose) (?:the place with )?the most votes))?$/
]

const vague = /^(?:make it fair|the fairest one wins|pick the best place)$/
const missingPoints = /^(?:give|award) (?:some )?points for (?:each|every) (?:choice|place)$/
const clean = (text: string) =>
    normalizeSentence(text)
        .replace(/’/g, "'")
        .replace(/[.!?]$/, "")

const tieChoices = new Map<string, TieBreak>([
    ["if places tie, pick the one that comes first alphabetically", "alphabetical"],
    ["if places tie, flip a coin", "draw"],
    ["break ties alphabetically", "alphabetical"],
    ["break ties with a coin flip", "draw"]
])

function readPoints(text: string): number[] | undefined {
    const body = /^(?:give|award) (.+)$/.exec(text)?.[1]
    if (!body) return
    const parts = body.split(/,\s*(?:and )?| and /)
    const ranks = ["(?:first|1st)", "(?:second|2nd)", "(?:third|3rd)"]
    if (parts.length > ranks.length) return
    const points = []
    for (const [index, part] of parts.entries()) {
        const match = new RegExp(
            `^(\\d+(?:\\.\\d+)?) (?:points? )?for ${ranks[index]}(?: place)?$`
        ).exec(part)
        if (!match) return
        points.push(Number(match[1]))
    }
    return points
}

/** Read a few literal counting instructions on-device. Leave other wording to the translator. */
export function readDinnerSentence(text: string): Translation<VotingRule, DetailKey> | undefined {
    const lines = text.trim().split(/\r?\n/).map(clean)
    const [sentence, ...answers] = lines
    if (!sentence) return
    const followUp = vague.test(sentence) || missingPoints.test(sentence)
    const words = followUp ? answers.shift() : sentence
    if (!words)
        return { kind: "needs-detail", detail: vague.test(sentence) ? "how-to-win" : "points" }
    const [tie, ...rest] = answers
    if (rest.length) return
    const tieBreak = tie ? tieChoices.get(tie) : null
    if (tieBreak === undefined) return

    const specification = missingPoints.test(sentence) ? words.replace(/^(?=\d)/, "give ") : words
    const points = firstChoices.some((pattern) => pattern.test(specification))
        ? [1]
        : readPoints(specification)
    if (!points) return
    const made = createVotingRule({ count: { kind: "points", points }, tieBreak })
    if (made.kind === "valid") return { kind: "readings", readings: [made.rule] }
    if (made.detail) return { kind: "needs-detail", detail: made.detail }
}
