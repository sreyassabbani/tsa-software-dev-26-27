import { checkReadings, readTranslatorReply, translatorReplySchema } from "../../engine/translation"
import {
    createTreatmentRule,
    type TreatmentDetail,
    type TreatmentRule,
    treatmentDetailKeys
} from "../../labs/treatment-comparison/rule-create"
import { treatmentRuleJsonSchema } from "../../labs/treatment-comparison/rule-schema"

const promptNotes = `The learner describes assigning eight people equally to a new treatment and usual care before seeing outcomes. A rule has separate (whether to separate by category first), order (arrival, reverse, shuffle, id, category), and positions (zero-based positions receiving treatment in each list). All others receive usual care. Convert first, second, third, fourth to 0, 1, 2, 3. Every other beginning with the first is [0,2,4,6], or [0,2] in groups of four. Do not infer a missing decision: use needs-detail separate, order, or positions. An explicit single group means separate false. A named method alone is named-method; translate described steps even if a method is named. Unrelated text is not-a-cipher with what "other"; actions outside this grammar are unsupported. Never use outcomes to assign people.`

export const treatmentComparison = {
    id: "treatment-comparison",
    replySchema: translatorReplySchema(treatmentRuleJsonSchema, treatmentDetailKeys),
    promptNotes,
    validate(input: unknown) {
        const reply = readTranslatorReply<TreatmentDetail>(input, treatmentDetailKeys)
        if (!reply) return
        return checkReadings<TreatmentRule, TreatmentDetail>(reply, (candidate) => {
            const made = createTreatmentRule(candidate)
            return made.kind === "valid" ? { kind: "valid", reading: made.rule } : made
        })
    },
    distinct: (rules: readonly TreatmentRule[]) => new Set(rules.map((r) => JSON.stringify(r))).size
} as const
