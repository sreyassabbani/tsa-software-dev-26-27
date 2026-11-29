/** The telegram lab: sentences become cipher rules, and only `createRule` can make one. */
import { createRandom } from "../../engine/random"
import { checkReadings, readTranslatorReply, translatorReplySchema } from "../../engine/translation"
import {
    createRule,
    type DetailKey,
    detailKeys,
    mergeReadings,
    type Rule,
    ruleJsonSchema,
    telegram
} from "../../labs/secret-messages"
import type { LabTranslator } from "./labs"
import { cryptoLetters } from "./random-letters"
import { guardReading } from "./secret-messages-guard"
import { promptNotes } from "./secret-messages-notes"

/** The longest message a random key is made for; longer ones would reuse its letters. */
export const padLetters = 2000
// Extra letters can double a message twice, and a rule may use several random keys.
const padSupply = padLetters * 16

function distinctRules(rules: readonly Rule[]): readonly Rule[] {
    return mergeReadings(rules, telegram).map(({ rule }) => rule)
}

const random = createRandom(1)
const comparisonKey = Array.from({ length: padSupply }, () =>
    String.fromCharCode(65 + random.int(26))
).join("")

/** Random keys differ by chance, so behavior is compared with every key made the same. */
function sameKeys(rule: Rule): Rule {
    const steps = rule.steps.map((step) =>
        step.kind === "move" && step.amount.kind === "pad"
            ? { ...step, amount: { ...step.amount, key: comparisonKey } }
            : step
    )
    return { ...rule, steps }
}

export const secretMessages: LabTranslator<"secret-messages"> = {
    id: "secret-messages",
    replySchema: translatorReplySchema(ruleJsonSchema, detailKeys),
    promptNotes,
    validate(input, text) {
        const reply = readTranslatorReply<DetailKey>(input, detailKeys)
        if (!reply) return
        let pad: string | undefined
        const checked = checkReadings<Rule, DetailKey>(reply, (candidate) => {
            const guarded = guardReading(candidate, text, padLetters)
            if (guarded.kind === "invalid") return guarded
            if (guarded.usesPad) pad ??= cryptoLetters(padSupply)
            const made = createRule(guarded.reading, { letters: padLetters, pad })
            return made.kind === "valid"
                ? { kind: "valid", reading: made.rule }
                : { kind: "invalid", detail: made.detail }
        })
        return checked.kind === "readings"
            ? { kind: "readings", readings: distinctRules(checked.readings) }
            : checked
    },
    distinct: (rules) => distinctRules(rules.map(sameKeys)).length
}
