/**
 * Where the learner builds a key-sharing rule from two raw choices: how each
 * person mixes in their secret, and how big the clock is. No choice names a
 * historical method (AGENTS.md rule 10); the name only appears in the reveal.
 */
import { AdversaryLine } from "@/components/stage/adversary"
import { Kicker, LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import {
    type ClockSize,
    createKeyRule,
    describeKeyRule,
    type KeyRule,
    type MixingOp,
    PARAMS,
    runExchange
} from "@/labs/secrets-in-public"

const operations: readonly { id: MixingOp; label: string }[] = [
    { id: "send-direct", label: "Send your secret straight across" },
    { id: "add-clock", label: "Add your secret to the public starting number" },
    { id: "multiply-clock", label: "Multiply the public starting number by your secret" },
    { id: "power-clock", label: "Multiply the number by itself your secret number of times" }
]

const clocks: readonly { id: ClockSize; label: string }[] = [
    { id: "small", label: "Small clock (11)" },
    { id: "large", label: "Large clock (7,919)" }
]

export function PublicSecretsWorkbench({
    mixing,
    clockSize,
    era,
    onChange,
    onTest
}: {
    mixing: MixingOp | ""
    clockSize: ClockSize | ""
    era: string
    onChange: (next: { mixing: MixingOp | ""; clockSize: ClockSize | "" }) => void
    onTest: (rule: KeyRule) => void
}) {
    const made = mixing && clockSize ? createKeyRule({ mixing, clockSize }) : undefined
    const rule = made?.kind === "valid" ? made.rule : undefined
    // Running the exchange live shows whether Maya and Sam even agree before Snag listens in.
    const transcript = rule ? runExchange(rule) : undefined
    const params = clockSize ? PARAMS[clockSize] : undefined

    return (
        <Screen
            width="wide"
            top={<LabTopBar title="Secrets in Public" detail={era} />}
            dock={
                <div className="workbench-actions">
                    <Button width="full" disabled={!rule} onClick={() => rule && onTest(rule)}>
                        Send it
                    </Button>
                </div>
            }
        >
            <h1 className="editorial-title">
                How do two people agree on a secret when everyone is listening?
            </h1>
            <p className="mt-3 max-w-prose text-(length:--text-body) text-ink-soft leading-(--leading-body)">
                Maya and Sam start with one shared number on a clock. Each keeps one private number,
                sends one public result, and mixes what arrives with their own secret.
            </p>
            <div className="workbench">
                <section className="flex flex-col gap-4" aria-label="Your mixing rule">
                    <div className="flex flex-col gap-2">
                        <p className="section-label">1. How do they mix their secrets?</p>
                        {operations.map((item) => (
                            <Button
                                key={item.id}
                                tone={mixing === item.id ? "primary" : "quiet"}
                                onClick={() => onChange({ mixing: item.id, clockSize })}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </div>
                    <div className="flex flex-col gap-2">
                        <p className="section-label">2. How big is the clock?</p>
                        <div className="choice-grid">
                            {clocks.map((item) => (
                                <Button
                                    key={item.id}
                                    tone={clockSize === item.id ? "primary" : "quiet"}
                                    onClick={() => onChange({ mixing, clockSize: item.id })}
                                >
                                    {item.label}
                                </Button>
                            ))}
                        </div>
                    </div>
                    {rule ? (
                        <div className="paper-slip">
                            <h2 className="mb-2 font-semibold">Here’s what both sides do</h2>
                            <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
                                {describeKeyRule(rule).map((line) => (
                                    <li key={line}>{line}</li>
                                ))}
                            </ol>
                        </div>
                    ) : null}
                </section>

                <div className="workbench-evidence flex flex-col gap-5">
                    {params ? (
                        <section
                            className="paper-slip space-y-2 text-sm"
                            aria-labelledby="public-wire"
                        >
                            <Kicker id="public-wire">Sample numbers on the wire</Kicker>
                            <p className="font-mono text-xs text-ink-soft">
                                Public start: {params.base} · Clock: {params.mod} · Private secrets:
                                Maya={params.mayaSecret}, Sam={params.samSecret}
                            </p>
                            {transcript ? (
                                <ul className="space-y-1 font-mono text-sm">
                                    <li>Maya sends publicly: {transcript.mayaSends}</li>
                                    <li>Sam sends publicly: {transcript.samSends}</li>
                                    <li>
                                        Maya ends at {transcript.mayaFinal} · Sam ends at{" "}
                                        {transcript.samFinal}{" "}
                                        {transcript.agreed ? "(matched)" : "(did not match)"}
                                    </li>
                                </ul>
                            ) : null}
                        </section>
                    ) : null}
                    <AdversaryLine
                        era={era}
                        line="I hear every message sent across the room and try to recover the key."
                    />
                </div>
            </div>
        </Screen>
    )
}
