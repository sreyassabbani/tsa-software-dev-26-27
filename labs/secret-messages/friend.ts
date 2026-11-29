/** Can a friend who knows the rule and its key get the message back? */
import { letterIndex } from "./cipher"
import type { Message } from "./message"
import type { Rule } from "./rule"
import { applyStep, effectiveTable, shapeAfter } from "./rule-run"

export type FriendCheck =
    | { readonly kind: "readable" }
    | {
          readonly kind: "ambiguous"
          /** The step that loses information. */
          readonly stepIndex: number
          /** 0-based place among the letters that step receives. */
          readonly position: number
          /** What the friend sees there. */
          readonly symbol: string
          /** The letters it could have been, alphabetically. */
          readonly couldBe: readonly string[]
      }

/**
 * Moving, reordering and adding letters can always be undone. Only a table that
 * writes the same symbol for two letters can't, so that is where to look.
 */
export function friendCheck(rule: Rule, message: Message): FriendCheck {
    let text = message.letters
    let shape = message.shape
    for (const [stepIndex, step] of rule.steps.entries()) {
        if (step.kind === "replace") {
            const table = effectiveTable(step)
            for (let position = 0; position < text.length; position++) {
                const symbol = table[letterIndex(text[position] as string)] as string
                const couldBe = table.flatMap((to, i) =>
                    to === symbol ? [String.fromCharCode(65 + i)] : []
                )
                if (couldBe.length > 1) {
                    return { kind: "ambiguous", stepIndex, position, symbol, couldBe }
                }
            }
        }
        text = applyStep(text, step, shape)
        shape = shapeAfter(shape, step)
    }
    return { kind: "readable" }
}

/** The failure as one sentence: the evidence, with no repair. */
export function friendEvidence({ symbol, couldBe }: Extract<FriendCheck, { kind: "ambiguous" }>) {
    const choices = `${couldBe.slice(0, -1).join(", ")} or ${couldBe.at(-1)}`
    return `Your friend sees ${symbol}. It could have been ${choices}.`
}
