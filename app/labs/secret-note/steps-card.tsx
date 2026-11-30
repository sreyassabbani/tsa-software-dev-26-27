/** Card 3: the note after each of the learner's steps, and 3a: whether Maya gets it back. */
import { outputsByStep } from "@/app/labs/secret-messages/rule-edit"
import { formatScrambled, inLayout, symbolsOf } from "@/app/labs/secret-messages/rule-view"
import { GlyphRow } from "@/components/stage/glyph"
import { describeRule } from "@/labs/secret-messages/describe"
import { friendCheck } from "@/labs/secret-messages/friend"
import type { Rule } from "@/labs/secret-messages/rule"
import { decryptRule, encryptRule } from "@/labs/secret-messages/rule-run"
import { type ChoiceList, Choices, Letters, More, Opening } from "./parts"
import { maya, steps } from "./script"
import { message } from "./writing"

const shown = 14
const around = 5

function Row({ label, output }: { label: string; output: string }) {
    const symbols = symbolsOf(output).slice(0, shown)
    return (
        <div className="note-row">
            <span className="note-row-label">{label}</span>
            <GlyphRow size="sm" tokens={symbols} label={`${label}: ${symbols.join(" ")}`} />
        </div>
    )
}

export function StepsCard({ rule, choices }: { rule: Rule; choices?: ChoiceList }) {
    const outputs = outputsByStep(rule, message)
    const lines = describeRule(rule)
    const last = rule.steps.length - 1
    return (
        <>
            <Opening>{steps.opening}</Opening>
            <ol className="note-steps">
                <li>
                    <Row label={steps.start} output={message.letters} />
                </li>
                {rule.steps.map((step, at) => (
                    <li key={`${at}-${step.kind}`}>
                        <p className="note-step-line">
                            <span className="note-step-number">{steps.step(at + 1)}</span>
                            {lines[at]}
                        </p>
                        <Row
                            label={at === last ? steps.gets : steps.step(at + 1)}
                            output={outputs[at] ?? ""}
                        />
                    </li>
                ))}
            </ol>
            <More label={steps.whole}>
                <p className="paper-tape break-words">
                    {formatScrambled(message.text, encryptRule(rule, message))}
                </p>
            </More>
            <Choices choices={choices} />
        </>
    )
}

export function MayaCard({ rule, choices }: { rule: Rule; choices?: ChoiceList }) {
    const friend = friendCheck(rule, message)
    if (friend.kind === "readable") {
        const sent = encryptRule(rule, message)
        const back = inLayout(message.text, decryptRule(rule, sent, message.shape))
        return (
            <>
                <Opening>{maya.yes}</Opening>
                <Letters
                    label={maya.sees}
                    text={`${formatScrambled(message.text, sent).slice(0, 40)}…`}
                />
                <Letters label={maya.undoes} text={`${back.slice(0, 40)}…`} />
                <Choices choices={choices} />
            </>
        )
    }
    const outputs = outputsByStep(rule, message)
    const before = friend.stepIndex === 0 ? message.letters : (outputs[friend.stepIndex - 1] ?? "")
    const after = outputs[friend.stepIndex] ?? ""
    const start = Math.max(0, friend.position - around)
    const place = friend.position - start
    const near = (text: string) => symbolsOf(text).slice(start, start + shown)
    const original = before[friend.position] ?? ""
    return (
        <>
            <Opening>
                {maya.stuck(friend.stepIndex + 1, friend.symbol, original, friend.couldBe)}
            </Opening>
            <div className="note-stuck">
                <span className="note-row-label">{maya.before}</span>
                <GlyphRow
                    size="sm"
                    tokens={near(before)}
                    stateAt={(_, at) => (at === place ? "active" : "idle")}
                    label={`${maya.before}: ${near(before).join(" ")}`}
                />
                <span className="note-row-label">{maya.after}</span>
                <GlyphRow
                    size="sm"
                    tokens={near(after)}
                    stateAt={(_, at) => (at === place ? "fail" : "idle")}
                    label={`${maya.after}: ${near(after).join(" ")}`}
                />
            </div>
            <Choices choices={choices} />
        </>
    )
}

export const mayaCanRead = (rule: Rule) => friendCheck(rule, message).kind === "readable"
