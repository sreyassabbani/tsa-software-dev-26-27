/**
 * The verdict, reveal and closing screens for secrets-in-public. A break is shown
 * as numbers (what Maya sent, the secret Snag rebuilt, the key it read) rather
 * than a warning, so the learner can see for themselves how the rule leaked.
 */
import { useState } from "react"
import { FailurePanel, type FailureRow } from "@/components/stage/failure-panel"
import { PredecessorCard } from "@/components/stage/predecessor-card"
import { ScenePlayer } from "@/components/stage/scene-player"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import type { AttackOutcome } from "@/engine/adversary"
import type { Recognition } from "@/engine/recognition"
import {
    describeKeyRule,
    diffieHellman,
    followUpCase,
    type KeyEvidence,
    type KeyFamilyId,
    type KeyInvention,
    revealFor
} from "@/labs/secrets-in-public"

export type Outcome = AttackOutcome<KeyInvention, KeyEvidence>
export type Found = Recognition<KeyInvention>

export function PublicSecretsJudged({
    invention,
    outcome,
    found,
    era,
    onRepair,
    onReveal,
    onNext
}: {
    invention: KeyInvention
    outcome: Outcome
    found: Found
    era: string
    onRepair: () => void
    onReveal: () => void
    onNext: (year: number) => void
}) {
    const top = <LabTopBar title="Secrets in Public" detail={era} />
    if (outcome.kind === "broken") {
        const rows: FailureRow[] = [
            { label: "Maya sent", value: String(invention.transcript.mayaSends) },
            { label: "Recovered Maya's secret", value: String(outcome.evidence.recoveredMaya) },
            { label: "Shared key read", value: String(outcome.evidence.sharedKey) }
        ]
        return (
            <Screen
                top={top}
                dock={
                    <div className="flex flex-col gap-2">
                        <Button width="full" onClick={onRepair}>
                            Change your rule
                        </Button>
                        <Button tone="bare" width="full" onClick={onReveal}>
                            Who invented this?
                        </Button>
                    </div>
                }
            >
                <FailurePanel
                    technique={{
                        ...outcome.technique,
                        when: outcome.technique.when ?? String(outcome.technique.year)
                    }}
                    rows={rows}
                    explanation={outcome.evidence.methodNote}
                />
            </Screen>
        )
    }

    const next = outcome.nextThreat
    return (
        <Screen
            top={top}
            dock={
                <div className="flex flex-col gap-2">
                    {next ? (
                        <Button width="full" onClick={() => onNext(next.year)}>
                            Test against {next.when ?? next.year}
                        </Button>
                    ) : null}
                    <Button tone={next ? "bare" : "primary"} width="full" onClick={onReveal}>
                        {next ? "Who invented this?" : "Where it runs today"}
                    </Button>
                    <Button tone="bare" width="full" onClick={onRepair}>
                        Try another rule
                    </Button>
                </div>
            }
        >
            <PredecessorCard
                predecessor={
                    found.kind === "recognized"
                        ? {
                              kind: "recognized",
                              name: found.family.name,
                              by: found.family.by,
                              year: String(found.family.year)
                          }
                        : { kind: "unknown" }
                }
                yours={
                    <ul className="space-y-1 text-sm">
                        {describeKeyRule(invention.rule).map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                }
                theirs={
                    <p className="text-ink-soft text-sm">
                        Agreed on key {invention.transcript.mayaFinal} in public without sharing
                        private exponents.
                    </p>
                }
            />
        </Screen>
    )
}

export function PublicSecretsRevealing({
    found,
    invention,
    played,
    onPlayed,
    onReplay,
    onApply
}: {
    found: Found
    invention: KeyInvention
    played: boolean
    onPlayed: () => void
    onReplay: () => void
    onApply: () => void
}) {
    // The story plays once, then gives way to the side-by-side card; the lab owns `played`
    // so "Replay story" can reset it.
    if (found.kind === "recognized" && !played) {
        return (
            <ScenePlayer
                timeline={revealFor(
                    found.family.id as KeyFamilyId,
                    describeKeyRule(invention.rule)
                )}
                onClose={onPlayed}
            />
        )
    }
    return (
        <Screen
            top={<LabTopBar title="Secrets in Public" detail="Predecessor" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onApply}>
                        Where it runs today
                    </Button>
                    {found.kind === "recognized" ? (
                        <Button tone="bare" width="full" onClick={onReplay}>
                            Replay story
                        </Button>
                    ) : null}
                </div>
            }
        >
            <PredecessorCard
                predecessor={
                    found.kind === "recognized"
                        ? {
                              kind: "recognized",
                              name: found.family.name,
                              by: found.family.by,
                              year: String(found.family.year)
                          }
                        : { kind: "unknown" }
                }
                yours={
                    <ul className="space-y-1 text-sm">
                        {describeKeyRule(invention.rule).map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                }
                theirs={
                    <p className="text-ink-soft text-sm">
                        Published in 1976; independently discovered at GCHQ (1974, declassified
                        1997).
                    </p>
                }
            />
        </Screen>
    )
}

export function PublicSecretsLife({
    onDone,
    onRetry
}: {
    onDone: () => void
    onRetry: () => void
}) {
    const [picked, setPicked] = useState<string>()
    const chosen = followUpCase.choices.find(({ id }) => id === picked)
    return (
        <Screen
            top={<LabTopBar title="Secrets in Public" detail="Today" />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onDone}>
                        Back to labs
                    </Button>
                    <Button tone="bare" width="full" onClick={onRetry}>
                        Try another rule
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-4">
                <h1 className="editorial-title">Every HTTPS handshake</h1>
                <p className="max-w-prose text-ink-soft">
                    Every HTTPS page and encrypted chat session uses ephemeral Diffie–Hellman key
                    exchange on huge primes or elliptic curves so no eavesdropper can recover the
                    session key.
                </p>
                <p className="text-xs text-ink-soft">
                    Source:{" "}
                    <a
                        href={diffieHellman.source}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                    >
                        {diffieHellman.label}
                    </a>
                </p>
                <section className="paper-slip flex flex-col gap-3" aria-label={followUpCase.title}>
                    <h2 className="font-semibold">{followUpCase.title}</h2>
                    <p className="text-sm">{followUpCase.prompt}</p>
                    <div className="flex flex-col gap-2">
                        {followUpCase.choices.map((choice) => (
                            <Button
                                key={choice.id}
                                tone={picked === choice.id ? "primary" : "quiet"}
                                onClick={() => setPicked(choice.id)}
                            >
                                {choice.label}
                            </Button>
                        ))}
                    </div>
                    {chosen ? (
                        <output className="text-sm font-medium">{chosen.feedback}</output>
                    ) : null}
                </section>
            </div>
        </Screen>
    )
}
