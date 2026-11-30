/**
 * What the learner has told us so far: their sentence and the answers they added,
 * or the words they scrambled by hand. Plain data, so it can be saved and replayed.
 */
import { type DetailKey, detailQuestions } from "@/labs/secret-messages/details"
import type { WorkedExample } from "@/labs/secret-messages/infer"
import { createMessage, type Message } from "@/labs/secret-messages/message"
import { note } from "./script"

export type Answer = { readonly detail: DetailKey; readonly text: string }

export type Writing = {
    readonly way: "words" | "hand"
    readonly sentence: string
    readonly answers: readonly Answer[]
    /** How many opening words of the note the learner scrambles. */
    readonly words: number
    readonly example: string
    readonly pairs: readonly WorkedExample[]
}

export const sentenceLimit = 400
export const maxPairs = 3

export const blankWriting: Writing = {
    way: "words",
    sentence: "",
    answers: [],
    words: 3,
    example: "",
    pairs: []
}

const parsed = createMessage(note.text)
if (parsed.kind !== "valid") throw new Error("The note to Maya must be long enough to count.")
/** The note, checked once: it passes the engine's minimum for letter counting. */
export const message: Message = parsed.message

/** The opening words of the note, which the learner scrambles by hand. */
export function openingWords(count: number): string {
    return message.text.trim().split(/\s+/).slice(0, count).join(" ")
}

/** The sentence and its answers, as the translator reads them. */
export function spoken({ sentence, answers }: Writing): string {
    const added = answers.map(({ detail, text }) => `${detailQuestions[detail]} ${text}`)
    return [sentence.trim(), ...added].join(" ")
}

export function answer(writing: Writing, detail: DetailKey, text: string): Writing {
    const others = writing.answers.filter((answer) => answer.detail !== detail)
    return { ...writing, answers: [...others, { detail, text: text.trim() }] }
}

/** A new sentence drops the answers, which belonged to the old one. */
export function writeSentence(writing: Writing, sentence: string): Writing {
    return { ...writing, sentence, answers: [] }
}

/** The opening words with the learner's version, then any pairs they added. */
export function examples(writing: Writing): readonly WorkedExample[] {
    const opening = { given: openingWords(writing.words), becomes: writing.example }
    const pairs = writing.pairs.filter(({ given, becomes }) => given.trim() && becomes.trim())
    return writing.example.trim() ? [opening, ...pairs] : pairs
}

export function addPair(writing: Writing): Writing {
    if (writing.pairs.length >= maxPairs) return writing
    return { ...writing, pairs: [...writing.pairs, { given: "", becomes: "" }] }
}

export function editPair(writing: Writing, index: number, pair: WorkedExample): Writing {
    if (!writing.pairs[index]) return writing
    return { ...writing, pairs: writing.pairs.with(index, pair) }
}

export function removePair(writing: Writing, index: number): Writing {
    return { ...writing, pairs: writing.pairs.filter((_, at) => at !== index) }
}

/** What stands beside history's version: the learner's words, or their own example. */
export function yourWords(writing: Writing): readonly string[] {
    if (writing.way === "hand") {
        return examples(writing).map(({ given, becomes }) => `${given} → ${becomes.toUpperCase()}`)
    }
    return [writing.sentence.trim(), ...writing.answers.map(({ text }) => text)]
}

export const hasWords = (writing: Writing) =>
    writing.way === "words" ? writing.sentence.trim() !== "" : examples(writing).length > 0
