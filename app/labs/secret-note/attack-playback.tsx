import { useState } from "react"
import { inLayout, symbolsOf } from "@/app/labs/secret-messages/rule-view"
import { PlaybackControls, usePlayback } from "@/components/stage/rule-playback"
import { Tally } from "@/components/stage/tally"
import { countOccurrences, rankCounts } from "@/engine/counting"
import type { Evidence } from "@/labs/secret-messages/arsenal"
import type { Rule } from "@/labs/secret-messages/rule"
import { capturedInstructions } from "./instructions"
import { Letters, More } from "./parts"
import { attack, playback, steps } from "./script"
import { message } from "./writing"

export function recoveredText(plaintext: string) {
    return inLayout(message.text, plaintext)
}

export function ciphertextPreview(ciphertext: string): string {
    const parts = symbolsOf(ciphertext)
    const split = ciphertext.includes(" ")
    const shown = parts.slice(0, split ? 19 : 30).join(split ? " " : "")
    return parts.length > (split ? 19 : 30) ? `${shown}…` : shown
}

function Counts({
    ciphertext,
    through,
    highlight
}: {
    ciphertext: string
    through: number
    highlight?: string
}) {
    const tokens = symbolsOf(ciphertext)
    const entries = rankCounts(
        countOccurrences(tokens.slice(0, Math.ceil(tokens.length * through)))
    )
        .slice(0, 4)
        .map(({ item, count }) => ({ label: item, count }))
    return <Tally entries={entries} highlight={highlight} caption={attack.counted} />
}

export function Captured({ rule }: { rule: Rule }) {
    return (
        <figure className="note-letters">
            <figcaption>{attack.had}</figcaption>
            <ol className="note-step-lines">
                {capturedInstructions(rule).map((line, index) => (
                    <li key={`${index}-${line}`}>{line}</li>
                ))}
            </ol>
        </figure>
    )
}

export function AttackClue({
    evidence,
    rule,
    ciphertext
}: {
    evidence: Evidence
    rule: Rule
    ciphertext: string
}) {
    switch (evidence.kind) {
        case "letter-counting": {
            const { symbol, count, firstGuess } = evidence.frequency
            return <p>{attack.counting(symbol, count, firstGuess)}</p>
        }
        case "transposition":
            return <p>{attack.order(evidence.columns)}</p>
        case "decoys": {
            const tokens = symbolsOf(ciphertext).slice(0, 18)
            return (
                <>
                    <p>{attack.extra(evidence.removed, evidence.every)}</p>
                    <p className="paper-tape font-mono">
                        {tokens.map((token, index) =>
                            (index + 1) % (evidence.every + 1) === 0 ? (
                                <del key={`${index}-${token}`} className="text-fail">
                                    {token}
                                </del>
                            ) : (
                                <span key={`${index}-${token}`}>{token}</span>
                            )
                        )}
                    </p>
                </>
            )
        }
        case "kasiski": {
            const repeat = evidence.repeats[0]
            return repeat ? (
                <>
                    <p>{attack.repeats(repeat.chunk, repeat.spacing, evidence.period)}</p>
                    <div className="note-repeat paper-tape font-mono">
                        <mark>{repeat.chunk}</mark>
                        <span>{attack.repeatGap(repeat.spacing)}</span>
                        <mark>{repeat.chunk}</mark>
                    </div>
                </>
            ) : null
        }
        case "captured-instructions":
            return (
                <>
                    <p>{attack.instructions(evidence.tried)}</p>
                    <Captured rule={rule} />
                </>
            )
        case "autokey":
            return <p>{attack.starting(evidence.primer)}</p>
    }
}

export function AttackPlayback({
    ciphertext,
    evidence,
    rule,
    finished
}: {
    ciphertext: string
    evidence: Evidence
    rule: Rule
    finished: boolean
}) {
    const [reduce] = useState(
        () =>
            typeof matchMedia !== "undefined" &&
            matchMedia("(prefers-reduced-motion: reduce)").matches
    )
    const view = usePlayback(6, undefined, finished || reduce, 550)
    const stage = view.current
    const done = stage === view.end
    const counting = evidence.kind === "letter-counting"
    const countGuess = stage >= 3 && counting ? evidence.frequency.symbol : undefined
    return (
        <div className="note-attack-playback grid min-w-0 gap-3">
            {stage === 0 ? (
                <Letters label={attack.sees} text={ciphertextPreview(ciphertext)} />
            ) : null}
            {counting && stage > 0 ? (
                <div className="note-count-evidence grid min-w-0 content-start gap-3">
                    <Counts
                        ciphertext={ciphertext}
                        through={Math.min(1, stage / 3)}
                        highlight={countGuess}
                    />
                    {stage >= 3 ? (
                        <AttackClue evidence={evidence} rule={rule} ciphertext={ciphertext} />
                    ) : null}
                </div>
            ) : !counting && stage > 0 ? (
                <AttackClue evidence={evidence} rule={rule} ciphertext={ciphertext} />
            ) : null}
            {stage >= 4 ? (
                <Letters
                    label={attack.got}
                    text={`${recoveredText(evidence.plaintext)
                        .split(" ")
                        .slice(0, done ? 7 : 3)
                        .join(" ")}…`}
                />
            ) : null}
            {done ? <output className="font-semibold">{attack.read}</output> : null}
            {!finished && !reduce ? <PlaybackControls playback={view} copy={playback} /> : null}
            {done ? (
                <More label={attack.fullRead}>
                    <p>{steps.layout}</p>
                    <Letters label={attack.got} text={recoveredText(evidence.plaintext)} />
                </More>
            ) : null}
        </div>
    )
}
