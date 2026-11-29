import { wrap } from "./cipher"
import { type Amount, ruleLimits } from "./rule"
import { fields, kindOf, oneOf, refuse, unreadable, whole, word } from "./rule-input"

export type RuleContext = {
    /** How many letters the message has. */
    readonly letters: number
    /** Fresh random letters from the app's edge, used when a random key comes without letters. */
    readonly pad?: string
}

const howFar = "Say how many places a letter moves, as a whole number."

/** `take` hands out the next unused stretch of the context's random letters. */
export function createAmount(
    input: unknown,
    needed: number,
    take: (length: number) => string | undefined
): Amount {
    const kind = kindOf(input)
    if (kind === "fixed") {
        const { by } = fields(input, ["kind", "by"])
        return { kind, by: wrap(whole(by, howFar, "shift-amount")) }
    }
    if (kind === "position") {
        const data = fields(input, ["kind", "from", "start", "step"])
        const from = oneOf(data.from, ["message", "word"], "which-position")
        const start = wrap(whole(data.start, howFar, "each-amount"))
        const step = wrap(whole(data.step, howFar, "each-amount"))
        // A climb of nothing is one amount for every letter.
        return step === 0 ? { kind: "fixed", by: start } : { kind, from, start, step }
    }
    if (kind === "keyword") {
        const data = fields(input, ["kind", "keyword", "after"])
        const reason = `Give a word of 1 to ${ruleLimits.keyword} letters A to Z.`
        return {
            kind,
            keyword: word(data.keyword, ruleLimits.keyword, reason, "keyword"),
            after: oneOf(data.after, ["repeat", "message", "scrambled"])
        }
    }
    if (kind === "pad") {
        const { key } = fields(input, ["kind", "key"])
        const letters = key ?? take(needed)
        if (typeof letters !== "string" || !/^[A-Za-z]+$/.test(letters)) {
            refuse("Your friend needs the list of random letters.", "each-amount")
        }
        if (letters.length < needed) {
            refuse(`You need at least ${needed} random letters, one for each letter.`)
        }
        return { kind, key: letters.toUpperCase() }
    }
    return refuse(unreadable, "shift-amount")
}
