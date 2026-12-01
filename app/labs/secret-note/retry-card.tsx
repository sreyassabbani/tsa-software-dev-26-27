import { BookOpenCheck, Lock } from "lucide-react"
import type { Evidence } from "@/labs/secret-messages/arsenal"
import type { Rule } from "@/labs/secret-messages/rule"
import { AttackClue, ciphertextPreview, recoveredText } from "./attack-playback"
import { type ChoiceList, Choices, Letters, More, Opening } from "./parts"
import type { Ending, Row } from "./replay"
import { attack, retry, techniques } from "./script"
import type { Judged } from "./snag-progress"
import { Tried } from "./try-card"

export type PastTry = { at: number; era: number; rule: Rule; judged: Judged }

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

function Proof({
    evidence,
    judged,
    rule
}: {
    evidence: Evidence | undefined
    judged: Judged
    rule: Rule
}) {
    return (
        <>
            <Letters label={attack.sees} text={ciphertextPreview(judged.ciphertext)} />
            {evidence ? (
                <>
                    <AttackClue evidence={evidence} rule={rule} ciphertext={judged.ciphertext} />
                    <Letters
                        label={attack.got}
                        text={`${recoveredText(evidence.plaintext).split(" ").slice(0, 7).join(" ")}…`}
                    />
                </>
            ) : null}
        </>
    )
}

function Comparison({
    rows,
    past,
    judged,
    rule,
    knownAt
}: {
    rows: readonly Row[]
    past: readonly PastTry[]
    judged: Judged
    rule: Rule
    knownAt: (era: number) => readonly string[]
}) {
    const label = ({ technique, era }: Row) =>
        `${technique ? (techniques[technique] ?? technique) : retry.everything} · ${era}`
    return (
        <>
            <table className="note-replay">
                <thead>
                    <tr>
                        <th scope="col">{retry.tried}</th>
                        <th scope="col">{retry.before}</th>
                        <th scope="col">{retry.now}</th>
                    </tr>
                </thead>
                <tbody>
                    {past.map(({ at }, index) => {
                        const row = rows[index]
                        if (!row) return null
                        return (
                            <tr key={`${at}-${row.era}`}>
                                <th scope="row">{label(row)}</th>
                                <td>
                                    <Verdict read={row.before} />
                                </td>
                                <td>
                                    <Verdict read={row.now} />
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
            <More label={retry.evidence}>
                {past.map(({ at, rule: previous, judged: before }, index) => {
                    const row = rows[index]
                    if (!row) return null
                    const id = row.technique ?? knownAt(row.era).find((id) => judged.proofs?.[id])
                    return (
                        <More key={`${at}-${row.era}`} label={label(row)}>
                            <p className="font-semibold">{retry.before}</p>
                            <Proof
                                evidence={
                                    before.outcome.kind === "broken"
                                        ? before.outcome.evidence
                                        : undefined
                                }
                                rule={previous}
                                judged={before}
                            />
                            {before.outcome.kind === "survived" ? (
                                <Tried outcome={before.outcome} />
                            ) : null}
                            <p className="font-semibold">{retry.now}</p>
                            <Proof
                                evidence={id ? judged.proofs?.[id] : undefined}
                                rule={rule}
                                judged={judged}
                            />
                        </More>
                    )
                })}
            </More>
        </>
    )
}

export function RetryCard({
    rule,
    judged,
    rows,
    past,
    ending,
    knownAt,
    choices
}: {
    rule: Rule
    judged?: Judged
    rows?: readonly Row[]
    past?: readonly PastTry[]
    ending?: Ending
    knownAt: (era: number) => readonly string[]
    choices?: ChoiceList
}) {
    const done = judged && past && rows && ending
    const broken = judged?.outcome.kind === "broken" ? judged.outcome : undefined
    const mood = !done ? "reading" : broken ? "found" : "impressed"
    return (
        <>
            <Opening mood={mood} speaks>
                {done ? retry.opening : retry.working}
            </Opening>
            {done ? (
                <>
                    <output className="font-semibold">{endingLine(ending)}</output>
                    <Comparison
                        rows={rows}
                        past={past}
                        judged={judged}
                        rule={rule}
                        knownAt={knownAt}
                    />
                    {broken && !rows.some((row) => row.technique === broken.technique.id) ? (
                        <More label={retry.latest}>
                            <Proof evidence={broken.evidence} rule={rule} judged={judged} />
                        </More>
                    ) : null}
                    <Choices choices={choices} />
                </>
            ) : null}
        </>
    )
}
