/** Card 3: the note after each of the learner's steps, and 3a: whether Maya gets it back. */
import { outputsByStep } from "@/app/labs/secret-messages/rule-edit"
import { formatScrambled, inLayout, symbolsOf } from "@/app/labs/secret-messages/rule-view"
import { GlyphRow } from "@/components/stage/glyph"
import { friendCheck } from "@/labs/secret-messages/friend"
import type { Rule } from "@/labs/secret-messages/rule"
import { decryptRule, encryptRule } from "@/labs/secret-messages/rule-run"
import { type ChoiceList, Choices, Letters, More, Opening } from "./parts"
import { NotePlayback } from "./playback"
import { maya, steps } from "./script"
import { message, type Writing, yourWords } from "./writing"

const shown = 14
const around = 5

export function StepsCard({
    rule,
    writing,
    choices
}: {
    rule: Rule
    writing: Writing
    choices?: ChoiceList
}) {
    return (
        <>
            <Opening>{steps.opening}</Opening>
            <figure className="note-idea">
                <figcaption>{steps.said}</figcaption>
                <blockquote>{yourWords(writing).join(" ")}</blockquote>
            </figure>
            <NotePlayback rule={rule} finished={!choices} />
            <More label={steps.whole}>
                <p>{steps.layout}</p>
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
                <NotePlayback rule={rule} undo finished={!choices} />
                <More label={steps.whole}>
                    <p>{maya.spaces}</p>
                    <Letters label={maya.sees} text={formatScrambled(message.text, sent)} />
                    <Letters label={maya.undoes} text={back} />
                </More>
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
    const original = symbolsOf(before)[friend.position] ?? ""
    return (
        <>
            <Opening>{maya.stuck(friend.stepIndex + 1)}</Opening>
            <p>{maya.collision(friend.symbol, original)}</p>
            <div className="note-stuck">
                <span className="note-row-label">{maya.before}</span>
                <GlyphRow
                    size="sm"
                    tokens={near(before)}
                    stateAt={(_, at) => (at === place ? "active" : "idle")}
                    label={`${maya.before}: ${near(before).join(" ")}`}
                />
                <p className="text-ink-soft text-sm">{maya.couldBe(friend.couldBe)}</p>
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
