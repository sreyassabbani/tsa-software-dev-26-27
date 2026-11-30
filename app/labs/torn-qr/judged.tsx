import { FailurePanel } from "@/components/stage/failure-panel"
import { type Predecessor, PredecessorCard } from "@/components/stage/predecessor-card"
import { LabTopBar, Screen } from "@/components/stage/screen"
import { Button } from "@/components/ui/button"
import type { AttackOutcome } from "@/engine/adversary"
import type { Recognition } from "@/engine/recognition"
import { type FlipEvidence, type QrInvention, qrCode } from "@/labs/torn-qr"
import { BitFlipView } from "./bit-strip"

export type Outcome = AttackOutcome<QrInvention, FlipEvidence>
export type Found = Recognition<QrInvention>

export const predecessorOf = (found: Found): Predecessor =>
    found.kind === "recognized"
        ? {
              kind: "recognized",
              name: found.family.name,
              by: found.family.by,
              year: String(found.family.year),
              quote:
                  found.family.id === "qr"
                      ? {
                            text: "With barcodes, information is coded in one direction (one dimension) only. With 2D codes, on the other hand, information is coded in two directions: across and up/down.",
                            citation: "Denso Wave, History of QR Code",
                            source: qrCode.source
                        }
                      : undefined
          }
        : { kind: "unknown" }

export function Yours({ lines }: { lines: readonly string[] }) {
    return (
        <ul className="flex flex-col gap-1 text-[length:var(--text-mono-data)]">
            {lines.map((line, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: lines may repeat
                <li key={i}>{line}</li>
            ))}
        </ul>
    )
}

export function Broken({
    outcome,
    invention,
    era,
    onRepair,
    onReveal
}: {
    outcome: Extract<Outcome, { kind: "broken" }>
    invention: QrInvention
    era: number
    onRepair: () => void
    onReveal: () => void
}) {
    const ev = outcome.evidence
    const numbers = ev.flippedIndices.map((i) => i + 1).join(" and ")
    const spots = `${ev.flippedIndices.length === 1 ? "bit" : "bits"} ${numbers}`
    return (
        <Screen
            top={<LabTopBar title="Torn QR Codes" detail={String(era)} />}
            dock={
                <div className="flex flex-col gap-2">
                    <Button width="full" onClick={onRepair}>
                        Repair it
                    </Button>
                    <Button tone="bare" width="full" onClick={onReveal}>
                        Who invented this?
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-4">
                <BitFlipView evidence={ev} rule={invention.rule} />
                <FailurePanel
                    technique={{
                        name: outcome.technique.name,
                        by: outcome.technique.by,
                        when: outcome.technique.when ?? String(outcome.technique.year)
                    }}
                    rows={[
                        { label: "Your message", value: ev.input },
                        { label: "What you sent", value: ev.sent },
                        { label: `After ${spots} flipped`, value: ev.corrupted },
                        {
                            label: "Your friend read",
                            value:
                                ev.result === "ambiguous"
                                    ? "Can’t tell"
                                    : (ev.decodedAs ?? "The wrong message")
                        }
                    ]}
                    explanation={
                        ev.result === "ambiguous"
                            ? `Found on try ${ev.checked}. Your friend could see something changed, but two of your messages matched what arrived equally well.`
                            : `Found on try ${ev.checked}. After ${spots} flipped, what arrived looked more like ${ev.decodedAs} than ${ev.input}, so your friend read the wrong message.`
                    }
                />
            </div>
        </Screen>
    )
}

export function Survived({
    outcome,
    found,
    invention,
    lines,
    era,
    onNext,
    onReveal
}: {
    outcome: Extract<Outcome, { kind: "survived" }>
    found: Found
    invention: QrInvention
    lines: readonly string[]
    era: number
    onNext: (year: number) => void
    onReveal: () => void
}) {
    const next = outcome.nextThreat
    return (
        <Screen
            top={<LabTopBar title="Torn QR Codes" detail={String(era)} />}
            dock={
                <div className="flex flex-col gap-2">
                    {next ? (
                        <Button width="full" onClick={() => onNext(next.year)}>
                            Now flip two at once
                        </Button>
                    ) : null}
                    <Button tone={next ? "bare" : "primary"} width="full" onClick={onReveal}>
                        {next ? "Stop here" : "Where it runs today"}
                    </Button>
                </div>
            }
        >
            <p className="font-mono text-pass text-[length:var(--text-label)] uppercase tracking-wider">
                {next ? "✓ Every single flip was fixed" : "✓ Every pair of flips was fixed"}
            </p>
            <div className="mt-4">
                <PredecessorCard
                    predecessor={predecessorOf(found)}
                    yours={<Yours lines={lines} />}
                    theirs={
                        <p className="text-ink-soft text-[length:var(--text-mono-data)]">
                            Same shape as yours: {invention.codewordLength} bits sent, and any two
                            messages differ in at least {invention.minDistance} bits.
                        </p>
                    }
                />
            </div>
            <p className="mt-6 text-[length:var(--text-body)] text-ink-soft leading-snug">
                {next
                    ? "A bigger smudge can flip two bits at once. I’ll try every pair."
                    : "It survived every single flip and every pair of flips."}
            </p>
        </Screen>
    )
}
