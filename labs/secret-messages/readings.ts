/** Readings of a description that behave the same are one reading. */
import { alphabet } from "./cipher"
import { describeRule } from "./describe"
import { type FriendCheck, friendCheck } from "./friend"
import type { Message } from "./message"
import type { Rule } from "./rule"
import { encryptRule, runRule } from "./rule-run"
import { shapeOf } from "./shape"

export type Reading = {
    readonly rule: Rule
    readonly description: readonly string[]
    /** What this reading does to the learner's message. */
    readonly scrambled: string
    readonly friend: FriendCheck
}

// Fixed texts with every letter, repeats and uneven words, so rules that agree on
// one message by luck still show their difference.
const probes = [
    "THE QUICK BROWN FOX JUMPS OVER A LAZY DOG AND VEXES SIX JIBING WIZARDS",
    `${alphabet} ${alphabet} ${alphabet}`,
    "AAAAA AAA A AAAAAAAA AAAAAAAAAAAAAAAA AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
].map((text) => ({ letters: text.replaceAll(" ", ""), shape: shapeOf(text) }))

/** The distinct readings, in the order first given. */
export function mergeReadings(rules: readonly Rule[], message: Message): readonly Reading[] {
    const seen = new Map<string, Reading>()
    for (const rule of rules) {
        const scrambled = encryptRule(rule, message)
        const behavior = JSON.stringify([
            scrambled,
            ...probes.map(({ letters, shape }) => runRule(rule, letters, shape))
        ])
        if (!seen.has(behavior)) {
            seen.set(behavior, {
                rule,
                description: describeRule(rule),
                scrambled,
                friend: friendCheck(rule, message)
            })
        }
    }
    return [...seen.values()]
}
