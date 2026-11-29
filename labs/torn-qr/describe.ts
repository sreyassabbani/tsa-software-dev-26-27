/** What gets sent, written by the engine from the rule itself. No method names. */
import { countWidth, type QrRule, type QrStep } from "./rule"

function list(items: readonly string[], joiner = "and"): string {
    if (items.length < 2) return items.join("")
    return `${items.slice(0, -1).join(", ")} ${joiner} ${items.at(-1)}`
}

const names = (covers: readonly number[]) =>
    covers.length === 1
        ? `bit ${(covers[0] as number) + 1}`
        : `bits ${list(covers.map((i) => `${i + 1}`))}`

function describeTable(ones: readonly string[]): string {
    if (ones.length === 0) return "Add a 0."
    if (ones.length === 16) return "Add a 1."
    const few = ones.length <= 8
    const listed = few
        ? ones
        : Array.from({ length: 16 }, (_, n) => n.toString(2).padStart(4, "0")).filter(
              (message) => !ones.includes(message)
          )
    const [bit, other] = few ? [1, 0] : [0, 1]
    return `Add one bit that is ${bit} when your message is ${list(listed, "or")}, and ${other} for every other message.`
}

function describeStep(step: QrStep): string {
    switch (step.kind) {
        case "repeat":
            return `Send every bit so far ${step.times} times in a row before you move to the next one.`
        case "resend": {
            if (step.order === "same") {
                return `Send everything so far ${step.times} times in all, one full copy after another.`
            }
            const more = step.times === 2 ? "once more" : `${step.times - 1} more times`
            return `Then send everything so far ${more}, backwards.`
        }
        case "check-bit": {
            if (step.covers.length === 1) {
                return step.when === "odd"
                    ? `Add a copy of ${names(step.covers)}.`
                    : `Add the opposite of ${names(step.covers)}: 1 when it is 0, and 0 when it is 1.`
            }
            const zero = step.when === "even" ? " (no 1s counts as even)" : ""
            return `Add one bit that is 1 when ${names(step.covers)} hold an ${step.when} number of 1s${zero}, and 0 if not.`
        }
        case "count": {
            const width = countWidth(step.covers.length)
            const examples = ["0", "1", "10", "11", "100"]
                .slice(0, step.covers.length + 1)
                .map((digits, count) => `${count} is ${digits.padStart(width, "0")}`)
            const size = width === 1 ? "1 bit" : `${width} bits`
            return `Add how many 1s ${names(step.covers)} ${step.covers.length === 1 ? "holds" : "hold"}, as ${size} in binary (${list(examples)}).`
        }
        case "table-bit":
            return describeTable(step.ones)
    }
}

/** One plain sentence for the start and for each step, in order. */
export function describeStart(rule: QrRule): string {
    if (rule.starts === "empty") return "Don’t send your 4 bits first. Send only what comes next."
    return rule.steps.length === 0
        ? "Send your 4 bits and nothing else."
        : "Send your 4 bits in order."
}

export function describeQrRule(rule: QrRule): readonly string[] {
    return [describeStart(rule), ...rule.steps.map(describeStep)]
}
