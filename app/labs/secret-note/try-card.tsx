/** Card 4: Snag tries to read the note in one year. 5a: Snag tries every earlier try again. */
import { BookOpenCheck, Lock, X } from "lucide-react"
import type { Outcome } from "@/app/labs/secret-messages/judge"
import { formatScrambled, inLayout } from "@/app/labs/secret-messages/rule-view"
import { Tally } from "@/components/stage/tally"
import { countOccurrences, rankCounts } from "@/engine/counting"
import type { Evidence as Clue } from "@/labs/secret-messages/arsenal"
import type { Rule } from "@/labs/secret-messages/rule"
import { encryptRule } from "@/labs/secret-messages/rule-run"
import { capturedInstructions } from "./instructions"
import { type ChoiceList, Choices, Letters, More, Opening, Sources } from "./parts"
import type { Ending, Row } from "./replay"
import { attack, type Era, retry, techniques, years } from "./script"
import type { Judged } from "./use-note-trail"
import { message } from "./writing"

const yearLine = (era: number) => years[era as Era]
const readBack = (plaintext: string) => `${inLayout(message.text, plaintext).slice(0, 90)}…`

function Counts({ ciphertext, highlight }: { ciphertext: string; highlight?: string }) {
    const entries = rankCounts(
        countOccurrences(ciphertext.includes(" ") ? ciphertext.split(" ") : ciphertext)
    )
        .slice(0, 6)
        .map(({ item, count }) => ({ label: item, count }))
    return <Tally entries={entries} highlight={highlight} caption={attack.counted} />
}

/** Snag's working: the clue Snag found, then the words it gave back. */
export function Evidence({
    evidence,
    rule,
    ciphertext
}: {
    evidence: Clue
    rule: Rule
    ciphertext: string
}) {
    const read = <Letters label={attack.got} text={readBack(evidence.plaintext)} />
    switch (evidence.kind) {
        case "letter-counting": {
            const { symbol, count, firstGuess } = evidence.frequency
            return (
                <>
                    <p>{attack.counting(symbol, count, firstGuess)}</p>
                    <Counts ciphertext={ciphertext} highlight={symbol} />
                    {read}
                </>
            )
        }
        case "transposition":
            return (
                <>
                    <p>{attack.order(evidence.columns)}</p>
                    {read}
                </>
            )
        case "decoys":
            return (
                <>
                    <p>{attack.extra(evidence.removed, evidence.every)}</p>
                    <Letters label={attack.removed} text={evidence.sampleDecoys} />
                    {read}
                </>
            )
        case "kasiski": {
            const repeat = evidence.repeats[0]
            return (
                <>
                    {repeat ? (
                        <p>{attack.repeats(repeat.chunk, repeat.spacing, evidence.period)}</p>
                    ) : null}
                    {read}
                </>
            )
        }
        case "captured-instructions":
            return (
                <>
                    <p>{attack.instructions(evidence.tried)}</p>
                    <figure className="note-letters">
                        <figcaption>{attack.had}</figcaption>
                        <ol className="note-step-lines">
                            {capturedInstructions(rule).map((line, at) => (
                                // biome-ignore lint/suspicious/noArrayIndexKey: one line per step
                                <li key={at}>{line}</li>
                            ))}
                        </ol>
                    </figure>
                    {read}
                </>
            )
        case "autokey":
            return (
                <>
                    <p>{attack.starting(evidence.primer)}</p>
                    {read}
                </>
            )
    }
}

function Tried({ outcome }: { outcome: Outcome }) {
    return (
        <figure className="note-letters">
            <figcaption>{attack.tried}</figcaption>
            <ul className="note-tried">
                {outcome.tried.map(({ id }) => (
                    <li key={id}>
                        <X size={15} aria-hidden="true" className="text-fail" />
                        {techniques[id] ?? id}
                    </li>
                ))}
            </ul>
        </figure>
    )
}

