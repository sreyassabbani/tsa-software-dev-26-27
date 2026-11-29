import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { checkFriend, inferRules, toCipherSteps } from "@/labs/secret-messages/rules"
import type { DraftStep } from "./draft"

/** A worked example constrains a rule; it never proves that we read the learner's mind. */
export function ByHand({
    message,
    onApply
}: {
    message: string
    onApply: (steps: readonly DraftStep[]) => void
}) {
    const original = message
        .replace(/[^a-z]/gi, "")
        .toUpperCase()
        .slice(0, 32)
    const [scrambled, setScrambled] = useState("")
    const inferred = useMemo(() => inferRules([{ original, scrambled }]), [original, scrambled])
    const candidates =
        inferred.kind === "inferred"
            ? [inferred.candidate]
            : inferred.kind === "ambiguous"
              ? inferred.candidates
              : []

    return (
        <details className="mt-4 border-rule border-y py-3">
            <summary className="disclosure">Show your idea by hand</summary>
            <p className="mt-3 text-ink-soft text-sm">
                Scramble this piece your own way. We’ll show the rules that fit, so you can check
                our reading.
            </p>
            <p className="mt-3 text-ink-soft text-sm">Original letters</p>
            <p className="mt-1 break-all font-mono text-base">{original}</p>
            <label className="mt-4 block text-sm" htmlFor="hand-example">
                Your scrambled letters
            </label>
            <input
                id="hand-example"
                className="field mt-2 font-mono"
                value={scrambled}
                maxLength={256}
                onChange={(event) => setScrambled(event.target.value)}
                autoComplete="off"
                spellCheck={false}
            />
            <div className="mt-3" aria-live="polite">
                {!scrambled ? (
                    <p className="text-ink-soft text-sm">
                        Use your own rule. Nothing is filled in for you.
                    </p>
                ) : inferred.kind === "invalid" || inferred.kind === "unsupported" ? (
                    <p className="text-ink-soft text-sm">{inferred.reason}</p>
                ) : (
                    <>
                        <p className="font-semibold text-sm">
                            {inferred.kind === "ambiguous"
                                ? "More than one rule fits this example"
                                : "A rule that fits your example"}
                        </p>
                        <p className="mt-1 text-ink-soft text-sm">
                            An example cannot tell us everything. Check that this is what you meant.
                        </p>
                    </>
                )}
                <ul className="mt-3 space-y-4">
                    {candidates.map((candidate, index) => {
                        const friend = checkFriend(candidate.program, original)
                        const steps = toCipherSteps(candidate.program)
                        const shifts = steps?.every((step) => step.kind === "shift")
                            ? steps.map((step) => ({
                                  kind: "shift" as const,
                                  by: step.kind === "shift" ? step.by : 0
                              }))
                            : undefined
                        return (
                            <li
                                key={JSON.stringify(candidate.program)}
                                className="border-rule border-t pt-3"
                            >
                                <p className="text-ink-soft text-sm">Reading {index + 1}</p>
                                <ol className="mt-1 list-inside list-decimal text-sm">
                                    {candidate.descriptions.map((line) => (
                                        <li key={line}>{line}</li>
                                    ))}
                                </ol>
                                <p className="mt-2 break-all font-mono text-sm">
                                    {candidate.outputs[0]}
                                </p>
                                <p className="mt-2 text-sm">
                                    {friend.kind === "reversible"
                                        ? `Your friend gets back: ${friend.restored}`
                                        : friend.reason}
                                </p>
                                {shifts && friend.kind === "reversible" ? (
                                    <Button
                                        className="mt-3"
                                        tone="quiet"
                                        onClick={() => onApply(shifts)}
                                    >
                                        That is my rule — use it
                                    </Button>
                                ) : (
                                    <p className="mt-2 text-ink-soft text-sm">
                                        You can inspect this reading here. Testing this rule on the
                                        whole telegram is not available yet.
                                    </p>
                                )}
                            </li>
                        )
                    })}
                </ul>
            </div>
        </details>
    )
}
