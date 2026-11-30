import type { QrInvention } from "@/labs/torn-qr"
import { Broken, type Found, type Outcome, Survived } from "./judged"

/** The verdict screen: the evidence if the code broke, the standing if it survived. */
export function JudgedView({
    outcome,
    found,
    invention,
    lines,
    era,
    onRepair,
    onNext,
    onReveal
}: {
    outcome: Outcome
    found: Found
    invention: QrInvention
    lines: readonly string[]
    era: number
    onRepair: () => void
    onNext: (year: number) => void
    onReveal: () => void
}) {
    return outcome.kind === "broken" ? (
        <Broken
            outcome={outcome}
            invention={invention}
            era={era}
            onRepair={onRepair}
            onReveal={onReveal}
        />
    ) : (
        <Survived
            outcome={outcome}
            found={found}
            invention={invention}
            lines={lines}
            era={era}
            onNext={onNext}
            onReveal={onReveal}
        />
    )
}
