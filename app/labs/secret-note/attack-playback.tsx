import { BookOpen } from "lucide-react"
import { useState } from "react"
import { inLayout, symbolsOf } from "@/app/labs/secret-messages/rule-view"
import { PlaybackControls, usePlayback } from "@/components/stage/rule-playback"
import { Tally } from "@/components/stage/tally"
import { countOccurrences, rankCounts } from "@/engine/counting"
import type { Evidence } from "@/labs/secret-messages/arsenal"
import type { Rule } from "@/labs/secret-messages/rule"
import { capturedInstructions } from "./instructions"
import { Letters } from "./parts"
import { attack, playback } from "./script"
import { message } from "./writing"

export function recoveredText(plaintext: string) {
    return inLayout(message.text, plaintext)
}

export function ciphertextPreview(ciphertext: string): string {
    const parts = symbolsOf(ciphertext)
    const split = ciphertext.includes(" ")
    const limit = split ? 12 : 24
    const shown = parts.slice(0, limit).join(split ? " " : "")
    return parts.length > limit ? `${shown}…` : shown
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
        <div className="note-attack-playback">
            <div className="note-attack-input">
                <Letters label={attack.sees} text={ciphertextPreview(ciphertext)} />
            </div>
            <div className="note-attack-proof">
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
                    <div className="note-recovered">
                        <output>
                            <BookOpen size={16} aria-hidden="true" />
                            {attack.read}
                        </output>
                        <Letters
                            label={attack.got}
                            text={`${recoveredText(evidence.plaintext)
                                .split(" ")
                                .slice(0, done ? 5 : 3)
                                .join(" ")}…`}
                        />
                    </div>
                ) : null}
            </div>
            {!finished && !reduce ? <PlaybackControls playback={view} copy={playback} /> : null}
        </div>
    )
}