export function AttackCard({
    rule,
    era,
    first,
    judged,
    choices
}: {
    rule: Rule
    era: number
    first: boolean
    judged?: Judged
    choices?: ChoiceList
}) {
    const line = yearLine(era)
    const outcome = judged?.outcome
    const mood = !outcome ? "reading" : outcome.kind === "broken" ? "found" : "impressed"
    return (
        <>
            <Opening mood={mood} speaks>
                {first ? years[1586].speech : line.speech}
            </Opening>
            <More label={attack.known(era)}>
                <p>{line.known}</p>
                <Sources links={line.sources} />
            </More>
            <div aria-live="polite" aria-busy={!outcome} className="grid gap-3">
                {!judged ? (
                    <Counts ciphertext={encryptRule(rule, message)} />
                ) : judged.outcome.kind === "broken" ? (
                    <>
                        <p className="font-semibold">{attack.read}</p>
                        <Evidence
                            evidence={judged.outcome.evidence}
                            rule={rule}
                            ciphertext={judged.ciphertext}
                        />
                        <p className="text-ink-soft text-sm">{attack.kept}</p>
                    </>
                ) : (
                    <>
                        <p className="font-semibold">{attack.held(era)}</p>
                        <Tried outcome={judged.outcome} />
                    </>
                )}
            </div>
            {judged ? <Choices choices={choices} /> : null}
        </>
    )
}

function Verdict({ read }: { read: boolean }) {
    const Icon = read ? BookOpenCheck : Lock
    return (
        <span className="note-verdict" data-read={read}>
            <Icon size={14} aria-hidden="true" />
            {read ? retry.readIt : retry.couldNot}
        </span>
    )
}

function endingLine(ending: Ending): string {
    switch (ending.kind) {
        case "still":
            return retry.still(techniques[ending.technique] ?? ending.technique)
        case "other":
            return retry.other
        case "held-next":
            return retry.failNext
        case "held-last":
            return retry.failLast
    }
}

export function RetryCard({
    rule,
    judged,
    rows,
    ending,
    choices
}: {
    rule: Rule
    judged?: Judged
    rows?: readonly Row[]
    ending?: Ending
    choices?: ChoiceList
}) {
    const done = judged && rows && ending
    const mood = !done ? "reading" : judged.outcome.kind === "broken" ? "found" : "impressed"
    return (
        <>
            <Opening mood={mood} speaks>
                {retry.opening}
            </Opening>
            <div aria-live="polite" aria-busy={!done} className="grid gap-3">
                {done ? (
                    <>
                        <p>{retry.changed}</p>
                        <table className="note-replay">
                            <thead>
                                <tr>
                                    <th scope="col">{retry.tried}</th>
                                    <th scope="col">{retry.before}</th>
                                    <th scope="col">{retry.now}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row) => (
                                    <tr key={`${row.technique}-${row.era}`}>
                                        <th scope="row">
                                            {row.technique
                                                ? (techniques[row.technique] ?? row.technique)
                                                : retry.everything}{" "}
                                            · {row.era}
                                        </th>
                                        <td>
                                            <Verdict read={row.before} />
                                        </td>
                                        <td>
                                            <Verdict read={row.now} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <p className="font-semibold">{endingLine(ending)}</p>
                        {ending.kind === "other" && judged.outcome.kind === "broken" ? (
                            <Evidence
                                evidence={judged.outcome.evidence}
                                rule={rule}
                                ciphertext={judged.ciphertext}
                            />
                        ) : null}
                        {ending.kind === "still" && judged.outcome.kind === "broken" ? (
                            <Letters
                                label={attack.got}
                                text={readBack(judged.outcome.evidence.plaintext)}
                            />
                        ) : null}
                    </>
                ) : (
                    <p className="paper-tape break-words">{`${formatScrambled(message.text, encryptRule(rule, message)).slice(0, 40)}…`}</p>
                )}
            </div>
            {done ? <Choices choices={choices} /> : null}
        </>
    )
}
