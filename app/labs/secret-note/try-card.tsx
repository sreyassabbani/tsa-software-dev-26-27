/** Snag tries to read the note with the techniques available in one year. */
import { X } from "lucide-react"
import type { Outcome } from "@/app/labs/secret-messages/judge"
import type { Rule } from "@/labs/secret-messages/rule"
import { encryptRule } from "@/labs/secret-messages/rule-run"
import { AttackPlayback, Captured, ciphertextPreview } from "./attack-playback"
import { type ChoiceList, Choices, Letters, More, Opening, Sources } from "./parts"
import { attack, type Era, techniques, years } from "./script"
import type { Judged } from "./snag-progress"
import { message } from "./writing"

export function Tried({ outcome }: { outcome: Outcome }) {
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
    heldEras,
    judged,
    finished,
    choices
}: {
    rule: Rule
    era: number
    heldEras: readonly number[]
    judged?: Judged
    finished: boolean
    choices?: ChoiceList
}) {
    const line = years[era as Era]
    const outcome = judged?.outcome
    const mood = !outcome ? "reading" : outcome.kind === "broken" ? "found" : "impressed"
    return (
        <>
            <Opening mood={mood} speaks>
                {line.speech}
            </Opening>
            <More label={attack.known(era)}>
                <p>{line.known}</p>
                <p>{attack.simulation}</p>
                <Sources links={line.sources} />
            </More>
            {heldEras.length ? (
                <More label={attack.earlierYears}>
                    <ul className="note-step-lines">
                        {heldEras.map((year) => (
                            <li key={year}>{attack.held(year)}</li>
                        ))}
                    </ul>
                </More>
            ) : null}
            <div aria-busy={!outcome} className="grid gap-3">
                {!judged ? (
                    <Letters
                        label={attack.sees}
                        text={ciphertextPreview(encryptRule(rule, message))}
                    />
                ) : judged.outcome.kind === "broken" ? (
                    <AttackPlayback
                        evidence={judged.outcome.evidence}
                        rule={rule}
                        ciphertext={judged.ciphertext}
                        finished={finished}
                    />
                ) : (
                    <>
                        <output className="font-semibold">{attack.held(era)}</output>
                        <Letters label={attack.sees} text={ciphertextPreview(judged.ciphertext)} />
                        <More label={attack.tried}>
                            <Tried outcome={judged.outcome} />
                            {era >= 1883 ? <Captured rule={rule} /> : null}
                        </More>
                    </>
                )}
            </div>
            {judged ? <Choices choices={choices} /> : null}
        </>
    )
}
