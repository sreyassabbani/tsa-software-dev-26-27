import { ArrowDown } from "lucide-react"
import { useMemo, useState } from "react"
import { outputsByStep } from "@/app/labs/secret-messages/rule-edit"
import { symbolsOf } from "@/app/labs/secret-messages/rule-view"
import { GlyphRow } from "@/components/stage/glyph"
import { PlaybackControls, usePlayback } from "@/components/stage/rule-playback"
import { describeRule } from "@/labs/secret-messages/describe"
import type { Rule } from "@/labs/secret-messages/rule"
import { More } from "./parts"
import { maya, playback, steps } from "./script"
import { message } from "./writing"

const shown = 11

export function Tape({
    label,
    tokens,
    changed = 0
}: {
    label: string
    tokens: readonly string[]
    changed?: number
}) {
    return (
        <div className="note-row">
            <span className="note-row-label">{label}</span>
            <GlyphRow
                size="sm"
                tokens={tokens}
                label={`${label}: ${tokens.join(" ")}`}
                stateAt={(_, at) => (at < changed ? "active" : "idle")}
            />
        </div>
    )
}

export function noteFrames(texts: readonly string[]) {
    const frames = texts.slice(1).flatMap((text, step) => {
        const from = texts[step] ?? ""
        const before = symbolsOf(from).slice(0, shown)
        const after = symbolsOf(text).slice(0, shown)
        const aligned = symbolsOf(from).length === symbolsOf(text).length
        return [0, 3, 6, 9, shown].map((count) => ({
            step,
            before,
            changed: count,
            tokens: [...after.slice(0, count), ...(aligned ? before.slice(count) : [])]
        }))
    })
    return frames
}

export function NotePlayback({
    rule,
    undo = false,
    finished = false
}: {
    rule: Rule
    undo?: boolean
    finished?: boolean
}) {
    const frames = useMemo(() => {
        const texts = [message.letters, ...outputsByStep(rule, message)]
        // Maya got the note back, so every intermediate state can be followed in reverse.
        return noteFrames(undo ? texts.reverse() : texts)
    }, [rule, undo])
    const [reduce] = useState(
        () =>
            typeof matchMedia !== "undefined" &&
            matchMedia("(prefers-reduced-motion: reduce)").matches
    )
    const view = usePlayback(frames.length, undefined, finished || reduce, 350)
    const frame = frames[view.current]
    if (!frame) return null
    const lines = describeRule(rule)
    const done = view.current === view.end
    return (
        <div className="note-playback">
            <p className="note-playback-action">
                {undo ? playback.undo(lines.length - frame.step) : lines[frame.step]}
            </p>
            <Tape
                label={frame.step === 0 ? (undo ? maya.sees : steps.start) : maya.before}
                tokens={frame.before}
            />
            <ArrowDown size={17} className="note-playback-arrow" aria-hidden="true" />
            <Tape
                label={
                    undo
                        ? maya.undoes
                        : frame.step === lines.length - 1
                          ? steps.gets
                          : steps.step(frame.step + 1)
                }
                tokens={frame.tokens}
                changed={frame.changed}
            />
            {finished || reduce ? null : <PlaybackControls playback={view} copy={playback} />}
            {done && !undo && lines.length > 1 ? (
                <More label={playback.all}>
                    <ol className="list-decimal space-y-1 pl-5">
                        {lines.map((line, index) => (
                            <li key={`${index}-${line}`}>{line}</li>
                        ))}
                    </ol>
                </More>
            ) : null}
        </div>
    )
}
